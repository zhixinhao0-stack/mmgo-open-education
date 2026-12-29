import { gunzipSync } from "node:zlib";
import {
  mkdir,
  readdir,
  rm,
  stat,
  unlink,
  writeFile,
} from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { Miniflare } from "./native-runtime.mjs";
import {
  createBackupBuffer,
  restoreBackupBuffer,
  writeBackup,
} from "./archive.mjs";
import {
  createTeacherSession,
  hashPin,
  readConfig,
  verifyPin,
  verifyTeacherSession,
  writeConfigAtomic,
} from "./config.mjs";
import { applyMigrations } from "./migrations.mjs";
import { assertLoopbackHost, resolveOfflinePaths } from "./paths.mjs";

export const DEFAULT_OFFLINE_HOST = "127.0.0.1";
export const DEFAULT_OFFLINE_PORT = 43120;

async function ensureWritableDirectories(paths) {
  for (const directory of [
    paths.dataRoot,
    paths.backupsRoot,
    paths.d1Root,
    paths.r2Root,
  ]) {
    await mkdir(directory, { recursive: true });
  }

  const probePath = `${paths.dataRoot}/.write-probe`;
  await writeFile(probePath, "", { flag: "w" });
  await unlink(probePath);
}

async function collectWorkerModules(serverRoot, entrypoint) {
  const discovered = [];
  async function walk(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      const candidate = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        await walk(candidate);
      } else if (entry.isFile() && entry.name.endsWith(".js")) {
        discovered.push(candidate);
      }
    }
  }
  await walk(serverRoot);
  const ordered = [
    entrypoint,
    ...discovered
      .filter((candidate) => path.resolve(candidate) !== path.resolve(entrypoint))
      .sort((left, right) => left.localeCompare(right, "en")),
  ];
  return ordered.map((modulePath) => ({
    type: "ESModule",
    path: modulePath,
  }));
}

function readCookie(request, name) {
  const cookie = request.headers.cookie ?? "";
  for (const segment of cookie.split(";")) {
    const [candidate, ...value] = segment.trim().split("=");
    if (candidate === name) return value.join("=");
  }
  return "";
}

function isTeacherRequest(request, config) {
  const token = readCookie(request, "flash_local_teacher");
  return Boolean(
    token && verifyTeacherSession(token, config.workerSessionSecret),
  );
}

function toWebRequest(request, host, port, config) {
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (name.toLowerCase().startsWith("x-flash-local-")) continue;
    if (Array.isArray(value)) {
      for (const item of value) headers.append(name, item);
    } else if (value !== undefined) {
      headers.set(name, value);
    }
  }
  headers.set("x-flash-local-mode", "1");
  headers.set(
    "x-flash-local-role",
    isTeacherRequest(request, config) ? "teacher" : "parent",
  );
  headers.set("x-flash-local-bridge", config.bridgeSecret);

  const method = request.method ?? "GET";
  const init = { method, headers };
  if (method !== "GET" && method !== "HEAD") {
    init.body = request;
    init.duplex = "half";
  }
  return new Request(`http://${host}:${port}${request.url ?? "/"}`, init);
}

async function sendWebResponse(response, outgoing) {
  const contentType = response.headers.get("content-type") ?? "";
  if (response.body && contentType.includes("text/html")) {
    let html = await response.text();
    const ritualAssets =
      '<link rel="stylesheet" href="/assets/customer-controls-v14-r3-final.css"><script src="/assets/customer-controls-v14-r3-final.js" defer></script>' +
      '<link rel="stylesheet" href="/assets/ritual-effects-v3-v14-r3-final.css?v=6">' +
      '<script type="module" src="/assets/ritual-effects-v3-v14-r3-final.js?v=3"></script>';
    if (!html.includes("ritual-effects-v3-v14-r3-final.css")) {
      html = html.replace("</head>", `${ritualAssets}</head>`);
    }
    outgoing.statusCode = response.status;
    for (const [name, value] of response.headers) {
      if (name.toLowerCase() !== "content-length") outgoing.appendHeader(name, value);
    }
    outgoing.setHeader("cache-control", "no-store");
    outgoing.end(html);
    return;
  }
  outgoing.statusCode = response.status;
  for (const [name, value] of response.headers) outgoing.appendHeader(name, value);
  if (!response.body) return outgoing.end();
  for await (const chunk of response.body) outgoing.write(chunk);
  outgoing.end();
}

