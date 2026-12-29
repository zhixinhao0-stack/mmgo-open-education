import { C as __toESM, t as require_jsx_runtime, y as require_react } from "../index.js";
//#region components/offline-backup-panel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function OfflineBackupPanel() {
	const restoreInput = (0, import_react.useRef)(null);
	const [pending, setPending] = (0, import_react.useState)("");
	const [message, setMessage] = (0, import_react.useState)("");
	async function downloadBackup() {
		if (pending) return;
		setPending("backup");
		setMessage("");
		try {
			const response = await fetch("/api/offline/backup", { method: "POST" });
			if (!response.ok) throw new Error("BACKUP_FAILED");
			const blob = await response.blob();
			const filename = (response.headers.get("content-disposition") ?? "").match(/filename="([^"]+)"/u)?.[1] ?? "闪光班数据.flashbackup";
			const url = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = filename;
			link.click();
			URL.revokeObjectURL(url);
			setMessage("完整备份已下载，请妥善保存。");
		} catch {
			setMessage("备份失败，请稍后再试。");
		} finally {
			setPending("");
		}
	}
	async function restore() {
		const file = restoreInput.current?.files?.[0];
		if (!file || pending) return;
		if (!globalThis.confirm("恢复会用备份中的班级内容和照片替换当前数据。系统会先自动保留一份恢复前备份。确认继续吗？")) return;
		setPending("restore");
		setMessage("");
		try {
			if (!(await fetch("/api/offline/restore", {
				method: "POST",
				headers: { "content-type": "application/octet-stream" },
				body: file
			})).ok) throw new Error("RESTORE_FAILED");
			setMessage("恢复成功，正在重新载入班级数据。");
			globalThis.location.reload();
		} catch {
			setMessage("恢复未完成，当前数据保持不变。请检查备份文件。");
			setPending("");
		}
	}
	async function changePin(event) {
		event.preventDefault();
		if (pending) return;
		const form = new FormData(event.currentTarget);
		const currentPin = String(form.get("currentPin") ?? "");
		const newPin = String(form.get("newPin") ?? "");
		if (newPin !== String(form.get("repeatPin") ?? "")) {
			setMessage("两次输入的新密码不一致。");
			return;
		}
		setPending("pin");
		setMessage("");
		try {
			if (!(await fetch("/api/offline/pin", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					currentPin,
					newPin
				})
			})).ok) throw new Error("PIN_FAILED");
			event.currentTarget.reset();
			setMessage("教师密码已更新。");
		} catch {
			setMessage("密码未更新，请确认当前密码和 6 位新密码。");
		} finally {
			setPending("");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "teacher-console__module offline-management",
		"aria-labelledby": "offline-management-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "eyebrow",
					children: "LOCAL SAFEKEEPING"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "offline-management-title",
					children: "本机数据与备份"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "无需联网。备份包含班级内容与照片，不包含教师密码。" })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "offline-management__actions",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: downloadBackup,
					disabled: Boolean(pending),
					children: pending === "backup" ? "正在整理…" : "下载完整备份"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "offline-management__restore",
					children: ["选择备份恢复", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: restoreInput,
						type: "file",
						accept: ".flashbackup,application/octet-stream",
						onChange: () => void restore(),
						disabled: Boolean(pending)
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "offline-management__pin",
				onSubmit: changePin,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "修改教师密码" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["当前密码", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "currentPin",
						type: "password",
						inputMode: "numeric",
						pattern: "[0-9]{6}",
						required: true
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["新密码", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "newPin",
						type: "password",
						inputMode: "numeric",
						pattern: "[0-9]{6}",
						required: true
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["再输一次新密码", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						name: "repeatPin",
						type: "password",
						inputMode: "numeric",
						pattern: "[0-9]{6}",
						required: true
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: Boolean(pending),
						children: pending === "pin" ? "正在更新…" : "更新教师密码"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "teacher-console__message",
				role: "status",
				"aria-live": "polite",
				children: message
			})
		]
	});
}
//#endregion
//#region components/teacher-administration.tsx
function TeacherAdministration({ viewer, initialTeachers, initialTrash, initialAudit, accessSetting, offline = false }) {
	const [teachers, setTeachers] = (0, import_react.useState)(initialTeachers);
	const [trash, setTrash] = (0, import_react.useState)(initialTrash);
	const [audits] = (0, import_react.useState)(initialAudit);
	const [setting, setSetting] = (0, import_react.useState)(accessSetting);
	const [newCode, setNewCode] = (0, import_react.useState)("");
	const [revealedCode, setRevealedCode] = (0, import_react.useState)("");
	const [confirmation, setConfirmation] = (0, import_react.useState)(null);
	const [pending, setPending] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	const isAdmin = viewer.role === "admin";
	async function refreshTeachers() {
		const response = await fetch("/api/teachers");
		const body = await response.json();
		if (!response.ok || !body.teachers) throw new Error("LOAD_FAILED");
		setTeachers(body.teachers);
	}
	async function addTeacher(event) {
		event.preventDefault();
		if (pending) return;
		const form = new FormData(event.currentTarget);
		await perform(async () => {
			const response = await fetch("/api/teachers", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					email: form.get("email"),
					displayName: form.get("displayName"),
					role: form.get("role")
				})
			});
			const body = await response.json();
			if (!response.ok || !body.teacher) throw new Error("SAVE_FAILED");
			const savedTeacher = body.teacher;
			setTeachers((current) => [...current.filter((entry) => entry.email !== savedTeacher.email), savedTeacher].sort((left, right) => left.displayName.localeCompare(right.displayName, "zh-CN")));
			event.currentTarget.reset();
			setMessage("教师成员已保存。");
		});
	}
	async function updateTeacher(teacher, nextActive, nextRole = teacher.role) {
		await perform(async () => {
			const response = await fetch("/api/teachers", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					email: teacher.email,
					displayName: teacher.displayName,
					role: nextRole,
					active: nextActive,
					expectedVersion: teacher.version,
					confirmed: true
				})
			});
			if (response.status === 409) throw new Error("LAST_ADMIN");
			if (!response.ok) throw new Error("SAVE_FAILED");
			await refreshTeachers();
			setMessage(nextActive ? "教师成员已启用。" : "教师成员已停用。");
		});
	}
	async function rotateCode() {
		const code = newCode.trim();
		if (!setting || !code) return;
		await perform(async () => {
			const response = await fetch("/api/admin/access-code", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					code,
					expectedVersion: setting.version,
					confirmed: true
				})
			});
			const body = await response.json();
			if (!response.ok || !body.setting) throw new Error("SAVE_FAILED");
			setSetting(body.setting);
			setRevealedCode(code);
			setNewCode("");
			setMessage("家长访问码已轮换，旧登录已立即失效。");
		});
	}
	function generateCode() {
		const bytes = new Uint32Array(2);
		crypto.getRandomValues(bytes);
		setNewCode(`Light-${bytes[0].toString(36)}-${bytes[1].toString(36)}`);
		setRevealedCode("");
	}
	async function restore(item) {
		await perform(async () => {
			if (!(await fetch("/api/trash", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					entityType: item.entityType,
					id: item.id,
					expectedVersion: item.version,
					confirmed: true
				})
			})).ok) throw new Error("RESTORE_FAILED");
			setTrash((current) => current.filter((entry) => entry.id !== item.id));
			setMessage("内容已恢复为教师草稿。");
		});
	}
	async function purge(item) {
		await perform(async () => {
			const response = await fetch("/api/trash", {
				method: "DELETE",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					confirmed: true,
					all: false,
					items: [{
						entityType: item.entityType,
						id: item.id
					}]
				})
			});
			const result = (await response.json()).results?.[0]?.result;
			if (!response.ok || result !== "purged") throw new Error(result === "retry" ? "RETRY" : "PURGE_FAILED");
			setTrash((current) => current.filter((entry) => entry.id !== item.id));
			setMessage("过期项目已永久清理。");
		});
	}
	async function perform(operation) {
		if (pending) return;
		setPending(true);
		setMessage("");
		try {
			await operation();
		} catch (error) {
			const code = error instanceof Error ? error.message : "";
			setMessage(code === "LAST_ADMIN" ? "必须保留至少一位启用中的管理员。" : code === "RETRY" ? "云端照片暂时无法删除，项目已保留，可稍后重试。" : "操作未完成，可能已有其他老师更新，请刷新后重试。");
		} finally {
			setPending(false);
			setConfirmation(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "teacher-console",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "teacher-console__identity",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "eyebrow",
						children: "YOUR ROLE IN THE CLASS"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "我的教师身份" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: viewer.displayName }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: viewer.role === "admin" ? "管理员" : "协作教师" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: isAdmin ? "可建设班级内容，并管理教师成员、家长访问与恢复记录。" : "可建设班级内容；教师成员、访问码与审计由管理员维护。" })
				]
			}),
			isAdmin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				offline ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfflineBackupPanel, {}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "teacher-console__module",
					"aria-labelledby": "members-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "eyebrow",
							children: "TEAM & PERMISSIONS"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "members-title",
							children: "教师成员"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "teacher-console__form",
							onSubmit: addTeacher,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["教师邮箱", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "email",
									type: "email",
									required: true,
									maxLength: 254
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["显示名", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "displayName",
									required: true,
									maxLength: 80
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["角色", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									name: "role",
									defaultValue: "collaborator",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "collaborator",
										children: "协作教师"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "admin",
										children: "管理员"
									})]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: pending,
									children: "添加或邀请教师"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "teacher-member-list",
							children: teachers.map((teacher) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: teacher.displayName }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: teacher.email })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: teacher.role === "admin" ? "管理员" : "协作教师" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": `角色 ${teacher.displayName}`,
									value: teacher.role,
									disabled: pending || !teacher.active,
									onChange: (event) => setConfirmation({
										kind: "teacher",
										teacher,
										nextActive: teacher.active,
										nextRole: event.target.value
									}),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "collaborator",
										children: "协作教师"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "admin",
										children: "管理员"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: pending,
									onClick: () => teacher.active ? setConfirmation({
										kind: "teacher",
										teacher,
										nextActive: false
									}) : updateTeacher(teacher, true),
									children: teacher.active ? `停用 ${teacher.displayName}` : `启用 ${teacher.displayName}`
								})
							] }, teacher.email))
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "teacher-console__module",
					"aria-labelledby": "access-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "eyebrow",
								children: "FAMILY ACCESS"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "access-title",
								children: "家长访问码"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [setting?.configured ? "已设置" : "尚未设置", setting?.updatedAt ? ` · 最后更改 ${new Date(setting.updatedAt).toLocaleString("zh-CN")}` : ""] })
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "teacher-console__access",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["新家长访问码", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "password",
									autoComplete: "new-password",
									value: newCode,
									minLength: 10,
									maxLength: 128,
									onChange: (event) => {
										setNewCode(event.target.value);
										setRevealedCode("");
									}
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: generateCode,
									children: "生成高强度访问码"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "danger-action",
									type: "button",
									disabled: !newCode || pending,
									onClick: () => setConfirmation({ kind: "rotate" }),
									children: "轮换访问码"
								})
							]
						}),
						revealedCode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "teacher-console__one-time",
							role: "status",
							children: [
								"本次新码：",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: revealedCode }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "请现在安全分享；刷新后不再显示。" })
							]
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "teacher-console__module",
					"aria-labelledby": "trash-title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "eyebrow",
						children: "30-DAY RECOVERY"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "trash-title",
						children: "30天回收站"
					})] }), trash.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "teacher-trash-list",
						children: trash.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: item.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: new Date(item.deletedAt).toLocaleString("zh-CN") })] }), item.recoverable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setConfirmation({
								kind: "restore",
								item
							}),
							children: "恢复为草稿"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "danger-action",
							type: "button",
							onClick: () => setConfirmation({
								kind: "purge",
								item
							}),
							children: "永久清理此项"
						})] }, `${item.entityType}:${item.id}`))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "回收站是空的。" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "teacher-console__module",
					"aria-labelledby": "audit-title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "eyebrow",
						children: "ACCOUNTABILITY"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "audit-title",
						children: "最近操作记录"
					})] }), audits.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "teacher-audit-list",
						children: audits.map((audit) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("time", { children: new Date(audit.createdAt).toLocaleString("zh-CN") }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: audit.action }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: audit.actor }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
								audit.entityType,
								" · ",
								audit.entityId
							] })
						] }, audit.id))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "暂无操作记录。" })]
				})
			] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "teacher-console__message",
				role: "status",
				"aria-live": "polite",
				children: pending ? "正在安全保存…" : message
			}),
			confirmation ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "teacher-confirmation",
				role: "alertdialog",
				"aria-modal": "true",
				"aria-labelledby": "teacher-confirmation-title",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "teacher-confirmation-title",
						children: confirmationTitle(confirmation)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "此操作会影响其他人的访问或数据，请再次确认。" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						autoFocus: true,
						onClick: () => {
							if (confirmation.kind === "teacher") updateTeacher(confirmation.teacher, confirmation.nextActive, confirmation.nextRole);
							else if (confirmation.kind === "restore") restore(confirmation.item);
							else if (confirmation.kind === "purge") purge(confirmation.item);
							else rotateCode();
						},
						children: "确认执行"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setConfirmation(null),
						children: "取消"
					})] })
				]
			}) : null
		]
	});
}
function confirmationTitle(value) {
	if (value.kind === "teacher") {
		if (value.nextRole && value.nextRole !== value.teacher.role) return `确认将${value.teacher.displayName}设为${value.nextRole === "admin" ? "管理员" : "协作教师"}`;
		return `${value.nextActive ? "确认启用" : "确认停用"}${value.teacher.displayName}`;
	}
	if (value.kind === "restore") return `确认恢复${value.item.label}`;
	if (value.kind === "purge") return `确认永久清理${value.item.label}`;
	return "确认轮换家长访问码";
}
//#endregion
export { TeacherAdministration };
