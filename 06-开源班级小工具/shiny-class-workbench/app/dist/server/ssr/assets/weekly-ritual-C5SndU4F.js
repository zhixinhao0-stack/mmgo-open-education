import { C as __toESM, t as require_jsx_runtime, y as require_react } from "../index.js";
import { n as useLocalDraft, t as LocalDraftBanner } from "./local-draft-DAdsnU5U.js";
//#region lib/weekly.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var CLASS_GROUPS = [
	"吃光组",
	"合光组",
	"月光组",
	"找光组",
	"金光组",
	"星光组",
	"寻光组",
	"目光组",
	"发光组",
	"阳光组",
	"领光组",
	"争光组"
];
var DEFAULT_PRIZES = [
	{
		key: "progress",
		label: "进步时刻",
		weight: 4
	},
	{
		key: "leap",
		label: "飞跃时刻",
		weight: 3
	},
	{
		key: "sharing",
		label: "分享时刻",
		weight: 2
	},
	{
		key: "honor",
		label: "荣耀时刻",
		weight: 1
	}
];
function totalPrizeWeight(prizes) {
	if (prizes.length === 0) throw new Error("prize weight list is empty");
	let total = 0;
	for (const prize of prizes) {
		if (!prize.key || !prize.label || !Number.isSafeInteger(prize.weight) || prize.weight <= 0) throw new Error("prize weight must be a positive safe integer");
		total += prize.weight;
		if (!Number.isSafeInteger(total)) throw new Error("total prize weight is unsafe");
	}
	return total;
}
function pickPrize(prizes, randomIndex) {
	const total = totalPrizeWeight(prizes);
	if (!Number.isSafeInteger(randomIndex) || randomIndex < 0 || randomIndex >= total) throw new RangeError("randomIndex is outside the weighted prize range");
	let boundary = 0;
	for (const prize of prizes) {
		boundary += prize.weight;
		if (randomIndex < boundary) return prize;
	}
	throw new Error("weighted prize selection failed");
}
function prizeWheelStopAngle(prizes, prizeKey) {
	const total = totalPrizeWeight(prizes);
	let sectorStart = 0;
	for (const prize of [...prizes].reverse()) {
		const sectorSize = prize.weight / total * 360;
		if (prize.key === prizeKey) return normalizeDegrees(360 - (sectorStart + sectorSize / 2));
		sectorStart += sectorSize;
	}
	throw new RangeError("prizeKey is not represented on the wheel");
}
function nextPrizeWheelRotation(prizes, currentRotation, prizeKey, fullTurns = 5) {
	if (!Number.isFinite(currentRotation) || !Number.isSafeInteger(fullTurns) || fullTurns < 1) throw new RangeError("wheel rotation must use finite positive turns");
	const clockwiseDelta = normalizeDegrees(prizeWheelStopAngle(prizes, prizeKey) - normalizeDegrees(currentRotation));
	return currentRotation + fullTurns * 360 + clockwiseDelta;
}
function normalizeDegrees(value) {
	return (value % 360 + 360) % 360;
}
function completeWinnerRanking(weeks) {
	const counts = new Map(CLASS_GROUPS.map((group) => [group, 0]));
	for (const week of weeks) for (const group of week.winners) if (counts.has(group)) counts.set(group, (counts.get(group) ?? 0) + 1);
	return CLASS_GROUPS.map((group, order) => ({
		group,
		wins: counts.get(group) ?? 0,
		order
	})).sort((left, right) => right.wins - left.wins || left.order - right.order).map(({ group, wins }) => ({
		group,
		wins
	}));
}
function hasValidWeeklyWinners(winners) {
	const known = new Set(CLASS_GROUPS);
	return winners.length >= 1 && winners.length <= 6 && new Set(winners).size === winners.length && winners.every((winner) => known.has(winner));
}
function formatChineseMonthDay(value, weekKey) {
	const chineseDate = typeof value === "string" ? value.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日$/u) : null;
	if (chineseDate) return `${Number(chineseDate[2])}月${Number(chineseDate[3])}日`;
	const parsed = value instanceof Date ? new Date(value.getTime()) : new Date(value ?? "");
	if (!Number.isNaN(parsed.getTime())) return monthDayInShanghai(parsed);
	const weekMatch = weekKey?.match(/^(\d{4})-W(\d{2})$/u);
	if (!weekMatch) return "日期待补";
	const year = Number(weekMatch[1]);
	const week = Number(weekMatch[2]);
	if (!Number.isInteger(year) || week < 1 || week > 53) return "日期待补";
	const januaryFourth = new Date(Date.UTC(year, 0, 4, 12));
	const isoDay = januaryFourth.getUTCDay() || 7;
	const sunday = new Date(januaryFourth);
	sunday.setUTCDate(januaryFourth.getUTCDate() - isoDay + 1 + (week - 1) * 7 + 6);
	return monthDayInShanghai(sunday);
}
function hasCompletePrizeResults(winners, results) {
	return hasValidWeeklyWinners(winners) && results.length === winners.length && new Set(results.map(({ group }) => group)).size === winners.length && winners.every((group) => results.some((result) => result.group === group && validPrize(result.prize) !== null));
}
function validPrize(value) {
	if (!isObject(value)) return null;
	return DEFAULT_PRIZES.find((prize) => prize.key === value.key && prize.label === value.label && prize.weight === value.weight) ?? null;
}
function numberPart(parts, type) {
	const value = Number(parts.find((part) => part.type === type)?.value);
	if (!Number.isInteger(value)) throw new Error("invalid class date part");
	return value;
}
function monthDayInShanghai(date) {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Shanghai",
		month: "numeric",
		day: "numeric"
	}).formatToParts(date);
	return `${numberPart(parts, "month")}月${numberPart(parts, "day")}日`;
}
function isObject(value) {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}
//#endregion
//#region components/weekly-ritual.tsx
var import_jsx_runtime = require_jsx_runtime();
var LIGHT_ORDINALS = [
	"第一束光",
	"第二束光",
	"第三束光",
 "第四束光", "第五束光", "第六束光"
];
function WeeklyRitual({ editable, initialWeek, initialCurrent, initialHistory, initialRanking }) {
	const normalizedInitial = normalizeRecord(initialCurrent);
	const [current, setCurrent] = (0, import_react.useState)(normalizedInitial);
	const [history, setHistory] = (0, import_react.useState)(initialHistory.map((record) => normalizeRecord(record)));
	const [winners, setWinners] = (0, import_react.useState)(normalizedInitial?.winners ?? []);
	const [phase, setPhase] = (0, import_react.useState)(() => phaseFor(normalizedInitial));
	const [stageIndex, setStageIndex] = (0, import_react.useState)(() => firstUnfinishedIndex(normalizedInitial));
	const [previewPrize, setPreviewPrize] = (0, import_react.useState)(null);
	const [motion, setMotion] = (0, import_react.useState)("idle");
	const [spinSequence, setSpinSequence] = (0, import_react.useState)(0);
	const [spinStartRotation, setSpinStartRotation] = (0, import_react.useState)(0);
	const [wheelRotation, setWheelRotation] = (0, import_react.useState)(0);
	const [pending, setPending] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)("");
	const [replaceConfirmation, setReplaceConfirmation] = (0, import_react.useState)(null);
	const spinTimer = (0, import_react.useRef)(null);
	const stageRef = (0, import_react.useRef)(null);
	const localDraft = useLocalDraft({
		editable,
		entityId: current?.id ?? `weekly-${initialWeek.weekKey}`,
		value: { winners },
		onRestore: (value) => setWinners(value.winners)
	});
	(0, import_react.useEffect)(() => () => {
		if (spinTimer.current) clearTimeout(spinTimer.current);
	}, []);
	const ranking = history.length > 0 ? completeWinnerRanking(history) : completeRankingSnapshot(initialRanking);
	const rankingMaximum = Math.max(1, ...ranking.map(({ wins }) => wins));
	const currentGroup = current?.winners[stageIndex] ?? "";
	const currentResult = current?.prizeResults.find((item) => item.group === currentGroup);
	function toggleWinner(group) {
		if (!editable || pending) return;
		setWinners((selected) => {
			if (selected.includes(group)) return selected.filter((winner) => winner !== group);
			return selected.length < 6 ? [...selected, group] : selected;
		});
		setMessage("");
	}
	async function saveAndStart(replaceVersion) {
		if (!editable || pending || (winners.length < 1 || winners.length > 6)) return;
		setPending("save");
		setMessage("");
		try {
			const response = await fetch("/api/weekly", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					weekKey: initialWeek.weekKey,
					weekLabel: initialWeek.weekLabel,
					winners,
					...replaceVersion === void 0 ? {} : { replaceVersion }
				})
			});
			const result = await response.json();
			if (response.status === 409 && result.conflict) {
				setReplaceConfirmation(result.conflict);
				setMessage("本周已有记录，请确认是否修正。");
				return;
			}
			if (!response.ok || !result.record) throw new Error("SAVE_FAILED");
			const record = normalizeRecord(result.record);
			setCurrent(record);
			mergeHistory(record);
			setStageIndex(firstUnfinishedIndex(record));
			setPreviewPrize(null);
			setMotion("idle");
			setPhase(hasCompletePrizeResults(record.winners, record.prizeResults) ? "summary" : "draw");
			setReplaceConfirmation(null);
			localDraft.confirmSaved();
			setMessage("本周优胜组已记录，闪光大转盘准备好了。");
			requestAnimationFrame(() => {
				stageRef.current?.scrollIntoView?.({
					behavior: "smooth",
					block: "start"
				});
			});
		} catch {
			setMessage("本周记录暂时没有保存成功，请稍后再试。");
		} finally {
			setPending(null);
		}
	}
	function startPreviewSpin() {
		if (!current || !currentGroup || pending || motion === "spinning") return;
		const nextPrize = pickPrize(DEFAULT_PRIZES, Math.floor(Math.random() * totalPrizeWeight(DEFAULT_PRIZES)));
		const nextRotation = nextPrizeWheelRotation(DEFAULT_PRIZES, wheelRotation, nextPrize.key);
		const reduced = typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
		setPreviewPrize(null);
		setSpinStartRotation(wheelRotation);
		setWheelRotation(nextRotation);
		setSpinSequence((value) => value + 1);
		setMessage(reduced ? "本组好运已经揭晓。" : "好运正在转动……");
		if (reduced) {
			setPreviewPrize(nextPrize);
			setMotion("reduced");
			return;
		}
		setMotion("spinning");
		spinTimer.current = setTimeout(() => {
			setPreviewPrize(nextPrize);
			setMotion("revealed");
			setMessage("本组好运已经揭晓。");
		}, 1650);
	}
	async function confirmCurrentPrize() {
		if (!current || !currentGroup || !previewPrize || pending || currentResult) return;
		setPending("confirm");
		setMessage("");
		try {
			const response = await fetch("/api/weekly", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "confirm-prize",
					id: current.id,
					group: currentGroup,
					prizeKey: previewPrize.key,
					expectedVersion: current.version
				})
			});
			const result = await response.json();
			if (!response.ok || !result.record) throw new Error("CONFIRM_FAILED");
			const record = normalizeRecord(result.record);
			setCurrent(record);
			mergeHistory(record);
			setPreviewPrize(null);
			setMotion("idle");
			if (hasCompletePrizeResults(record.winners, record.prizeResults)) {
				setPhase("summary");
				setMessage("本周的光已经全部点亮，本周结果已写入档案。");
			} else {
				setStageIndex(firstUnfinishedIndex(record));
				setMessage("结果已确认，下一束光准备登场。");
			}
		} catch {
			setMessage("结果没有确认成功，请刷新后再试。");
		} finally {
			setPending(null);
		}
	}
	async function mutateStatus(action) {
		if (!current || pending) return;
		setPending(action);
		setMessage("");
		try {
			const response = await fetch("/api/weekly", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action,
					id: current.id,
					expectedVersion: current.version
				})
			});
			const result = await response.json();
			if (!response.ok || !result.record) throw new Error("STATUS_FAILED");
			const record = normalizeRecord(result.record);
			mergeHistory(record);
			if (action === "archive") {
				setCurrent(null);
				setWinners([]);
				setPhase("select");
			} else {
				setCurrent(record);
				setPhase("summary");
			}
			setMessage(statusSuccess(action));
		} catch {
			setMessage("状态没有保存成功，请刷新后再试。");
		} finally {
			setPending(null);
		}
	}
	function editCurrentWeek() {
		if (!current || current.status !== "draft" || pending) return;
		setWinners(current.winners);
		setPreviewPrize(null);
		setMotion("idle");
		setPhase("select");
		setMessage("重新选择1～6个小组后，确认修正本周记录。");
	}
	function mergeHistory(record) {
		setHistory((items) => [record, ...items.filter((item) => item.id !== record.id)]);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "weekly-ritual",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: `weekly-current weekly-current--${phase}`,
				"aria-labelledby": "weekly-operation-title",
				"data-phase": phase,
				"data-testid": "weekly-operation",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "weekly-operation-bar",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "eyebrow",
							children: "CLASSROOM RITUAL"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "weekly-operation-title",
							children: "本周闪光"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "weekly-date",
							"aria-label": "系统自动生成的本周信息",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: formatChineseMonthDay(initialWeek.dateLabel) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: initialWeek.weekLabel })]
						})]
					}),
					phase === "select" && editable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "weekly-selection",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalDraftBanner, { ...localDraft }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "weekly-selection__meta",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "eyebrow",
									children: "CHOOSE UP TO SIX GROUPS"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "选出本周的优胜组（1～6组）" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: `已选择 ${winners.length} / 6` })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "group-picker",
								"aria-label": "十二个闪光小组",
								children: CLASS_GROUPS.map((group) => {
									const selected = winners.includes(group);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"aria-label": `${selected ? "移除" : "选择"}${group}`,
										"aria-pressed": selected,
										disabled: pending !== null,
										onClick: () => toggleWinner(group),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: selected ? String(winners.indexOf(group) + 1).padStart(2, "0") : "✦"
										}), group]
									}, group);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "selected-groups",
								"aria-label": "本周已选优胜组",
								children: Array.from({length: Math.max(1,winners.length)}, (_, i) => i).map((slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: String(slot + 1).padStart(2, "0") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: winners[slot] ?? "等待选择" })] }, slot))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "weekly-primary",
								type: "button",
								disabled: pending !== null || (winners.length < 1 || winners.length > 6),
								onClick: () => saveAndStart(),
								children: pending === "save" ? "正在准备本周仪式……" : "确认所选小组，开启闪光大转盘"
							})
						]
					}) : null,
					replaceConfirmation ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "weekly-confirmation",
						role: "alertdialog",
						"aria-modal": "true",
						"aria-labelledby": "weekly-confirmation-title",
						"aria-describedby": "weekly-confirmation-description",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "eyebrow",
								children: "REVISE THIS WEEK"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								id: "weekly-confirmation-title",
								children: "确认修正本周记录"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								id: "weekly-confirmation-description",
								children: [replaceConfirmation.weekLabel, "已经有记录。确认后将使用新选择的小组，并清空此前尚未完成的抽奖结果。"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								autoFocus: true,
								disabled: pending !== null,
								onClick: () => saveAndStart(replaceConfirmation.version),
								children: "确认修正并开始"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: pending !== null,
								onClick: () => {
									setReplaceConfirmation(null);
									setMessage("已保留原来的本周记录。");
								},
								children: "保留原记录"
							})] })
						]
					}) : null,
					phase === "draw" && current ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "weekly-stage",
						ref: stageRef,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
								className: "weekly-stage__header",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "eyebrow",
									children: "THE SHINING WHEEL"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: [
									LIGHT_ORDINALS[stageIndex],
									" · ",
									currentGroup
								] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: `第 ${stageIndex + 1} / ${current.winners.length} 组` })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
								className: "ritual-progress",
								"aria-label": "本周小组抽奖进度",
								children: current.winners.map((group, index) => {
									const result = current.prizeResults.find((item) => item.group === group);
									const state = result ? "done" : index === stageIndex ? "current" : "waiting";
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										"data-state": state,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: String(index + 1).padStart(2, "0") }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: group }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: result?.prize.label ?? (state === "current" ? "正在抽取" : "等待登场") })
										]
									}, group);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "weekly-stage__layout",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `ritual-wheel ritual-wheel--${motion}`,
									"data-motion": motion,
									"data-result": previewPrize?.key ?? "",
									"data-testid": "prize-wheel",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "ritual-wheel__frame",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													className: "ritual-wheel__pointer",
													"data-testid": "prize-wheel-pointer",
													src: "/images/weekly-wheel-pointer-v2.png",
													alt: "",
													"aria-hidden": "true",
													draggable: "false"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													className: "ritual-wheel__disc",
													"data-testid": "prize-wheel-disc",
													src: "/images/weekly-wheel-disc-v2.png",
													style: {
														"--wheel-start-angle": `${spinStartRotation}deg`,
														"--wheel-stop-angle": `${wheelRotation}deg`
													},
													alt: "闪光大转盘：进步时刻、飞跃时刻、分享时刻、荣耀时刻",
													draggable: "false"
												}, spinSequence),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "ritual-wheel__center",
													"data-testid": "prize-wheel-center",
													"aria-hidden": "true",
													children: "好运"
												})
											]
										}),
										previewPrize ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "ritual-reveal",
											"aria-live": "polite",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [currentGroup, "的本周好运"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: previewPrize.label })]
										}) : null,
										!previewPrize ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "weekly-primary ritual-wheel__start",
											"aria-label": motion === "spinning" ? "好运转动中" : `为${currentGroup}开启好运`,
											"aria-busy": motion === "spinning",
											disabled: motion === "spinning" || pending !== null,
											onClick: startPreviewSpin,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												className: "ritual-wheel__button-art",
												src: "/images/weekly-wheel-button-v2.png",
												alt: "",
												"aria-hidden": "true",
												draggable: "false"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "sr-only",
												children: motion === "spinning" ? "好运转动中……" : `为${currentGroup}开启好运`
											})]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "ritual-wheel__actions",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: pending !== null,
												onClick: startPreviewSpin,
												children: "重新抽取"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "weekly-primary",
												disabled: pending !== null,
												onClick: confirmCurrentPrize,
												children: pending === "confirm" ? "正在确认……" : stageIndex === current.winners.length - 1 ? "确认结果，完成本周仪式" : "确认结果，下一组"
											})]
										})
									]
								})
							}),
							editable && current.status === "draft" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "weekly-text-action",
								type: "button",
								onClick: editCurrentWeek,
								children: "重新选择本周优胜组"
							}) : null
						]
					}) : null,
					phase === "summary" && current ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "weekly-summary",
						ref: stageRef,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "eyebrow",
									children: "EVERY LIGHT, EVERY MOMENT"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "本周的光，已经全部点亮。" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [current.weekLabel, "的所有好运，已经写进共同的成长记录。"] })
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "weekly-summary__grid",
								children: current.winners.map((group, index) => {
									const result = current.prizeResults.find((item) => item.group === group);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
										"data-testid": "weekly-summary-card",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: LIGHT_ORDINALS[index] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: group }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: result?.prize.label ?? "等待揭晓" })
										]
									}, group);
								})
							}),
							editable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "weekly-actions",
								children: [current.status === "draft" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: pending !== null,
									onClick: editCurrentWeek,
									children: "修正本周记录"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: pending !== null || !hasCompletePrizeResults(current.winners, current.prizeResults),
									onClick: () => mutateStatus("publish"),
									children: "发布本周闪光"
								})] }) : null, current.status === "published" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: pending !== null,
									onClick: () => mutateStatus("withdraw"),
									children: "撤回发布"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: pending !== null,
									onClick: () => mutateStatus("archive"),
									children: "归档本周"
								})] }) : null]
							}) : null
						]
					}) : null,
					!current && !editable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "weekly-empty",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "✦"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "本周闪光正在准备中。" })]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "weekly-message",
						role: "status",
						"aria-live": "polite",
						children: message
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "weekly-ranking",
				"aria-labelledby": "ranking-title",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "eyebrow",
						children: "LIGHT, OVER TIME"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "ranking-title",
						children: "累计闪光榜"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "每一次被看见，都成为继续向前的力量。" })
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: ranking.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					"data-testid": "weekly-rank-row",
					"data-zero": item.wins === 0 ? "true" : "false",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: String(index + 1).padStart(2, "0") }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: item.group }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
							"累计 ",
							item.wins,
							" 次"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "weekly-ranking__bar",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { width: `${Math.max(4, item.wins / rankingMaximum * 100)}%` } })
						})
					]
				}, item.group)) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "weekly-archive",
				"aria-labelledby": "archive-title",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "eyebrow",
					children: "WEEKLY ARCHIVE"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "archive-title",
					children: "每周闪光档案"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [history.length, " 份记录"] })] }), history.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: history.map((record) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("time", {
						className: "weekly-archive__date",
						dateTime: record.createdAt ?? record.weekKey,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: formatChineseMonthDay(record.createdAt, record.weekKey) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: record.weekLabel })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: record.winners.join(" · ") }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: record.prizeResults.length ? record.prizeResults.map((result) => `${result.group} · ${result.prize.label}`).join(" / ") : "等待各组依次抽取" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: statusLabel(record.status) })
				] }, record.id)) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "weekly-empty-copy",
					children: "第一份周档案，正在等待被写下。"
				})]
			})
		]
	});
}
function normalizeRecord(record) {
	if (!record) return null;
	return {
		...record,
		prizeResults: Array.isArray(record.prizeResults) ? record.prizeResults : record.prize ? record.winners.map((group) => ({
			group,
			prize: record.prize
		})) : []
	};
}
function phaseFor(record) {
	if (!record) return "select";
	return hasCompletePrizeResults(record.winners, record.prizeResults) ? "summary" : "draw";
}
function firstUnfinishedIndex(record) {
	if (!record) return 0;
	const index = record.winners.findIndex((group) => !record.prizeResults.some((result) => result.group === group));
	return index === -1 ? 0 : index;
}
function completeRankingSnapshot(snapshot) {
	const wins = new Map(snapshot.map((item) => [item.group, item.wins]));
	return CLASS_GROUPS.map((group, order) => ({
		group,
		wins: wins.get(group) ?? 0,
		order
	})).sort((left, right) => right.wins - left.wins || left.order - right.order).map(({ group, wins: groupWins }) => ({
		group,
		wins: groupWins
	}));
}
function statusLabel(status) {
	return status === "published" ? "已发布" : status === "archived" ? "已归档" : "课堂记录";
}
function statusSuccess(action) {
	return action === "publish" ? "本周闪光已经发布。" : action === "withdraw" ? "本周闪光已经撤回，可以继续修正。" : "本周记录已经归档。";
}
//#endregion
export { WeeklyRitual };
