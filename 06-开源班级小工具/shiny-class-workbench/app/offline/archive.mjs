import { createHash, randomBytes } from "node:crypto";
import {
  access,
  cp,
  mkdir,
  readdir,
  readFile,
  rename,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { gzipSync, gunzipSync } from "node:zlib";
import { assertPathInside } from "./paths.mjs";

const FORMAT = "flash-class-backup";
const VERSION = 1;
const MAX_FILE_BYTES = 256 * 1024 * 1024;
const MAX_TOTAL_BYTES = 128 * 1024 * 1024;
const ALLOWED_PATH =
  /^(?:d1|media)\/[^/](?:.*)?$|^config\/public-settings\.json$/u;

function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}

function archivePath(value) {
  return value.split(path.sep).join("/");
}

async function exists(candidate) {
  try {
    await access(candidate);
    return true;
  } catch {
    return false;
  }
}

async function collectFiles(root, relativeRoot, output) {
  const absoluteRoot = path.join(root, relativeRoot);
  if (!(await exists(absoluteRoot))) return;
  for (const entry of await readdir(absoluteRoot, { withFileTypes: true })) {
    const relative = path.join(relativeRoot, entry.name);
    const absolute = assertPathInside(root, path.join(root, relative));
    if (entry.isSymbolicLink()) throw new Error("BACKUP_SYMLINK_REJECTED");
    if (entry.isDirectory()) {
      await collectFiles(root, relative, output);
    } else if (entry.isFile()) {
      const fileStat = await stat(absolute);
      if (fileStat.size > MAX_FILE_BYTES) throw new Error("BACKUP_FILE_TOO_LARGE");
      if(output.reduce((n,f)=>n+f.size,0)+fileStat.size>MAX_TOTAL_BYTES)throw new Error("备份数据超过128MB，请先联系交付人员协助备份，原数据不受影响。");
      const data = await readFile(absolute);
      output.push({
        path: archivePath(relative),
        size: data.length,
        sha256: digest(data),
        dataBase64: data.toString("base64"),
      });
    }
  }
}

export async function createBackupBuffer(dataRoot, now = new Date()) {
  const files = [];
  await collectFiles(dataRoot, "d1", files);
  await collectFiles(dataRoot, "media", files);
  const publicSettings = path.join(dataRoot, "public-settings.json");
  if (await exists(publicSettings)) {
    const data = await readFile(publicSettings);
    files.push({
      path: "config/public-settings.json",
      size: data.length,
      sha256: digest(data),
      dataBase64: data.toString("base64"),
    });
  }
  files.sort((left, right) => left.path.localeCompare(right.path, "en"));
  const total = files.reduce((sum, file) => sum + file.size, 0);
  if (total > MAX_TOTAL_BYTES) throw new Error("BACKUP_TOTAL_TOO_LARGE");
  return gzipSync(
    Buffer.from(
      JSON.stringify({
        format: FORMAT,
        version: VERSION,
        createdAt: now.toISOString(),
        files,
      }),
    ),
    { level: 9 },
  );
}

export async function writeBackup(dataRoot, destination, now = new Date()) {
  const buffer = await createBackupBuffer(dataRoot, now);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, buffer);
  return { destination, size: buffer.length };
}

export function inspectBackup(buffer) {
  let envelope;
  try {
    envelope = JSON.parse(gunzipSync(buffer).toString("utf8"));
  } catch {
    throw new Error("BACKUP_CORRUPT");
  }
  if (envelope?.format !== FORMAT || envelope?.version !== VERSION) {
    throw new Error("BACKUP_FORMAT_UNSUPPORTED");
  }
  if (!Array.isArray(envelope.files)) throw new Error("BACKUP_CORRUPT");

  let total = 0;
  const seen = new Set();
  for (const file of envelope.files) {
    if (
      typeof file?.path !== "string" ||
      file.path.includes("\\") ||
      file.path.includes("..") ||
      path.posix.isAbsolute(file.path) ||
      /^[A-Za-z]:/u.test(file.path) ||
      !ALLOWED_PATH.test(file.path) ||
      seen.has(file.path)
    ) {
      throw new Error("BACKUP_PATH_REJECTED");
    }
    seen.add(file.path);
    const data = Buffer.from(String(file.dataBase64 ?? ""), "base64");
    if (
      !Number.isSafeInteger(file.size) ||
      file.size < 0 ||
      data.length !== file.size ||
      file.size > MAX_FILE_BYTES ||
      digest(data) !== file.sha256
    ) {
      throw new Error("BACKUP_INTEGRITY_FAILED");
    }
    total += file.size;
    if (total > MAX_TOTAL_BYTES) throw new Error("BACKUP_TOTAL_TOO_LARGE");
  }
  return envelope;
}

export async function restoreBackupBuffer(buffer, dataRoot) {
  const envelope = inspectBackup(buffer);
  const suffix = `${process.pid}-${randomBytes(6).toString("hex")}`;
  const stagingRoot = `${dataRoot}.restore-${suffix}`;
  const rollbackRoot = `${dataRoot}.rollback-${suffix}`;
  await mkdir(stagingRoot, { recursive: true });
  try {
    for (const file of envelope.files) {
      const mapped =
        file.path === "config/public-settings.json"
          ? "public-settings.json"
          : file.path;
      const destination = assertPathInside(
        stagingRoot,
        path.join(stagingRoot, ...mapped.split("/")),
      );
      await mkdir(path.dirname(destination), { recursive: true });
      await writeFile(destination, Buffer.from(file.dataBase64, "base64"));
    }

    await mkdir(rollbackRoot, { recursive: true });
    for (const directory of ["d1", "media"]) {
      const current = path.join(dataRoot, directory);
      const staged = path.join(stagingRoot, directory);
      const rollback = path.join(rollbackRoot, directory);
      if (await exists(current)) await rename(current, rollback);
      if (await exists(staged)) {
        await mkdir(dataRoot, { recursive: true });
        await rename(staged, current);
      } else {
        await mkdir(current, { recursive: true });
      }
    }
    const stagedSettings = path.join(stagingRoot, "public-settings.json");
    if (await exists(stagedSettings)) {
      await cp(stagedSettings, path.join(dataRoot, "public-settings.json"));
    }
    await rm(rollbackRoot, { recursive: true, force: true });
    return { restoredFiles: envelope.files.length, createdAt: envelope.createdAt };
  } catch (error) {
    for (const directory of ["d1", "media"]) {
      const current = path.join(dataRoot, directory);
      const rollback = path.join(rollbackRoot, directory);
      if (await exists(rollback)) {
        await rm(current, { recursive: true, force: true });
        await rename(rollback, current);
      }
    }
    throw error;
  } finally {
    await rm(stagingRoot, { recursive: true, force: true });
    await rm(rollbackRoot, { recursive: true, force: true });
  }
}

