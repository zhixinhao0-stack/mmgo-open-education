import { C as __toESM, t as require_jsx_runtime, y as require_react } from "../index.js";
//#region components/offline-teacher-login.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function OfflineTeacherLogin() {
	const [pin, setPin] = (0, import_react.useState)("");
	const [pending, setPending] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	async function submit(event) {
		event.preventDefault();
		if (pending) return;
		setPending(true);
		setError("");
		try {
			const response = await fetch("/api/offline/session", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ pin })
			});
			if (!response.ok) {
				setError((await response.json().catch(() => ({}))).error === "PIN_LOCKED" ? "连续输入错误次数较多，请一分钟后再试。" : "密码不正确，请重新输入。");
				setPending(false);
				return;
			}
			globalThis.location.assign("/teacher");
		} catch {
			setError("本地服务暂时没有响应，请重新启动闪光班。");
			setPending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "offline-pin-form",
		onSubmit: submit,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: "offline-teacher-pin",
				children: "教师密码"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				id: "offline-teacher-pin",
				name: "pin",
				type: "password",
				inputMode: "numeric",
				autoComplete: "current-password",
				pattern: "[0-9]{6}",
				minLength: 6,
				maxLength: 6,
				value: pin,
				onChange: (event) => setPin(event.target.value.replace(/\D/gu, "")),
				placeholder: "请输入 6 位密码",
				required: true,
				autoFocus: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				disabled: pending || pin.length !== 6,
				children: pending ? "正在进入…" : "进入教师建设空间"
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "offline-pin-form__error",
				role: "alert",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "offline-pin-form__note",
				children: "本机离线验证，不会上传密码或班级数据。"
			})
		]
	});
}
//#endregion
export { OfflineTeacherLogin };
