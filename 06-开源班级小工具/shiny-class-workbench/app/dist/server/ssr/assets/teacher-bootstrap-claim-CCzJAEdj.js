import { C as __toESM, t as require_jsx_runtime, y as require_react } from "../index.js";
//#region components/teacher-bootstrap-claim.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var SAFE_FAILURE_MESSAGE = "暂时无法完成认领。请确认认领码后稍候再试，或联系班级管理员。";
function TeacherBootstrapClaim({ onClaimed }) {
	const formRef = (0, import_react.useRef)(null);
	const requestPending = (0, import_react.useRef)(false);
	const [pending, setPending] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	async function claim(event) {
		event.preventDefault();
		if (requestPending.current) return;
		const form = event.currentTarget;
		const setupCode = new FormData(form).get("setupCode");
		if (typeof setupCode !== "string" || !setupCode.trim()) return;
		requestPending.current = true;
		setPending(true);
		setMessage("");
		try {
			if ((await fetch("/api/bootstrap", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ setupCode })
			})).status !== 201) {
				setMessage(SAFE_FAILURE_MESSAGE);
				return;
			}
			formRef.current?.reset();
			setMessage("认领成功，正在进入教师建设空间…");
			if (onClaimed) onClaimed();
			else globalThis.location.assign("/teacher");
		} catch {
			setMessage(SAFE_FAILURE_MESSAGE);
		} finally {
			requestPending.current = false;
			setPending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		ref: formRef,
		className: "teacher-bootstrap",
		onSubmit: claim,
		"aria-labelledby": "teacher-bootstrap-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: "teacher-setup-code",
				children: "首位教师认领码"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "teacher-bootstrap__field",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "teacher-setup-code",
					name: "setupCode",
					type: "password",
					autoComplete: "new-password",
					required: true,
					maxLength: 256,
					spellCheck: false,
					"aria-describedby": "teacher-setup-help"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					disabled: pending,
					children: pending ? "正在认领…" : "认领管理员身份"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
				id: "teacher-setup-help",
				children: "认领码不会保存在此设备；提交前请确认身边无人能看到屏幕。"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "teacher-bootstrap__message",
				role: "status",
				"aria-live": "polite",
				children: pending ? "正在安全认领…" : message
			})
		]
	});
}
//#endregion
export { TeacherBootstrapClaim };
