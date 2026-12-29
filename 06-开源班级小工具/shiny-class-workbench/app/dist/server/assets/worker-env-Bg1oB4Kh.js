import { env } from "../../../offline/native-runtime.mjs";
//#region lib/worker-env.ts
function getRuntimeEnv() {
	return env;
}
function getD1Database() {
	const database = getRuntimeEnv().DB;
	if (!database) throw new Error("Database is unavailable");
	return database;
}
function getMediaBucket() {
	const bucket = getRuntimeEnv().MEDIA;
	if (!bucket) throw new Error("Media storage is unavailable");
	return bucket;
}
function requireRuntimeValue(name) {
	const value = getRuntimeEnv()[name]?.trim();
	if (!value) throw new Error("Server authentication is not configured");
	return value;
}
//#endregion
export { getD1Database, getMediaBucket, getRuntimeEnv, requireRuntimeValue };

