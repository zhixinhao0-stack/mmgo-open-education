import path from "node:path";

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "::1"]);

export function assertLoopbackHost(host) {
  if (!LOOPBACK_HOSTS.has(String(host).trim().toLowerCase())) {
    throw new Error("LOOPBACK_ONLY");
  }
}

export function assertPathInside(root, candidate) {
  const resolvedRoot = path.resolve(root);
  const resolvedCandidate = path.resolve(candidate);
  const relative = path.relative(resolvedRoot, resolvedCandidate);
  if (
    relative === ".." ||
    relative.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relative)
  ) {
    throw new Error("PATH_OUTSIDE_ROOT");
  }
  return resolvedCandidate;
}

export function resolveOfflinePaths(root) {
  const productRoot = path.resolve(root);
  const appRoot = path.join(productRoot, "app");
  const dataRoot = path.join(productRoot, "data");
  return {
    productRoot,
    appRoot,
    dataRoot,
    backupsRoot: path.join(productRoot, "backups"),
    d1Root: path.join(dataRoot, "d1"),
    r2Root: path.join(dataRoot, "media"),
    configPath: path.join(dataRoot, "config.json"),
    runtimeStatePath: path.join(dataRoot, "runtime.json"),
    clientRoot: path.join(appRoot, "dist", "client"),
    workerEntrypoint: path.join(appRoot, "dist", "server", "index.js"),
    migrationsRoot: path.join(appRoot, "dist", ".openai", "drizzle"),
  };
}
