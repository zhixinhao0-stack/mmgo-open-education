import { C as __toESM, t as require_jsx_runtime, y as require_react } from "../index.js";
import { n as useLocalDraft, t as LocalDraftBanner } from "./local-draft-DAdsnU5U.js";
import { PublishControls } from "./publish-controls-BX47889b.js";
//#region lib/content-defaults.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var SEE_CATEGORIES = [
	"学习成长",
	"活动剪影",
	"荣誉时刻",
	"创意作品",
	"班级日常"
];
//#endregion
//#region components/photo-story-grid.tsx
var import_jsx_runtime = require_jsx_runtime();
function PhotoStoryGrid({ stories, editable }) {
	const [filter, setFilter] = (0, import_react.useState)("全部");
	const ordered = (0, import_react.useMemo)(() => [...stories].sort((left, right) => (left.sortOrder ?? Number.MAX_SAFE_INTEGER) - (right.sortOrder ?? Number.MAX_SAFE_INTEGER)), [stories]);
	const visible = (0, import_react.useMemo)(() => filter === "全部" ? ordered : ordered.filter((story) => story.category === filter), [filter, ordered]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "story-section story-section--archive",
		"aria-labelledby": "story-grid-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "story-section__heading story-section__heading--archive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "eyebrow",
						children: "A LIVING CLASS ARCHIVE"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "story-grid-title",
						children: "闪光档案"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "story-count",
						children: [
							"已收录 ",
							ordered.length,
							" 个班级瞬间"
						]
					})
				] }), editable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "story-manage-link",
					href: "/photos.html",
					children: "管理照片"
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "story-filters",
				"aria-label": "故事分类",
				children: ["全部", ...SEE_CATEGORIES].map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": filter === category,
					onClick: () => setFilter(category),
					children: category
				}, category))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "story-masonry",
				children: visible.map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "photo-story photo-story--archive",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: story.imageUrl,
						alt: story.altText,
						loading: "lazy"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", { children: story.category })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "photo-story__copy",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: story.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: story.caption })]
					})]
				}, story.id))
			}),
			visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "story-empty",
				children: "这一类还在积攒新的闪光。"
			}) : null
		]
	});
}
function PhotoStoryManager({ stories }) {
	const [filter, setFilter] = (0, import_react.useState)("全部");
	const [ordered, setOrdered] = (0, import_react.useState)(() => [...stories].sort((left, right) => (left.sortOrder ?? Number.MAX_SAFE_INTEGER) - (right.sortOrder ?? Number.MAX_SAFE_INTEGER)));
	const [showCreator, setShowCreator] = (0, import_react.useState)(false);
	const [reorderingId, setReorderingId] = (0, import_react.useState)(null);
	const [reorderMessage, setReorderMessage] = (0, import_react.useState)("");
	const visible = (0, import_react.useMemo)(() => filter === "全部" ? ordered : ordered.filter((story) => story.category === filter), [filter, ordered]);
	async function move(index, offset) {
		const target = index + offset;
		if (target < 0 || target >= ordered.length || reorderingId !== null) return;
		const previous = ordered;
		const moving = previous[index];
		const next = [...previous];
		[next[index], next[target]] = [next[target], next[index]];
		setOrdered(next);
		setReorderingId(moving.id);
		setReorderMessage("");
		try {
			const materializesDefaults = next.some((story) => story.id.startsWith("default-"));
			const response = await fetch("/api/content", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: materializesDefaults ? "materialize-reorder" : "reorder",
					items: next.map((story, storyIndex) => story.id.startsWith("default-") ? {
						sourceId: story.sourceId ?? story.id,
						expectedVersion: null,
						title: story.title,
						summary: story.caption,
						draft: {
							caption: story.caption,
							category: story.category,
							altText: story.altText,
							imageUrl: story.imageUrl,
							sourceId: story.sourceId ?? story.id,
							sortOrder: storyIndex
						},
						sortOrder: storyIndex
					} : {
						id: story.id,
						expectedVersion: story.version,
						sortOrder: storyIndex
					})
				})
			});
			const result = await response.json();
			if (!response.ok || !result.items || result.items.length !== next.length) throw new Error("REORDER_FAILED");
			setOrdered(next.map((story, storyIndex) => ({
				...story,
				id: result.items[storyIndex].id,
				sourceId: result.items[storyIndex].sourceId ?? story.sourceId,
				status: result.items[storyIndex].status ?? story.status,
				sortOrder: storyIndex,
				version: result.items[storyIndex].version ?? story.version + 1
			})));
			setReorderMessage("新顺序已保存。");
		} catch {
			setOrdered(previous);
			setReorderMessage("排序保存失败，已恢复原顺序。");
		} finally {
			setReorderingId(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "story-section story-manager",
		"aria-labelledby": "photo-manager-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "story-section__heading",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "eyebrow",
					children: "CENTRALIZED PHOTO WORKSPACE"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "photo-manager-title",
					children: "集中管理"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "story-add",
					type: "button",
					onClick: () => setShowCreator((value) => !value),
					"aria-expanded": showCreator,
					children: "添加照片故事"
				})]
			}),
			showCreator ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryCreator, { onCreated: (story) => {
				setOrdered((current) => [story, ...current]);
				setShowCreator(false);
			} }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "story-filters",
				"aria-label": "故事分类",
				children: ["全部", ...SEE_CATEGORIES].map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": filter === category,
					onClick: () => setFilter(category),
					children: category
				}, category))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "story-grid story-manager-grid",
				children: visible.map((story) => {
					const sourceIndex = ordered.findIndex(({ id }) => id === story.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "photo-story photo-story--manager",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: story.imageUrl,
								alt: story.altText,
								loading: "lazy"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", { children: story.category })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "photo-story__copy",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "photo-story__number",
										children: String(sourceIndex + 1).padStart(2, "0")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: story.title }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: story.caption })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "photo-story__teacher",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryEditor, {
										story,
										sortOrder: sourceIndex,
										onSaved: (nextStory) => setOrdered((current) => current.map((candidate) => candidate.id === story.id ? nextStory : candidate))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "reorder-actions",
										"aria-label": `${story.title} 排序`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => move(sourceIndex, -1),
											disabled: sourceIndex === 0 || reorderingId !== null,
											children: "上移"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => move(sourceIndex, 1),
											disabled: sourceIndex === ordered.length - 1 || reorderingId !== null,
											children: "下移"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublishControls, {
										compact: true,
										item: {
											id: story.id,
											section: "see",
											type: "story",
											title: story.title,
											summary: story.caption,
											draft: {
												caption: story.caption,
												category: story.category,
												altText: story.altText,
												imageUrl: story.imageUrl,
												...story.sourceId || story.id.startsWith("default-") ? { sourceId: story.sourceId ?? story.id } : {},
												sortOrder: story.sortOrder ?? sourceIndex
											},
											status: story.status,
											version: story.version
										},
										onSaved: (item) => setOrdered((current) => current.map((candidate) => candidate.id === story.id ? {
											...candidate,
											id: item.id,
											status: item.status,
											version: item.version
										} : candidate))
									}, `${story.id}-${story.version}`)
								]
							})
						]
					}, story.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "reorder-message",
				role: "status",
				"aria-live": "polite",
				children: reorderMessage
			}),
			visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "story-empty",
				children: "这一栏正在积攒新的闪光，稍后再来看看。"
			}) : null
		]
	});
}
function StoryEditor({ story, sortOrder, onSaved }) {
	const [pending, setPending] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	const [fields, setFields] = (0, import_react.useState)({
		title: story.title,
		caption: story.caption,
		category: story.category,
		altText: story.altText
	});
	const localDraft = useLocalDraft({
		editable: true,
		entityId: `story-${story.id}`,
		value: fields,
		onRestore: setFields
	});
	async function submit(event) {
		event.preventDefault();
		if (pending) return;
		setPending(true);
		setMessage("");
		const form = new FormData(event.currentTarget);
		const title = fields.title.trim();
		const caption = fields.caption.trim();
		const category = fields.category;
		const altText = fields.altText.trim();
		const selected = form.get("file");
		let imageUrl = story.imageUrl;
		let mediaId;
		try {
			if (selected instanceof File && selected.size > 0) {
				let compressed;
				try {
					compressed = await compressImage(selected);
				} catch {
					setMessage("照片压缩没有完成，原文件与表单内容已保留，请重试。");
					return;
				}
				const media = await uploadMedia(compressed, altText);
				imageUrl = media.url;
				mediaId = media.id;
			}
			const isDefault = story.id.startsWith("default-");
			const draft = {
				caption,
				category,
				altText,
				imageUrl,
				...mediaId ? { mediaId } : {},
				...story.sourceId || isDefault ? { sourceId: story.sourceId ?? story.id } : {},
				sortOrder
			};
			const response = await fetch("/api/content", {
				method: isDefault ? "POST" : "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(isDefault ? {
					section: "see",
					type: "story",
					title,
					summary: caption,
					draft
				} : {
					id: story.id,
					expectedVersion: story.version,
					action: "update",
					title,
					summary: caption,
					draft
				})
			});
			const result = await response.json();
			if (response.status === 409) throw new Error("VERSION_CONFLICT");
			if (!response.ok || !result.item) throw new Error("SAVE_FAILED");
			onSaved({
				...story,
				id: result.item.id,
				title,
				caption,
				category,
				altText,
				imageUrl,
				status: result.item.status,
				version: result.item.version
			});
			localDraft.confirmSaved();
			setMessage("照片故事草稿已保存。");
		} catch (error) {
			if (mediaId) fetch(`/api/media?id=${encodeURIComponent(mediaId)}`, { method: "DELETE" });
			setMessage(error instanceof Error && error.message === "VERSION_CONFLICT" ? "内容已被另一位老师更新，请刷新后重试。" : "暂时无法保存，表单内容已保留，请稍后重试。");
		} finally {
			setPending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
		className: "story-editor",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "编辑照片故事" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalDraftBanner, { ...localDraft }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["标题", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "title",
					required: true,
					maxLength: 240,
					value: fields.title,
					onChange: (event) => setFields((value) => ({
						...value,
						title: event.target.value
					}))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["图片说明", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					name: "caption",
					required: true,
					rows: 3,
					maxLength: 1e3,
					value: fields.caption,
					onChange: (event) => setFields((value) => ({
						...value,
						caption: event.target.value
					}))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["分类", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					name: "category",
					required: true,
					value: fields.category,
					onChange: (event) => setFields((value) => ({
						...value,
						category: event.target.value
					})),
					children: SEE_CATEGORIES.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: category }, category))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["替代文字", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "altText",
					required: true,
					maxLength: 500,
					value: fields.altText,
					onChange: (event) => setFields((value) => ({
						...value,
						altText: event.target.value
					}))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["更换照片（可选）", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					name: "file",
					type: "file",
					accept: "image/jpeg,image/png,image/webp"
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					disabled: pending,
					children: pending ? "正在保存…" : "保存照片草稿"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "form-message form-message--ink",
					role: "status",
					"aria-live": "polite",
					children: message
				})
			]
		})]
	});
}
function StoryCreator({ onCreated }) {
	const formRef = (0, import_react.useRef)(null);
	const [pending, setPending] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	const [fields, setFields] = (0, import_react.useState)({
		title: "",
		caption: "",
		category: SEE_CATEGORIES[0],
		altText: ""
	});
	const localDraft = useLocalDraft({
		editable: true,
		entityId: "story-new",
		value: fields,
		onRestore: setFields
	});
	async function submit(event) {
		event.preventDefault();
		if (pending) return;
		setPending(true);
		setMessage("");
		const form = new FormData(event.currentTarget);
		const file = form.get("file");
		const title = String(form.get("title") ?? "").trim();
		const caption = String(form.get("caption") ?? "").trim();
		const category = String(form.get("category") ?? "");
		const altText = String(form.get("altText") ?? "").trim();
		if (!(file instanceof File) || file.size === 0) {
			setMessage("请选择一张照片。");
			setPending(false);
			return;
		}
		let compressed;
		try {
			compressed = await compressImage(file);
		} catch {
			setMessage("照片压缩没有完成，原文件与表单内容已保留，请重试。");
			setPending(false);
			return;
		}
		try {
			onCreated(await uploadPhotoStoryDraft({
				file: compressed,
				title,
				caption,
				category,
				altText
			}));
			localDraft.confirmSaved();
			setFields({
				title: "",
				caption: "",
				category: SEE_CATEGORIES[0],
				altText: ""
			});
			formRef.current?.reset();
		} catch {
			setMessage("暂时无法上传，表单内容已保留，请稍后重试。");
		} finally {
			setPending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "story-creator",
		ref: formRef,
		onSubmit: submit,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalDraftBanner, { ...localDraft }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["标题", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "title",
				required: true,
				maxLength: 240,
				value: fields.title,
				onChange: (event) => setFields((value) => ({
					...value,
					title: event.target.value
				}))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["图片说明", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				name: "caption",
				required: true,
				rows: 3,
				maxLength: 1e3,
				value: fields.caption,
				onChange: (event) => setFields((value) => ({
					...value,
					caption: event.target.value
				}))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["分类", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				name: "category",
				required: true,
				value: fields.category,
				onChange: (event) => setFields((value) => ({
					...value,
					category: event.target.value
				})),
				children: SEE_CATEGORIES.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: category }, category))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["替代文字", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "altText",
				required: true,
				maxLength: 500,
				value: fields.altText,
				onChange: (event) => setFields((value) => ({
					...value,
					altText: event.target.value
				}))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["照片（JPEG、PNG 或 WebP，最大 10MB）", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				name: "file",
				type: "file",
				required: true,
				accept: "image/jpeg,image/png,image/webp"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				disabled: pending,
				children: pending ? "正在处理…" : "上传为草稿"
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
async function compressImage(file) {
	const bitmap = await createImageBitmap(file);
	const scale = Math.min(1, 2e3 / Math.max(bitmap.width, bitmap.height));
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(bitmap.width * scale));
	canvas.height = Math.max(1, Math.round(bitmap.height * scale));
	const context = canvas.getContext("2d");
	if (!context) throw new Error("CANVAS_UNAVAILABLE");
	context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	bitmap.close();
	const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", .82));
	if (!blob) throw new Error("COMPRESSION_FAILED");
	const name = file.name.replace(/\.[^.]+$/u, "") || "class-photo";
	return new File([blob], `${name}.webp`, { type: "image/webp" });
}
async function uploadMedia(file, altText) {
	const mediaForm = new FormData();
	mediaForm.set("file", file);
	mediaForm.set("altText", altText);
	const upload = await fetch("/api/media", {
		method: "POST",
		body: mediaForm
	});
	const media = await upload.json();
	if (!upload.ok || !media.id || !media.url) throw new Error("UPLOAD_FAILED");
	return {
		id: media.id,
		url: media.url
	};
}
async function uploadPhotoStoryDraft(input) {
	const media = await uploadMedia(input.file, input.altText);
	try {
		const create = await fetch("/api/content", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				section: "see",
				type: "story",
				title: input.title,
				summary: input.caption,
				draft: {
					caption: input.caption,
					category: input.category,
					altText: input.altText,
					mediaId: media.id,
					imageUrl: media.url
				}
			})
		});
		const result = await create.json();
		if (!create.ok || !result.item) throw new Error("CREATE_FAILED");
		return {
			id: result.item.id,
			title: input.title,
			caption: input.caption,
			category: input.category,
			altText: input.altText,
			imageUrl: media.url,
			status: result.item.status,
			version: result.item.version
		};
	} catch (error) {
		try {
			await fetch(`/api/media?id=${encodeURIComponent(media.id)}`, { method: "DELETE" });
		} catch {}
		throw error;
	}
}
//#endregion
export { PhotoStoryGrid, PhotoStoryManager };
