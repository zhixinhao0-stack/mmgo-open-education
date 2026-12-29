import { C as __toESM, t as require_jsx_runtime, y as require_react } from "../index.js";
import { t as chatGPTSignInPath } from "./chatgpt-paths-BPdZVmr-.js";
//#region components/parent-gate.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var GENERIC_ERROR = "暂时无法进入，请检查访问码后再试。";
function ParentGate() {
	const [code, setCode] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	async function submitAccessCode(event) {
		event.preventDefault();
		if (pending) return;
		setPending(true);
		setError("");
		try {
			const response = await fetch("/api/parent-session", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ code: code.trim() })
			});
			const result = await response.json();
			if (!response.ok || result.ok !== true) {
				setError(GENERIC_ERROR);
				return;
			}
			window.location.assign("/see");
		} catch {
			setError(GENERIC_ERROR);
		} finally {
			setPending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "parent-gate",
		id: "parent-access",
		"aria-labelledby": "parent-gate-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "parent-gate__intro",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "eyebrow",
					children: "FAMILY SPACE"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "parent-gate-title",
					children: "从这里，走近孩子的这一周。"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "输入班级提供的家长访问码，查看已发布的成长故事与每周闪光。" })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "parent-gate__form",
			onSubmit: submitAccessCode,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					htmlFor: "parent-code",
					children: "家长访问码"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "parent-gate__field",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "parent-code",
						name: "code",
						type: "password",
						autoComplete: "current-password",
						value: code,
						onChange: (event) => setCode(event.target.value),
						required: true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: pending,
						children: pending ? "正在验证…" : "进入家长空间"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "form-message",
					role: "status",
					"aria-live": "polite",
					children: error
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "teacher-sign-in",
					href: chatGPTSignInPath("/teacher"),
					children: "教师使用 ChatGPT 登录"
				})
			]
		})]
	});
}
//#endregion
export { ParentGate };
