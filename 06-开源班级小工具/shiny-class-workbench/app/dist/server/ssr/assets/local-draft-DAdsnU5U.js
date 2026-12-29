import { C as __toESM, t as require_jsx_runtime, y as require_react } from "../index.js";
//#region components/local-draft.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var LOCAL_DRAFT_SCHEMA = 1;
var LOCAL_DRAFT_TTL_MS = 720 * 60 * 60 * 1e3;
function readLocalDraft(key, now = Date.now()) {
	if (typeof localStorage === "undefined") return null;
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return null;
		const value = JSON.parse(raw);
		if (value.schemaVersion !== LOCAL_DRAFT_SCHEMA || typeof value.savedAt !== "number" || value.savedAt > now || now - value.savedAt > LOCAL_DRAFT_TTL_MS || value.value === void 0) {
			localStorage.removeItem(key);
			return null;
		}
		return value;
	} catch {
		localStorage.removeItem(key);
		return null;
	}
}
function useLocalDraft({ editable, entityId, value, onRestore }) {
	const key = `flash-draft:${entityId}`;
	const [recovered, setRecovered] = (0, import_react.useState)(null);
	const ready = (0, import_react.useRef)(false);
	const skipFingerprint = (0, import_react.useRef)(null);
	const activeKey = (0, import_react.useRef)(null);
	const keyJustChanged = (0, import_react.useRef)(false);
	const fingerprint = safeFingerprint(value);
	(0, import_react.useEffect)(() => {
		if (!editable) return;
		if (activeKey.current === key) return;
		activeKey.current = key;
		keyJustChanged.current = true;
		ready.current = false;
		setRecovered(readLocalDraft(key));
		skipFingerprint.current = fingerprint;
		ready.current = true;
	}, [
		editable,
		fingerprint,
		key
	]);
	(0, import_react.useEffect)(() => {
		if (!editable || !ready.current || recovered) return;
		if (keyJustChanged.current) {
			keyJustChanged.current = false;
			return;
		}
		if (skipFingerprint.current === fingerprint) return;
		skipFingerprint.current = null;
		try {
			localStorage.setItem(key, JSON.stringify({
				schemaVersion: LOCAL_DRAFT_SCHEMA,
				savedAt: Date.now(),
				value
			}));
		} catch {}
	}, [
		editable,
		fingerprint,
		key,
		recovered,
		value
	]);
	function restore() {
		if (!recovered) return;
		onRestore(recovered.value);
		setRecovered(null);
	}
	function ignore() {
		skipFingerprint.current = safeFingerprint(value);
		localStorage.removeItem(key);
		setRecovered(null);
	}
	function confirmSaved() {
		skipFingerprint.current = safeFingerprint(value);
		localStorage.removeItem(key);
		setRecovered(null);
	}
	return {
		available: editable && recovered !== null,
		confirmSaved,
		ignore,
		restore
	};
}
function safeFingerprint(value) {
	try {
		return JSON.stringify(value);
	} catch {
		return "";
	}
}
function LocalDraftBanner({ available, ignore, restore }) {
	if (!available) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "local-draft-banner",
		role: "note",
		"aria-live": "polite",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "发现本机草稿" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "仅保存在这台设备；共用电脑请注意隐私。" })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: restore,
				children: "恢复"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: ignore,
				children: "忽略"
			})
		]
	});
}
//#endregion
export { useLocalDraft as n, LocalDraftBanner as t };
