import { C as __toESM, t as require_jsx_runtime, y as require_react } from "../index.js";
import { n as useLocalDraft, t as LocalDraftBanner } from "./local-draft-DAdsnU5U.js";
//#region components/publish-controls.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function PublishControls({ item, compact = false, onSaved }) {
	const [current, setCurrent] = (0, import_react.useState)(item);
	const [title, setTitle] = (0, import_react.useState)(item.title);
	const [summary, setSummary] = (0, import_react.useState)(item.summary);
	const [draftText, setDraftText] = (0, import_react.useState)(JSON.stringify(item.draft, null, 2));
	const [pending, setPending] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	const localDraft = useLocalDraft({
		editable: true,
		entityId: current.id ?? `${current.section}-${current.type}-new`,
		value: {
			title,
			summary,
			draftText
		},
		onRestore: (value) => {
			setTitle(value.title);
			setSummary(value.summary);
			setDraftText(value.draftText);
		}
	});
	async function ensureCreated() {
		if (current.id && !current.id.startsWith("default-")) return current;
		const response = await fetch("/api/content", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				section: current.section,
				type: current.type,
				title,
				summary,
				draft: JSON.parse(draftText)
			})
		});
		const result = await response.json();
		if (!response.ok || !result.item) throw new Error("CREATE_FAILED");
		setCurrent(result.item);
		onSaved?.(result.item);
		return result.item;
	}
	async function saveDraft() {
		await perform(async () => {
			const created = await ensureCreated();
			await accept(await fetch("/api/content", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					id: created.id,
					expectedVersion: created.version,
					action: "update",
					title,
					summary,
					draft: JSON.parse(draftText)
				})
			}), "草稿已保存。");
		});
	}
	async function transition(action) {
		await perform(async () => {
			const created = await ensureCreated();
			await accept(await fetch("/api/content", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					id: created.id,
					expectedVersion: created.version,
					action
				})
			}), {
				publish: "已发布，家长现在可以看到。",
				withdraw: "已撤回。",
				archive: "已归档。",
				trash: "已移入回收站。"
			}[action]);
		});
	}
	async function accept(response, successMessage) {
		const result = await response.json();
		if (response.status === 409) throw new Error("VERSION_CONFLICT");
		if (!response.ok || !result.item) throw new Error("SAVE_FAILED");
		setCurrent(result.item);
		setTitle(result.item.title);
		setSummary(result.item.summary);
		setDraftText(JSON.stringify(result.item.draft, null, 2));
		setMessage(successMessage);
		localDraft.confirmSaved();
		onSaved?.(result.item);
	}
	async function perform(operation) {
		if (pending) return;
		setPending(true);
		setMessage("");
		try {
			await operation();
		} catch (error) {
			setMessage(error instanceof Error && error.message === "VERSION_CONFLICT" ? "内容已被另一位老师更新，请刷新页面后重试。" : "暂时无法保存，请保留当前内容并稍后重试。");
		} finally {
			setPending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `publish-controls${compact ? " publish-controls--compact" : ""}`,
		children: [
			!compact ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "publish-controls__fields",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalDraftBanner, { ...localDraft }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["标题", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: title,
						onChange: (event) => setTitle(event.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["简介", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: summary,
						onChange: (event) => setSummary(event.target.value),
						rows: 2
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["内容数据", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: draftText,
						onChange: (event) => setDraftText(event.target.value),
						rows: 10,
						spellCheck: false
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: saveDraft,
						disabled: pending,
						children: "保存草稿"
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "publish-controls__actions",
				"aria-label": "发布操作",
				children: [
					(current.status === "draft" || current.status === "published" || current.status === "withdrawn" || current.status === "archived") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => transition("publish"),
						disabled: pending,
						children: "发布"
					}),
					current.status === "published" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => transition("withdraw"),
						disabled: pending,
						children: "撤回"
					}) : null,
					current.status === "published" || current.status === "withdrawn" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => transition("archive"),
						disabled: pending,
						children: "归档"
					}) : null,
					current.status !== "trashed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "danger-action",
						type: "button",
						onClick: () => transition("trash"),
						disabled: pending,
						children: "移入回收站"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `status-chip status-chip--${current.status}`,
						children: statusLabel(current.status)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "form-message form-message--ink",
				role: "status",
				"aria-live": "polite",
				children: message
			})
		]
	});
}
function statusLabel(status) {
	return {
		draft: "草稿",
		published: "已发布",
		withdrawn: "已撤回",
		archived: "已归档",
		trashed: "回收站"
	}[status];
}
//#endregion
export { PublishControls };