export async function createOfflineRuntime({
  productRoot,
  host = DEFAULT_OFFLINE_HOST,
  port = DEFAULT_OFFLINE_PORT,
  config,
  bindings = {},
} = {}) {
  assertLoopbackHost(host);
  if (!productRoot) throw new Error("PRODUCT_ROOT_REQUIRED");
  const paths = resolveOfflinePaths(productRoot);
  await ensureWritableDirectories(paths);
  const modules = await collectWorkerModules(
    path.dirname(paths.workerEntrypoint),
    paths.workerEntrypoint,
  );

  const miniflare = new Miniflare({
    modules,
    modulesRoot: path.dirname(paths.workerEntrypoint),
    compatibilityDate: "2026-05-22",
    compatibilityFlags: ["nodejs_compat"],
    d1Databases: ["DB"],
    d1Persist: paths.d1Root,
    r2Buckets: ["MEDIA"],
    r2Persist: paths.r2Root,
    assets: {
      directory: paths.clientRoot,
      binding: "ASSETS",
      routerConfig: {
        has_user_worker: true,
        invoke_user_worker_ahead_of_assets: false,
      },
    },
    bindings: {
      LOCAL_OFFLINE_MODE: "1",
      LOCAL_BRIDGE_SECRET: config?.bridgeSecret ?? "",
      SESSION_SECRET: config?.workerSessionSecret ?? "",
      OPENAI_MODEL: "offline-template",
      ...bindings,
    },
  });

  const database = await miniflare.getD1Database("DB");
  await applyMigrations(database, paths.migrationsRoot);

  return { host, port, paths, miniflare };
}

