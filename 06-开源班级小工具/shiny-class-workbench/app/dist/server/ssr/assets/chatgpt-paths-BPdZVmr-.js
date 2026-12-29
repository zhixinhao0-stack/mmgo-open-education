//#region lib/chatgpt-paths.ts
var SIGN_IN_PATH = "/signin-with-chatgpt";
var SIGN_OUT_PATH = "/signout-with-chatgpt";
var CALLBACK_PATH = "/callback";
function chatGPTSignInPath(returnTo) {
	const safeReturnTo = safeRelativeReturnPath(returnTo);
	return `${SIGN_IN_PATH}?return_to=${encodeURIComponent(safeReturnTo)}`;
}
function safeRelativeReturnPath(value) {
	if (!value.startsWith("/") || value.startsWith("//")) return "/";
	let url;
	try {
		url = new URL(value, "https://app.local");
	} catch {
		return "/";
	}
	if (url.origin !== "https://app.local") return "/";
	if (isReservedAuthPath(url.pathname)) return "/";
	return `${url.pathname}${url.search}${url.hash}`;
}
function isReservedAuthPath(pathname) {
	return pathname === SIGN_IN_PATH || pathname === SIGN_OUT_PATH || pathname === CALLBACK_PATH;
}
//#endregion
export { chatGPTSignInPath as t };
