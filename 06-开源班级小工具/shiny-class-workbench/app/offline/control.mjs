import { openSync, closeSync } from "node:fs";
import { ensureCustomer } from "./customer-init.mjs";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import net from "node:net";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { readConfig } from "./config.mjs";
import { resolveOfflinePaths } from "./paths.mjs";
import { startOfflineServer } from "./server.mjs";

const PORT_START = 43120;
const PORT_END = 43139;

function argument(name, fallback = "") {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] ?? fallback : fallback;
}

function productRootFromArguments() {
  const supplied = argument("--root");
  if (supplied) return path.resolve(supplied);
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
}

async function readRuntimeState(statePath) {
  try {
    return JSON.parse(await readFile(statePath, "utf8"));
  } catch {
    return null;
  }
}

async function health(state) {
  if (!state?.port || !state?.nonce) return false;
  try {
    const response = await fetch(
      `http://127.0.0.1:${state.port}/api/offline/health`,
      { signal: AbortSignal.timeout(1_000) },
    );
    const body = await response.json();
    return response.ok && body.nonce === state.nonce;
  } catch {
    return false;
  }
}

async function portAvailable(port) {
  return await new Promise((resolve) => {
    const probe = net.createServer();
    probe.unref();
    probe.once("error", () => resolve(false));
    probe.listen(port, "127.0.0.1", () => {
      probe.close(() => resolve(true));
    });
  });
}

async function choosePort() {
  for (let port = PORT_START; port <= PORT_END; port += 1) {
    if (await portAvailable(port)) return port;
  }
  throw new Error("没有可用的本机端口（43120—43139）。");
}

function openBrowser(url) {
  process.stdout.write(url+"\n");
  if(process.argv.includes("--no-browser"))return;
  const child = spawn("cmd.exe", ["/d", "/c", "start", "", url], {
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  });
  child.unref();
}

async function start(productRoot) {
  await ensureCustomer(productRoot);
  const paths = resolveOfflinePaths(productRoot);
  const existing = await readRuntimeState(paths.runtimeStatePath);
  if (await health(existing)) {
    openBrowser(`http://127.0.0.1:${existing.port}/`);
    return;
  }
  await rm(paths.runtimeStatePath, { force: true });
  const port = await choosePort();
  const nonce = randomBytes(18).toString("base64url");
  const nodeExecutable = process.execPath;
  const logFd=openSync(path.join(paths.dataRoot,"runtime.log"),"a");
  const child = spawn(
    nodeExecutable,
    [
      fileURLToPath(import.meta.url),
      "serve",
      "--root",
      productRoot,
      "--port",
      String(port),
      "--nonce",
      nonce,
    ],
    {
      detached: true,
      stdio: ["ignore",logFd,logFd],
      windowsHide: true,
      cwd: productRoot,
    },
  );
  child.unref();closeSync(logFd);

  const deadline = Date.now() + 90_000;
  const expected = { port, nonce };
  while (Date.now() < deadline) {
    if (await health(expected)) {
      openBrowser(`http://127.0.0.1:${port}/`);
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("闪光班本地服务未能在 90 秒内启动。");
}

async function serve(productRoot) {
  const paths = resolveOfflinePaths(productRoot);
  const port = Number(argument("--port"));
  const nonce = argument("--nonce");
  if (!Number.isInteger(port) || port < PORT_START || port > PORT_END || !nonce) {
    throw new Error("INVALID_SERVE_ARGUMENTS");
  }
  const runtime = await startOfflineServer({
    productRoot,
    port,
    instanceNonce: nonce,
  });
  await mkdir(paths.dataRoot, { recursive: true });
  await writeFile(
    paths.runtimeStatePath,
    `${JSON.stringify({
      pid: process.pid,
      port,
      nonce,
      startedAt: new Date().toISOString(),
    })}\n`,
    "utf8",
  );
  const cleanup = async () => {
    await rm(paths.runtimeStatePath, { force: true });
  };
  process.once("exit", () => {
    void cleanup();
  });
  process.once("SIGINT", async () => {
    await runtime.close();
    await cleanup();
    process.exit(0);
  });
  process.once("SIGTERM", async () => {
    await runtime.close();
    await cleanup();
    process.exit(0);
  });
  await new Promise((resolve) => runtime.server.once("close", resolve));
  await cleanup();
}

async function stop(productRoot) {
  const paths = resolveOfflinePaths(productRoot);
  const state = await readRuntimeState(paths.runtimeStatePath);
  if (!(await health(state))) {
    await rm(paths.runtimeStatePath, { force: true });
    return;
  }
  const config = await readConfig(paths.configPath);
  await fetch(`http://127.0.0.1:${state.port}/api/offline/shutdown`, {
    method: "POST",
    headers: { "x-flash-control": config.controlSecret },
    signal: AbortSignal.timeout(3_000),
  });
  const deadline = Date.now() + 5_000;
  while (Date.now() < deadline && (await health(state))) {
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  await rm(paths.runtimeStatePath, { force: true });
}

const command = process.argv[2] ?? "start";
const productRoot = productRootFromArguments();

try {
  if (command === "start") await start(productRoot);
  else if (command === "serve") await serve(productRoot);
  else if (command === "stop") await stop(productRoot);
  else throw new Error(`未知命令：${command}`);
} catch (error) {
  process.stderr.write(
    `闪光班离线版：${error instanceof Error ? error.message : "操作失败"}\n`,
  );
  process.exitCode = 1;
}

