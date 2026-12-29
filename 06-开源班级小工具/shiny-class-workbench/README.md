# 「闪光班离线课堂」v1.4 最终版（开源通用版）

> **这才是「闪光班」的最终完整版。** 相比早期单文件草稿版，v1.4 包含完整的班级文化空间、批量照片墙管理、每周 1～6 组「闪光大转盘」与 48 条荣誉语音播报、流畅模式、全屏投影、表扬信底图模板、6 位教师密码与本地 SQLite / 备份恢复体系。采用 **MIT License** 开源，已全面脱敏，**不含任何真实学生照片、班级记录、教师密码或原学校名称**。

## 在线入口与下载

- **v1.4 介绍与下载页**：[打开页面 →](https://zhixinhao0-stack.github.io/mmgo-open-education/06-开源班级小工具/shiny-class-workbench/index.html)
- **在线试玩 v1.4 大转盘仪式彩排（含真实转盘与语音播报）**：[立即体验 →](https://zhixinhao0-stack.github.io/mmgo-open-education/06-开源班级小工具/shiny-class-workbench/ritual-demo.html)
- **Windows 免安装最终版（内置 x64/x86 Node 运行时，无需装环境，双击即用）**：[前往 Release v1.1.0 下载 →](https://github.com/zhixinhao0-stack/mmgo-open-education/releases/tag/v1.1.0)

## 核心功能亮点

1. **认识闪光班**：通用脱敏班徽（「携手共成长」）、公约手写稿与海报范例、文化时间轴。
2. **看见闪光班（批量照片墙）**：支持 Ctrl 多选 / 拖拽上传（JPG/PNG/WebP），自动压缩生成展示图，支持分类筛选、排序、标题修改与 30 天回收站恢复。
3. **建设闪光班（1～6 组大转盘 + 表扬信）**：每周可选 1～6 个优胜小组依次登场抽奖，内置倒数与 48 条荣誉播报音频；默认开启 **流畅模式**（512px 画布、最多 24fps），教室老电脑也能丝滑转动。
4. **本地安全与备份**：使用 Node 原生 `node:sqlite` 本地存储，首次启动自动随机生成 6 位教师密码（写入 `首次使用-教师密码.txt`），支持一键导出/导入备份包。

## 从本仓库源码直接运行（无需 `npm install`）

确保本机已安装 **Node.js 22.5 及以上版本**：

- **Windows**：双击 `启动闪光班-需Node.cmd` 启动，双击 `停止闪光班-需Node.cmd` 停止。
- **macOS / Linux**：运行 `bash start.sh` 启动，`bash stop.sh` 停止。
- **不想安装 Node.js？** 请直接前往 [Release v1.1.0](https://github.com/zhixinhao0-stack/mmgo-open-education/releases/tag/v1.1.0) 下载内置运行时的 Windows 免安装 ZIP 包，完整解压后双击 `闪光班.exe` 即可断网使用。

## 脱敏说明

- 已彻底移除原班真实照片、本地数据库 `data/`、历史备份与教师密码文件。
- 已清除前后端 JS 中的原校名与班号文案，并使用 AI 编辑重绘脱敏了班徽（`class-badge.png`）、表扬信底图（`praise-letter-master.png`）与分享横幅（`og.png`）。
- 仓库内不提交体积庞大的 `node.exe` 运行时二进制文件，运行时仅随 GitHub Release `v1.1.0` 发布。
