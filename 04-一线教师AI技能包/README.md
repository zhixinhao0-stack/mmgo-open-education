# 一线教师 AI 技能包（Skills & Prompts）

> 全部采用 **MIT License** 开源，既可以导入支持 `SKILL.md` 的 AI Agent（Antigravity / Codex / Claude / WorkBuddy），也可以直接把 Markdown 正文复制粘贴进豆包、Kimi、DeepSeek 等对话框使用。

## 技能清单

| 目录 | 名称 | 核心用途 |
| :--- | :--- | :--- |
| [`primary-chinese-batch-planning/`](./primary-chinese-batch-planning/SKILL.md) | 小学语文批量备课 Skill | 依据教材与原教案：文本细读 → 四步教学主线重构 → 多方案 AI 赋能 → 原位升级为可直接上课的教学设计 |
| [`classroom-discourse-analyzer/`](./classroom-discourse-analyzer/SKILL.md) | 语文课堂反馈话语策略诊断与改进助手 (v1.0.1) | 对照 4 类教学目的 × 17 种反馈动作编码表，辅助诊断真实课堂逐字稿中的教师反馈话语 |
| [`reflective-practice-prompts/`](./reflective-practice-prompts/SKILL.md) | 教师教学反思提示词生成器 | 课后复盘神器：从事件描述 → 归因分析 → 多视角审视假设 → 提炼可落地改进动作 |
| [`paragraph-bullet-notes/`](./paragraph-bullet-notes/SKILL.md) | 段落型子弹笔记整理 Skill | 把教研录音稿、培训稿、零散思考整理成高密度、保留原意的层级化子弹笔记 |
| [`siyuan-typeset/`](./siyuan-typeset/SKILL.md) | 思源笔记三原则排版 Skill | 按“段落呼吸感 / 加粗标注 / 高亮标记”排版并一键导入思源收件箱 |
| [`knowledge-base-prompts/`](./knowledge-base-prompts/) | AI 知识库维护提示词套件（00~06） | 涵盖知识库总规则、收件箱分拣、主题笔记整理、轻量双链、智库调用与隐性主题发现 |

## 三步快速使用

1. **零代码用法（所有老师适用）**：点开对应目录下的 `SKILL.md`，复制全文发给豆包 / Kimi / DeepSeek，再粘贴你的教案、逐字稿或笔记即可。
2. **Agent 技能包用法**：将对应子文件夹完整放入本地 Agent 的 `skills/` 目录（例如 `.agents/skills/` 或 `.claude/skills/`），重启后即可自动触发。
3. **欢迎共建**：如果你在自己的学科（数学、英语、科学等）改编出了更好用的版本，欢迎通过 Issue 或 Pull Request 分享回来！
