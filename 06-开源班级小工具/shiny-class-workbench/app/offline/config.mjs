import {
  createHmac,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { mkdir, open, readFile, rename } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const PIN_PATTERN = /^\d{6}$/u;

function randomSecret(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

function hmac(value, secret) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export async function hashPin(pin, salt = randomBytes(16)) {
  if (!PIN_PATTERN.test(pin)) throw new Error("PIN_MUST_BE_SIX_DIGITS");
  const derived = await scrypt(pin, salt, 32);
  return `${salt.toString("base64url")}.${Buffer.from(derived).toString("base64url")}`;
}

export async function verifyPin(pin, storedHash) {
  if (!PIN_PATTERN.test(String(pin))) return false;
  const [saltText, expectedText, extra] = String(storedHash).split(".");
  if (!saltText || !expectedText || extra !== undefined) return false;
  try {
    const salt = Buffer.from(saltText, "base64url");
    const expected = Buffer.from(expectedText, "base64url");
    const actual = Buffer.from(await scrypt(pin, salt, expected.length));
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export async function createInitialConfig(pin) {
  return {
    configVersion: 1,
    pinHash: await hashPin(pin),
    bridgeSecret: randomSecret(),
    workerSessionSecret: randomSecret(),
    controlSecret: randomSecret(),
    createdAt: new Date().toISOString(),
  };
}

export async function readConfig(configPath) {
  const value = JSON.parse(await readFile(configPath, "utf8"));
  for (const key of [
    "pinHash",
    "bridgeSecret",
    "workerSessionSecret",
    "controlSecret",
  ]) {
    if (typeof value[key] !== "string" || value[key].length < 20) {
      throw new Error("INVALID_OFFLINE_CONFIG");
    }
  }
  return value;
}

export async function writeConfigAtomic(configPath, config) {
  await mkdir(path.dirname(configPath), { recursive: true });
  const temporaryPath = `${configPath}.${process.pid}.${randomSecret(6)}.tmp`;
  const handle = await open(temporaryPath, "wx");
  try {
    await handle.writeFile(`${JSON.stringify(config, null, 2)}\n`, "utf8");
    await handle.sync();
  } finally {
    await handle.close();
  }
  await rename(temporaryPath, configPath);
}

export function createTeacherSession(
  secret,
  now = Math.floor(Date.now() / 1_000),
  lifetimeSeconds = 8 * 60 * 60,
) {
  const payload = Buffer.from(
    JSON.stringify({
      kind: "teacher",
      exp: now + lifetimeSeconds,
      nonce: randomSecret(12),
    }),
  ).toString("base64url");
  return `${payload}.${hmac(payload, secret)}`;
}

export function verifyTeacherSession(
  token,
  secret,
  now = Math.floor(Date.now() / 1_000),
) {
  try {
    const [payload, supplied, extra] = String(token).split(".");
    if (!payload || !supplied || extra !== undefined) return null;
    const expected = hmac(payload, secret);
    const suppliedBytes = Buffer.from(supplied);
    const expectedBytes = Buffer.from(expected);
    if (
      suppliedBytes.length !== expectedBytes.length ||
      !timingSafeEqual(suppliedBytes, expectedBytes)
    ) {
      return null;
    }
    const candidate = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    );
    if (
      candidate.kind !== "teacher" ||
      !Number.isSafeInteger(candidate.exp) ||
      candidate.exp <= now
    ) {
      return null;
    }
    return candidate;
  } catch {
    return null;
  }
}

