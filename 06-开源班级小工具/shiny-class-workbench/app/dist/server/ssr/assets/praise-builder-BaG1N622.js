import { C as __toESM, t as require_jsx_runtime, y as require_react } from "../index.js";
import { n as useLocalDraft, t as LocalDraftBanner } from "./local-draft-DAdsnU5U.js";
//#region components/praise-builder.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function PraiseBuilder({ editable, initialLetters, weeklyCandidates, studentOptions = [] }) {
	const [mode, setMode] = (0, import_react.useState)("single");
	const [drafts, setDrafts] = (0, import_react.useState)([emptyStudent()]);
	const [letters, setLetters] = (0, import_react.useState)(initialLetters);
	const [progress, setProgress] = (0, import_react.useState)({});
	const [pending, setPending] = (0, import_react.useState)(false);
	const [editing, setEditing] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const localDraft = useLocalDraft({
		editable,
		entityId: "praise-builder",
		value: {
			mode,
			drafts
		},
		onRestore: (value) => {
			setMode(value.mode);
			setDrafts(value.drafts);
		}
	});
	function setDraft(index, next) {
		setDrafts((current) => current.map((draft, offset) => offset === index ? next : draft));
	}
	function addEvidence(studentIndex) {
		const draft = drafts[studentIndex];
		if (!draft || draft.evidence.length >= 5) return;
		setDraft(studentIndex, {
			...draft,
			evidence: [...draft.evidence, {
				keyword: "",
				event: ""
			}]
		});
	}
	function removeEvidence(studentIndex, evidenceIndex) {
		const draft = drafts[studentIndex];
		if (!draft || draft.evidence.length <= 1) return;
		setDraft(studentIndex, {
			...draft,
			evidence: draft.evidence.filter((_, index) => index !== evidenceIndex)
		});
	}
	function carryWeeklyCandidates() {
		const contexts = weeklyCandidates.slice(0, 3);
		if (contexts.length === 0) return;
		setMode("batch");
		setDrafts(contexts.map((context) => emptyStudent(context)));
		setProgress({});
	}
	async function generate(event) {
		event.preventDefault();
		if (pending) return;
		const items = mode === "single" ? drafts.slice(0, 1) : drafts;
		setProgress(Object.fromEntries(items.map((draft, index) => [draft.key, `${draft.studentName || `第${index + 1}名学生`}：正在生成`])));
		setPending(true);
		try {
			const response = await fetch("/api/praise/generate", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ items: items.map(({ studentName, evidence }) => ({
					studentName,
					evidence
				})) })
			});
			const body = await response.json();
			if (!response.ok && response.status !== 207) throw new Error("GENERATE_FAILED");
			const successful = (body.results ?? []).filter((result) => result.ok === true);
			setLetters((current) => [...successful, ...current.filter((letter) => !successful.some((item) => item.id === letter.id))]);
			const failedDrafts = items.filter((_draft, index) => body.results?.[index]?.ok !== true);
			if (failedDrafts.length === 0) localDraft.confirmSaved();
			else setDrafts(failedDrafts);
			setProgress(Object.fromEntries(items.map((draft, index) => {
				const result = body.results?.[index];
				return [draft.key, result?.ok ? `${draft.studentName}：生成完成` : `${draft.studentName || `第${index + 1}名学生`}：生成失败，请检查输入后重试`];
			})));
		} catch {
			setProgress(Object.fromEntries(items.map((draft, index) => [draft.key, `${draft.studentName || `第${index + 1}名学生`}：暂未保存，请重试`])));
		} finally {
			setPending(false);
		}
	}
	async function saveEdit(letter) {
		if (await mutateLetter(letter, "edit", { letter: letter.letter })) setEditing((current) => {
			const next = new Set(current);
			next.delete(letter.id);
			return next;
		});
	}
	async function mutateLetter(letter, action, extra = {}) {
		if (pending || !letter.version) return false;
		setPending(true);
		try {
			const response = await fetch("/api/praise/generate", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					id: letter.id,
					action,
					expectedVersion: letter.version,
					...extra
				})
			});
			if (!response.ok) throw new Error("MUTATE_FAILED");
			const body = await response.json();
			setLetters((current) => current.map((item) => item.id === letter.id ? body.letter : item));
			setProgress({ [letter.id]: statusMessage(action) });
			return true;
		} catch {
			setProgress({ [letter.id]: "保存失败，可能已有更新，请刷新后重试。" });
			return false;
		} finally {
			setPending(false);
		}
	}
	async function regenerate(letter) {
		if (!letter.input || pending) return;
		setPending(true);
		setProgress({ [letter.id]: `${letter.studentName}：正在重新生成` });
		try {
			const response = await fetch("/api/praise/generate", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ items: [letter.input] })
			});
			const replacement = (await response.json()).results?.[0];
			if (!response.ok || !replacement?.ok) throw new Error("REGENERATE_FAILED");
			setLetters((current) => [replacement, ...current]);
			setProgress({ [letter.id]: `${letter.studentName}：已生成新草稿` });
		} catch {
			setProgress({ [letter.id]: "重新生成失败，原稿保持不变。" });
		} finally {
			setPending(false);
		}
	}
	function updateLetter(id, update) {
		setLetters((current) => current.map((item) => item.id === id ? {
			...item,
			letter: update(item.letter)
		} : item));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "praise-builder",
		className: "praise-builder",
		"aria-labelledby": "praise-builder-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "praise-builder__header",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "eyebrow",
						children: "LET EVERY LIGHT BE SEEN"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "praise-builder-title",
						children: "把具体的成长，写成一封信。"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "关键词确定方向，具体事件守住真实；每一封信都只写老师亲眼看见的光。" })
				]
			}),
			editable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "praise-form",
				onSubmit: generate,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalDraftBanner, { ...localDraft }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "praise-tabs",
						role: "tablist",
						"aria-label": "生成方式",
						children: ["single", "batch"].map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": mode === value,
							onClick: () => setMode(value),
							children: value === "single" ? "单人快速填写" : "多人批量生成"
						}, value))
					}),
					weeklyCandidates.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "praise-handoff",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"来自本周优胜组：",
							weeklyCandidates.join(" · "),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "（仅作候选背景，不会代写具体事件）" })
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: carryWeeklyCandidates,
							children: "带入本周3个优胜组"
						})]
					}) : null,
					(mode === "single" ? drafts.slice(0, 1) : drafts).map((draft, studentIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "praise-student",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", { children: [
								"第",
								studentIndex + 1,
								"名学生"
							] }),
							draft.context ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "praise-student__context",
								children: ["候选来源：", draft.context]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["学生姓名", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								list: "praise-student-options",
								value: draft.studentName,
								maxLength: 40,
								required: true,
								onChange: (event) => setDraft(studentIndex, {
									...draft,
									studentName: event.target.value
								})
							})] }),
							draft.evidence.map((evidence, evidenceIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "praise-evidence",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
										"关键词 ",
										evidenceIndex + 1,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: evidence.keyword,
											maxLength: 40,
											required: true,
											onChange: (event) => {
												const next = [...draft.evidence];
												next[evidenceIndex] = {
													...evidence,
													keyword: event.target.value
												};
												setDraft(studentIndex, {
													...draft,
													evidence: next
												});
											}
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
										"具体事件 ",
										evidenceIndex + 1,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											value: evidence.event,
											maxLength: 600,
											required: true,
											onChange: (event) => {
												const next = [...draft.evidence];
												next[evidenceIndex] = {
													...evidence,
													event: event.target.value
												};
												setDraft(studentIndex, {
													...draft,
													evidence: next
												});
											}
										})
									] }),
									draft.evidence.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => removeEvidence(studentIndex, evidenceIndex),
										children: [
											"移除第",
											evidenceIndex + 1,
											"组"
										]
									}) : null
								]
							}, evidenceIndex)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: draft.evidence.length >= 5,
								onClick: () => addEvidence(studentIndex),
								children: "增加一组关键词与事件"
							}),
							mode === "batch" && drafts.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": `移除第${studentIndex + 1}名学生`,
								onClick: () => setDrafts((current) => current.filter((_, index) => index !== studentIndex)),
								children: "移除这名学生"
							}) : null
						]
					}, draft.key)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
						id: "praise-student-options",
						children: studentOptions.map((student) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: student }, student))
					}),
					mode === "batch" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: drafts.length >= 30,
						onClick: () => setDrafts((current) => [...current, emptyStudent()]),
						children: "增加一名学生"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: pending,
						children: pending ? "正在生成…" : "生成表扬信"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "praise-progress",
						role: "status",
						"aria-live": "polite",
						children: Object.values(progress).map((message) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: message }, message))
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "praise-letters",
				children: letters.length ? letters.map((view) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "praise-letter",
					"data-testid": `praise-letter-${view.id}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "praise-letter__number",
							children: "闪光来信"
						}),
						editable && editing.has(view.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["表扬信标题", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: view.letter.title,
								maxLength: 100,
								onChange: (event) => updateLetter(view.id, (letter) => ({
									...letter,
									title: event.target.value
								}))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["称呼", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: view.letter.salutation,
								maxLength: 100,
								onChange: (event) => updateLetter(view.id, (letter) => ({
									...letter,
									salutation: event.target.value
								}))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["开头", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								value: view.letter.opening,
								maxLength: 1500,
								onChange: (event) => updateLetter(view.id, (letter) => ({
									...letter,
									opening: event.target.value
								}))
							})] })
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: view.letter.title }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: view.letter.salutation }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: view.letter.opening })
						] }),
						view.letter.paragraphs.map((paragraph, index) => editable && editing.has(view.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "praise-letter__paragraph-editor",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
									"关键词 ",
									index + 1,
									"（依据输入，不可修改）",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: paragraph.keyword,
										readOnly: true
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
									"表扬信正文 ",
									index + 1,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										value: paragraph.text,
										maxLength: 1500,
										onChange: (event) => updateLetter(view.id, (letter) => ({
											...letter,
											paragraphs: letter.paragraphs.map((item, offset) => offset === index ? {
												...item,
												text: event.target.value
											} : item)
										}))
									})
								] }),
								view.input?.evidence[index]?.event ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
									className: "praise-letter__evidence-anchor",
									children: ["原始事件不可删除：", view.input.evidence[index].event]
								}) : null
							]
						}, `${paragraph.keyword}-${index}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [paragraph.keyword, "："] }), paragraph.text] }, `${paragraph.keyword}-${index}`)),
						editable && editing.has(view.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["结尾", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: view.letter.closing,
							maxLength: 1500,
							onChange: (event) => updateLetter(view.id, (letter) => ({
								...letter,
								closing: event.target.value
							}))
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: view.letter.closing }),
						editable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: view.source === "ai" ? "AI 辅助生成" : "模板稳妥生成" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "praise-letter__actions",
							children: [
								editing.has(view.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: pending,
									onClick: () => saveEdit(view),
									children: "保存修改"
								}) : view.status === "draft" || view.status === "withdrawn" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setEditing((current) => new Set(current).add(view.id)),
									children: "编辑"
								}) : null,
								view.input ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: pending,
									onClick: () => regenerate(view),
									children: "重新生成"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => copyLetter(view.letter),
									children: "复制"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => printLetter(view.id),
									children: "打印"
								}),
								view.status === "draft" || view.status === "withdrawn" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: pending,
									onClick: () => mutateLetter(view, "publish"),
									children: "发布"
								}) : null,
								view.status === "published" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: pending,
									onClick: () => mutateLetter(view, "withdraw"),
									children: "撤回"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: pending,
									onClick: () => mutateLetter(view, "archive"),
									children: "归档"
								})] }) : null
							]
						})] }) : null
					]
				}, view.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "weekly-empty-copy",
					children: editable ? "第一封表扬信，等待一个真实的闪光时刻。" : "老师发布的表扬信会出现在这里。"
				})
			})
		]
	});
}
function emptyStudent(context) {
	return {
		key: crypto.randomUUID(),
		studentName: "",
		evidence: [{
			keyword: "",
			event: ""
		}],
		...context ? { context } : {}
	};
}
async function copyLetter(letter) {
	const text = [
		letter.title,
		letter.salutation,
		letter.opening,
		...letter.paragraphs.map((paragraph) => `${paragraph.keyword}：${paragraph.text}`),
		letter.closing
	].join("\n\n");
	await navigator.clipboard?.writeText(text);
}
function printLetter(id) {
	const card = document.querySelector(`[data-testid="praise-letter-${CSS.escape(id)}"]`);
	card?.classList.add("praise-letter--printing");
	globalThis.print();
	card?.classList.remove("praise-letter--printing");
}
function statusMessage(action) {
	if (action === "publish") return "表扬信已向家长发布。";
	if (action === "withdraw") return "表扬信已撤回，仅教师可见。";
	if (action === "archive") return "表扬信已归档。";
	if (action === "trash") return "表扬信已移入回收站。";
	return "修改已保存。";
}
//#endregion
export { PraiseBuilder };
