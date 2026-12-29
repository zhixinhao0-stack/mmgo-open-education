import { C as __toESM, t as require_jsx_runtime, y as require_react } from "../index.js";
import { n as useLocalDraft, t as LocalDraftBanner } from "./local-draft-DAdsnU5U.js";
//#region lib/praise-compositor.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var PRAISE_TEXT_MAX_LENGTH = 1800;
function composePraiseText(raw) {
	const normalized = raw.replace(/\r\n?/gu, "\n").trim();
	if (!normalized) throw new Error("EMPTY_TEXT");
	if (normalized.length > 1800) throw new Error("TEXT_TOO_LONG");
	const lines = normalized.split("\n");
	const salutationIndex = lines.findIndex((line) => line.trim().length > 0);
	const salutation = lines[salutationIndex]?.trim() ?? "";
	const body = lines.slice(salutationIndex + 1).join("\n").trim();
	if (!body) throw new Error("BODY_REQUIRED");
	const paragraphs = body.split(/\n\s*\n+/gu).map((paragraph) => paragraph.replace(/\s*\n\s*/gu, "").trim()).filter(Boolean);
	if (paragraphs.length === 0) throw new Error("BODY_REQUIRED");
	const bodyLength = paragraphs.join("").length;
	return {
		rawText: [salutation, ...paragraphs].join("\n\n"),
		studentName: extractStudentName(salutation),
		salutation,
		paragraphs,
		density: densityFor(bodyLength)
	};
}
function paginatePraiseText(value) {
	if (value.paragraphs.join("").length <= 560) return [{
		salutation: value.salutation,
		paragraphs: value.paragraphs,
		density: value.density
	}];
	const pages = [];
	let current = [];
	let currentLength = 0;
	const pushPage = () => {
		if (current.length > 0) pages.push(current);
		current = [];
		currentLength = 0;
	};
	for (const paragraph of value.paragraphs) {
		const units = paragraph.length <= 520 ? [paragraph] : splitParagraph(paragraph);
		for (const unit of units) {
			if (currentLength > 0 && currentLength + unit.length > 520) pushPage();
			current.push(unit);
			currentLength += unit.length;
		}
	}
	pushPage();
	return pages.map((paragraphs, index) => ({
		salutation: index === 0 ? value.salutation : null,
		paragraphs,
		density: densityFor(paragraphs.join("").length)
	}));
}
function praiseLetterToRawText(letter) {
	if (letter.rawText) return composePraiseText(letter.rawText).rawText;
	const body = [
		letter.opening,
		...letter.paragraphs.map(({ keyword, text }) => keyword ? `${keyword}：${text}` : text),
		letter.closing
	].filter((paragraph) => paragraph.trim().length > 0);
	return [letter.salutation, ...body].join("\n\n");
}
function composedTextToLetter(value) {
	const [opening = "", ...rest] = value.paragraphs;
	const closing = rest.length > 0 ? rest.at(-1) ?? "" : "";
	const middle = rest.length > 1 ? rest.slice(0, -1) : [];
	return {
		title: value.studentName ? `${value.studentName}的表扬信` : "闪光表扬信",
		salutation: value.salutation,
		opening,
		paragraphs: middle.map((text) => ({
			keyword: "",
			text
		})),
		closing,
		rawText: value.rawText
	};
}
function splitParagraph(paragraph) {
	const sentences = paragraph.match(/[^。！？；!?;]+[。！？；!?;]?/gu) ?? [];
	if (sentences.some((sentence) => sentence.length > 520)) throw new Error("SENTENCE_TOO_LONG");
	const chunks = [];
	let current = "";
	for (const sentence of sentences) {
		if (current && current.length + sentence.length > 520) {
			chunks.push(current);
			current = "";
		}
		current += sentence;
	}
	if (current) chunks.push(current);
	return chunks;
}
function densityFor(length) {
	if (length <= 260) return "roomy";
	if (length <= 430) return "standard";
	return "compact";
}
function extractStudentName(salutation) {
	const match = salutation.match(/亲爱的(.+?)(?:同学|小组|组|：|:)/u);
	if (match?.[1]) return match[1].trim();
	return salutation.replace(/^(?:亲爱的|敬爱的|可爱的)/u, "").replace(/(?:同学|小组|组)?[：:]?$/u, "").trim().slice(0, 40) || "未命名同学";
}
//#endregion
//#region components/praise-letter-sheet.tsx
var import_jsx_runtime = require_jsx_runtime();
function PraiseLetterSheet({ studentName, letter }) {
	const [masterFailed, setMasterFailed] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "praise-sheet-stack",
		children: paginatePraiseText(composePraiseText(praiseLetterToRawText(letter))).map((page, pageIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "praise-sheet",
			"data-density": page.density,
			"data-page": pageIndex + 1,
			"data-testid": "praise-letter-sheet",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "praise-sheet__master",
					src: "/images/praise-letter-master.png",
					alt: "表扬信固定背景",
					width: 1191,
					height: 1685,
					onError: () => setMasterFailed(true)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "praise-sheet__body",
					"data-density": page.density,
					children: [page.salutation ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "praise-sheet__salutation",
						children: page.salutation
					}) : null, page.paragraphs.map((paragraph, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: paragraph }, index))]
				}),
				masterFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "praise-sheet__error",
					role: "alert",
					children: "背景图加载失败，请刷新页面后重试。"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sr-only",
					children: letter.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "sr-only",
					children: [
						studentName,
						"的表扬信，第",
						pageIndex + 1,
						"页"
					]
				})
			]
		}, pageIndex))
	});
}
//#endregion
//#region components/praise-builder.tsx
function PraiseBuilder({ editable, initialLetters }) {
	const [rawText, setRawText] = (0, import_react.useState)("");
	const [letters, setLetters] = (0, import_react.useState)(initialLetters);
	const [selectedId, setSelectedId] = (0, import_react.useState)(initialLetters[0]?.id ?? "");
	const [editingId, setEditingId] = (0, import_react.useState)(null);
	const [showPreview, setShowPreview] = (0, import_react.useState)(false);
	const [pending, setPending] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	const localDraft = useLocalDraft({
		editable,
		entityId: "praise-builder",
		value: { rawText },
		onRestore: (value) => {
			setRawText(value.rawText);
			setShowPreview(true);
		}
	});
	const composed = (0, import_react.useMemo)(() => {
		try {
			return composePraiseText(rawText);
		} catch {
			return null;
		}
	}, [rawText]);
	const previewLetter = composed ? composedTextToLetter(composed) : null;
	const selectedLetter = letters.find((letter) => letter.id === selectedId) ?? letters[0] ?? null;
	const visibleLetter = showPreview && previewLetter && composed ? {
		id: "preview",
		studentName: composed.studentName,
		letter: previewLetter,
		source: "teacher",
		status: "draft",
		publishedAt: null
	} : selectedLetter;
	const isPreview = visibleLetter?.id === "preview";
	async function save(event) {
		event.preventDefault();
		if (!composed || pending) {
			setMessage("请先填写称呼和完整正文。");
			return;
		}
		setPending(true);
		setMessage(editingId ? "正在保存修改…" : "正在保存原稿…");
		try {
			if (editingId) {
				const current = letters.find((letter) => letter.id === editingId);
				if (!current?.version) throw new Error("MISSING_VERSION");
				const response = await fetch("/api/praise/generate", {
					method: "PATCH",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						id: current.id,
						action: "edit",
						expectedVersion: current.version,
						letter: composedTextToLetter(composed)
					})
				});
				if (!response.ok) throw new Error("SAVE_FAILED");
				const body = await response.json();
				setLetters((items) => items.map((item) => item.id === current.id ? body.letter : item));
				setSelectedId(current.id);
			} else {
				const response = await fetch("/api/praise/generate", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ rawText: composed.rawText })
				});
				const saved = (await response.json()).results?.[0];
				if (!response.ok || !saved || saved.ok !== true) throw new Error("SAVE_FAILED");
				setLetters((items) => [saved, ...items.filter((item) => item.id !== saved.id)]);
				setSelectedId(saved.id);
			}
			localDraft.confirmSaved();
			setRawText("");
			setEditingId(null);
			setShowPreview(false);
			setMessage(editingId ? "修改已保存。" : "原稿已保存，可以复制、打印或发布。");
		} catch {
			setMessage("保存失败，原稿仍保留在编辑器中，请稍后重试。");
		} finally {
			setPending(false);
		}
	}
	function editLetter(view) {
		if (!view.letter.rawText) return;
		setSelectedId(view.id);
		setEditingId(view.id);
		setRawText(praiseLetterToRawText(view.letter));
		setShowPreview(true);
		setMessage("已载入原稿，修改后请保存。");
	}
	async function mutateLetter(view, action) {
		if (pending || !view.version) return;
		setPending(true);
		try {
			const response = await fetch("/api/praise/generate", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					id: view.id,
					action,
					expectedVersion: view.version
				})
			});
			if (!response.ok) throw new Error("MUTATE_FAILED");
			const body = await response.json();
			setLetters((items) => items.map((item) => item.id === view.id ? body.letter : item));
			setMessage(statusMessage(action));
		} catch {
			setMessage("操作失败，可能已有更新，请刷新后重试。");
		} finally {
			setPending(false);
		}
	}
	function selectLetter(id) {
		setSelectedId(id);
		setEditingId(null);
		setShowPreview(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "praise-builder",
		className: "praise-builder",
		"aria-labelledby": "praise-builder-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "praise-builder__header",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "eyebrow",
					children: "LET EVERY LIGHT BE SEEN"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "praise-builder-title",
					children: "把写好的话，安静地放进一封信。"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "您负责写下真实的心意；系统只负责排版、分页与打印，不改动一个字。" })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "praise-workbench",
			"data-testid": "praise-workbench",
			children: [editable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "praise-workbench__input",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "praise-form praise-compositor",
					onSubmit: save,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalDraftBanner, { ...localDraft }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "praise-compositor__intro",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: editingId ? "正在修改原稿" : "教师完整原稿" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "系统不会续写、润色或改词" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "praise-compositor__field",
							children: ["粘贴完整表扬信", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: rawText,
								maxLength: PRAISE_TEXT_MAX_LENGTH,
								onChange: (event) => {
									setRawText(event.target.value);
									setShowPreview(true);
									setMessage("");
								}
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "praise-compositor__meta",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "第一行作为称呼，空一行后写正文；原文会逐字保留。" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"还可输入 ",
								Math.max(0, PRAISE_TEXT_MAX_LENGTH - rawText.length),
								" 字"
							] })]
						}),
						rawText && !composed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "praise-compositor__validation",
							children: "请保留第一行称呼，并在下一段填写正文。"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: pending || !composed,
							children: pending ? "正在保存…" : editingId ? "保存修改" : "保存成稿"
						}),
						editingId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setEditingId(null);
								setRawText("");
								setShowPreview(false);
								setMessage("已取消修改。");
							},
							children: "取消修改"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "praise-progress",
							role: "status",
							"aria-live": "polite",
							children: message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: message }) : null
						})
					]
				})
			}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "praise-workbench__output",
				children: [editable && letters.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "praise-letter-history",
					"aria-label": "表扬信历史",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "已保存原稿" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: letters.map((letter) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-label": `查看${letter.studentName}的表扬信`,
						"aria-current": !isPreview && selectedLetter?.id === letter.id ? "true" : void 0,
						onClick: () => selectLetter(letter.id),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: letter.studentName }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: statusLabel(letter.status) })]
					}, letter.id)) })]
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "praise-letters",
					children: visibleLetter ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "praise-letter praise-letter--selected",
						"data-testid": `praise-letter-${visibleLetter.id}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PraiseLetterSheet, {
							studentName: visibleLetter.studentName,
							letter: visibleLetter.letter
						}), editable && !isPreview && selectedLetter ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: sourceLabel(selectedLetter.source) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "praise-letter__actions",
							children: [
								selectedLetter.source === "teacher" && (selectedLetter.status === "draft" || selectedLetter.status === "withdrawn") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => editLetter(selectedLetter),
									children: "修改原稿"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void copyLetter(selectedLetter.letter),
									children: "复制"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => printLetter(selectedLetter.id, setMessage),
									children: "打印"
								}),
								selectedLetter.status === "draft" || selectedLetter.status === "withdrawn" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: pending,
									onClick: () => void mutateLetter(selectedLetter, "publish"),
									children: "发布"
								}) : null,
								selectedLetter.status === "published" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: pending,
									onClick: () => void mutateLetter(selectedLetter, "withdraw"),
									children: "撤回"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: pending,
									onClick: () => void mutateLetter(selectedLetter, "archive"),
									children: "归档"
								})] }) : null
							]
						})] }) : null]
					}) : editable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "praise-preview-empty",
						"aria-label": "表扬信空白预览",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: "/images/praise-letter-master.png",
							alt: "表扬信固定背景",
							width: 1191,
							height: 1685
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "粘贴完整文字后，这里会立即呈现最终版式。" })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "weekly-empty-copy",
						children: "老师发布的表扬信会出现在这里。"
					})
				})]
			})]
		})]
	});
}
async function copyLetter(letter) {
	await navigator.clipboard?.writeText(praiseLetterToRawText(letter));
}
function printLetter(id, setMessage) {
	const card = Array.from(document.querySelectorAll("[data-testid^='praise-letter-']")).find((element) => element.dataset.testid === `praise-letter-${id}`);
	const masters = Array.from(card?.querySelectorAll(".praise-sheet__master") ?? []);
	if (!card || masters.length === 0 || masters.some((image) => !image.complete || image.naturalWidth === 0)) {
		setMessage("背景图尚未加载完成，请稍候再打印。");
		return;
	}
	const printRoot = document.createElement("div");
	printRoot.className = "praise-print-root";
	printRoot.setAttribute("aria-hidden", "true");
	const printCard = card.cloneNode(true);
	printCard.classList.add("praise-letter--printing");
	printRoot.append(printCard);
	document.body.append(printRoot);
	try {
		globalThis.print?.();
	} finally {
		printRoot.remove();
	}
}
function sourceLabel(source) {
	if (source === "teacher") return "教师原稿";
	if (source === "ai") return "历史 AI 辅助稿";
	return "历史模板稿";
}
function statusLabel(status) {
	if (status === "draft") return "草稿";
	if (status === "published") return "已发布";
	if (status === "withdrawn") return "已撤回";
	if (status === "archived") return "已归档";
	return "回收站";
}
function statusMessage(action) {
	if (action === "publish") return "表扬信已向家长发布。";
	if (action === "withdraw") return "表扬信已撤回，仅教师可见。";
	if (action === "archive") return "表扬信已归档。";
	return "表扬信已移入回收站。";
}
//#endregion
export { PraiseBuilder };