export async function startOfflineServer(options = {}) {
  const initialPaths = resolveOfflinePaths(options.productRoot);
  let config = options.config ?? (await readConfig(initialPaths.configPath));
  const runtime = await createOfflineRuntime({ ...options, config });
  const failures = new Map();

  let maintenance=false;
  async function recycleWorker(action) {
    if(maintenance)throw new Error("正在备份或恢复，请稍后重试。");
    maintenance=true;
    await runtime.miniflare.dispose();
    try {
      return await action();
    } finally {
      const fresh = await createOfflineRuntime({
        productRoot: runtime.paths.productRoot,
        host: runtime.host,
        port: runtime.port,
        config,
      });
      runtime.miniflare = fresh.miniflare;
      maintenance=false;
    }
  }

  async function pruneBackups() {
    await mkdir(runtime.paths.backupsRoot, { recursive: true });
    const entries = [];
    for (const entry of await readdir(runtime.paths.backupsRoot, {
      withFileTypes: true,
    })) {
      if (!entry.isFile() || !entry.name.endsWith(".flashbackup")) continue;
      const absolute = path.join(runtime.paths.backupsRoot, entry.name);
      entries.push({ absolute, modified: (await stat(absolute)).mtimeMs });
    }
    entries.sort((left, right) => right.modified - left.modified);
    for (const entry of entries.slice(10)) {
      await rm(entry.absolute, { force: true });
    }
  }

  function json(response, status, body, headers = {}) {
    response.writeHead(status, {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers,
    });
    response.end(JSON.stringify(body));
  }

  async function readJson(request, limit = 2 * 1024 * 1024) {
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
      size += chunk.length;
      if (size > limit) throw new Error("REQUEST_TOO_LARGE");
      chunks.push(chunk);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  }

  async function readBuffer(request, limit) {
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
      size += chunk.length;
      if (size > limit) throw new Error("REQUEST_TOO_LARGE");
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }

  async function handleOfflineApi(request, response, pathname) {
    if (request.method === "GET" && pathname === "/api/offline/health") {
      json(response, 200, {
        ok: true,
        offline: true,
        nonce: options.instanceNonce ?? "",
      });
      return true;
    }

    if (request.method === "POST" && pathname === "/api/offline/shutdown") {
      if (request.headers["x-flash-control"] !== config.controlSecret) {
        json(response, 403, { error: "CONTROL_FORBIDDEN" });
        return true;
      }
      json(response, 200, { ok: true });
      setImmediate(async () => {
        // 立即断开所有活跃/keep-alive 连接，避免 server.close() 等待连接而挂起
        server.closeAllConnections?.();
        server.close();
        try {
          await runtime.miniflare.dispose();
        } finally {
          process.exit(0);
        }
      });
      return true;
    }

    if (request.method === "GET" && pathname === "/api/offline/status") {
      json(response, 200, {
        offline: true,
        teacher: isTeacherRequest(request, config),
      });
      return true;
    }

    if (request.method === "POST" && pathname === "/api/offline/session") {
      const now = Date.now();
      const key = request.socket.remoteAddress ?? "loopback";
      const attempt = failures.get(key);
      if (attempt && attempt.lockedUntil > now) {
        json(response, 429, { error: "PIN_LOCKED", retryAfter: 60 });
        return true;
      }

      let body;
      try {
        body = await readJson(request);
      } catch {
        json(response, 400, { error: "INVALID_REQUEST" });
        return true;
      }
      if (!(await verifyPin(String(body.pin ?? ""), config.pinHash))) {
        const count = (attempt?.count ?? 0) + 1;
        failures.set(key, {
          count: count >= 5 ? 0 : count,
          lockedUntil: count >= 5 ? now + 60_000 : 0,
        });
        json(response, 401, { error: "INVALID_PIN" });
        return true;
      }

      failures.delete(key);
      const token = createTeacherSession(config.workerSessionSecret);
      json(
        response,
        200,
        { ok: true },
        {
          "set-cookie":
            `flash_local_teacher=${token}; HttpOnly; SameSite=Strict; ` +
            "Path=/; Max-Age=28800",
        },
      );
      return true;
    }

    if (request.method === "DELETE" && pathname === "/api/offline/session") {
      json(
        response,
        200,
        { ok: true },
        {
          "set-cookie":
            "flash_local_teacher=; HttpOnly; SameSite=Strict; " +
            "Path=/; Max-Age=0",
        },
      );
      return true;
    }

    if (request.method === "POST" && pathname === "/api/offline/pin") {
      if (!isTeacherRequest(request, config)) {
        json(response, 401, { error: "AUTHENTICATION_REQUIRED" });
        return true;
      }
      let body;
      try {
        body = await readJson(request);
      } catch {
        json(response, 400, { error: "INVALID_REQUEST" });
        return true;
      }
      if (
        !(await verifyPin(String(body.currentPin ?? ""), config.pinHash))
      ) {
        json(response, 403, { error: "CURRENT_PIN_INCORRECT" });
        return true;
      }
      try {
        config = { ...config, pinHash: await hashPin(String(body.newPin ?? "")) };
        await writeConfigAtomic(runtime.paths.configPath, config);
      } catch (error) {
        json(response, 400, {
          error:
            error instanceof Error ? error.message : "PIN_UPDATE_FAILED",
        });
        return true;
      }
      json(response, 200, { ok: true });
      return true;
    }

    if (request.method === "POST" && pathname === "/api/offline/backup") {
      if (!isTeacherRequest(request, config)) {
        json(response, 401, { error: "AUTHENTICATION_REQUIRED" });
        return true;
      }
      const backup = await recycleWorker(() =>
        createBackupBuffer(runtime.paths.dataRoot),
      );
      const stamp = new Date().toISOString().replaceAll(":", "-");
      response.writeHead(200, {
        "content-type": "application/octet-stream",
        "content-disposition":
          `attachment; filename="flash-class-${stamp}.flashbackup"`,
        "content-length": String(backup.length),
        "cache-control": "no-store",
      });
      response.end(backup);
      return true;
    }

    if (request.method === "GET" && pathname === "/api/offline/backups") {
      if (!isTeacherRequest(request, config)) {
        json(response, 401, { error: "AUTHENTICATION_REQUIRED" });
        return true;
      }
      await pruneBackups();
      const files = [];
      for (const entry of await readdir(runtime.paths.backupsRoot, {
        withFileTypes: true,
      })) {
        if (!entry.isFile() || !entry.name.endsWith(".flashbackup")) continue;
        const info = await stat(path.join(runtime.paths.backupsRoot, entry.name));
        files.push({
          name: entry.name,
          size: info.size,
          updatedAt: info.mtime.toISOString(),
        });
      }
      files.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
      json(response, 200, { files });
      return true;
    }

    if (request.method === "POST" && pathname === "/api/offline/restore") {
      if (!isTeacherRequest(request, config)) {
        json(response, 401, { error: "AUTHENTICATION_REQUIRED" });
        return true;
      }
      try {
        const backup = await readBuffer(request, 128 * 1024 * 1024);
        const header=JSON.parse(gunzipSync(backup,{maxOutputLength:256*1024*1024}).toString("utf8"));
        if(!header.files?.some(f=>f.path==="d1/classroom.sqlite"))throw new Error("此备份不属于通用客户版，请使用原版打开，不能跨版本恢复。");
        const stamp = new Date().toISOString().replaceAll(":", "-");
        await recycleWorker(async () => {
          await writeBackup(
            runtime.paths.dataRoot,
            path.join(
              runtime.paths.backupsRoot,
              `恢复前-${stamp}.flashbackup`,
            ),
          );
          await restoreBackupBuffer(backup, runtime.paths.dataRoot);
        });
        await pruneBackups();
        json(response, 200, { ok: true });
      } catch (error) {
        json(response, 400, {
          error: error instanceof Error ? error.message : "RESTORE_FAILED",
        });
      }
      return true;
    }
    return false;
  }

  const server = http.createServer(async (request, response) => {
    try {
      if(maintenance){json(response,503,{error:"正在备份或恢复，请稍后重试。"});return;}
      const actualPort =
        runtime.server?.address()?.port ?? runtime.port;
      const validHosts = new Set([
        `${runtime.host}:${actualPort}`,
        `localhost:${actualPort}`,
      ]);
      if (!validHosts.has(request.headers.host ?? "")) {
        json(response, 400, { error: "INVALID_HOST" });
        return;
      }
      const requestUrl = new URL(
        request.url ?? "/",
        `http://${runtime.host}:${actualPort}`,
      );
      if (
        requestUrl.pathname.startsWith("/api/offline/") &&
        (await handleOfflineApi(request, response, requestUrl.pathname))
      ) {
        return;
      }
      const webRequest = toWebRequest(
        request,
        runtime.host,
        actualPort,
        config,
      );
      const webResponse = await runtime.miniflare.dispatchFetch(
        webRequest.url,
        {
          method: webRequest.method,
          headers: webRequest.headers,
          body:
            webRequest.method === "GET" || webRequest.method === "HEAD"
              ? undefined
              : webRequest.body,
          duplex: "half",
        },
      );
      await sendWebResponse(webResponse, response);
    } catch (error) {
      response.statusCode = 500;
      response.setHeader("content-type", "application/json; charset=utf-8");
      response.end(
        JSON.stringify({
          error: "OFFLINE_RUNTIME_ERROR",
          message: error instanceof Error ? error.message : "Unknown error",
        }),
      );
    }
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(runtime.port, runtime.host, resolve);
  });
  runtime.server = server;

  return {
    ...runtime,
    url: `http://${runtime.host}:${server.address().port}`,
    async close() {
      await new Promise((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      );
      await runtime.miniflare.dispose();
    },
  };
}



