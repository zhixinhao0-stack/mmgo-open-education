---
name: siyuan-typeset
description: 思源笔记文章排版与一键导入。当用户发送一篇文章（粘贴文本 / Markdown / .sy 文件 / 文档路径），要求「排版」「导入思源」「加粗高亮」「段落呼吸感」时使用。按三原则（段落呼吸感 / 加粗标注 / 高亮标记）排版后，通过思源 HTTP API 导入到「收件箱」文件夹，用户打开思源即可验收。触发词：排版、思源排版、导入思源、加粗高亮、段落呼吸感、排版本文档、排版这篇文章。
metadata:
  version: "3.0.0"
  migrated_from: "WorkBuddy 思源排版 skill v2.0.0"
---

# 思源排版（文章排版 + 一键导入思源收件箱）

用户发送一篇文章，按三原则排版后，通过思源 HTTP API 一键导入思源笔记的**收件箱**文件夹。

本 skill 的目录即 `SKILL_DIR`。脚本位于 `${SKILL_DIR}/scripts/`，参考文档位于 `${SKILL_DIR}/references/`。

## 排版三原则（核心，必须全部落地）

详见 `${SKILL_DIR}/references/typeset_principles.md`。摘要：

### (a) 段落呼吸感
- 一个段落只表达一个完整意思，段间留空行
- 长段落（超过 4 行 / 约 150 字）必须拆分，拆分点选转折词、新论点、举例处
- 大章节之间用 `---` 分隔线（前后留空行）
- 引用块 `>` 用于导语 / 副标题 / 金句（每章节最多 1-2 处）

### (b) 加粗标注（只读粗字也能完全理解）
- **每个段落至少一处加粗**，承载该段核心结论
- 加粗完整语义单元（主谓宾完整句），不要加粗零散词或半句
- 标题、步骤名、关键数据、转折结论、定义公式优先加粗
- **检验标准：遮住所有非加粗文字，只读加粗部分，能还原全文主旨 = 合格**

### (c) 高亮标记（核心观点高亮呈现）
- 用 `==高亮==` 标记全文最核心的金句（反常识洞察、震撼数据、可引用金句、价值观宣言、方法论核心）
- 既是金句又需强调时用 `**==加粗+高亮==**` 双重标记（思源解析为 `TextMarkType: "strong mark"`）
- **不要滥用**：短文 3-5 处，中篇 5-8 处，长文 8-12 处

## 工作流

### 步骤 1：定位源文档
- 直接粘贴文本 → 用文本本身
- 提供思源文档名 → 在 `<你的思源工作空间>/data/` 下搜索 `.sy` 文件，匹配 `Properties.title`
- 提供路径 / Markdown → 直接读取

### 步骤 2：解析源文档
- 思源 `.sy`：`python "${SKILL_DIR}/scripts/parse_sy.py" <sy路径> <输出md路径>`
- Markdown / 纯文本：直接用

### 步骤 3：执行三原则排版
输出排版后的 Markdown：
- 标题层级 `#` / `##` / `###`，加粗 `**xxx**`，高亮 `==xxx==`，分隔线 `---`，引用块 `> xxx`，列表 `- xxx`

### 步骤 4：通过 API 导入思源收件箱
```
python "${SKILL_DIR}/scripts/typeset_to_siyuan.py" --md <排版后的md路径>
```
- 默认导入笔记本 `20240123131617-cehc4t1`（收件箱），文档路径 `/收件箱/<标题>`
- 脚本自动读取 `<你的思源工作空间>/conf/conf.json` 获取 API token 与地址，调用 `POST /api/filetree/createDocWithMd`
- 可选参数：`--notebook <ID>` 切换笔记本，`--title <标题>` 覆盖标题，`--path <路径>` 覆盖文档路径

### 步骤 5：验证 + 报告
脚本自动统计 TextMarkType 分布（strong / strong mark 数量）。向用户报告文档标题、文档 ID、所在路径（/收件箱/xxx）、加粗/高亮统计，提示打开思源在「收件箱」查看。

## 关键技术要点

- **思源 .sy 结构**：`.sy` 是 JSON，`Type:"NodeDocument"`，块类型有 NodeHeading / NodeParagraph / NodeList / NodeBlockquote / NodeThematicBreak。详见 `${SKILL_DIR}/references/sy_structure.md`
- **思源 HTTP API**：端口从 `conf.json` 的 `serverAddrs` 读取（会随机变，不要写死），Token 从 `conf.json` 的 `api.token` 读取，鉴权头 `Authorization: Token <token>`
- **Python 环境**：脚本只用标准库（`urllib.request` / `json`），任意 Python 3 即可运行。Windows 下若中文输出乱码，前置 `PYTHONIOENCODING=utf-8`

## 限制与注意

- **不覆盖原文档**：始终创建新文档，保留原文
- **默认导入收件箱**：所有排版文档默认放在思源 `/收件箱/` 下
- **思源必须运行**：API 调用前确认思源内核在跑（端口可达）
- **默认笔记本**：`20240123131617-cehc4t1`，用户指定其他则替换
