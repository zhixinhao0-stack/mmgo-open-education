# 「战队荣耀榜」小组打卡与 PK 榜（通用开源版）

> 适配《抄完即默》听写过关与日常小组量化评价的开源看板。采用 **MIT License** 开源，已内置纯示范名单（`雏鹰01~10` 等），**不含任何真实学生信息**。

## 两种使用方式

### 方式一：零部署 · 离线即用（推荐一线老师）
- **在线体验**：[点击打开「战队荣耀榜」→](https://zhixinhao0-stack.github.io/mmgo-open-education/06-开源班级小工具/class-team-pk/index.html)
- **断网使用**：下载本目录下的 `index.html`，双击用浏览器打开。页面会自动检测无云端接口，无缝切换为浏览器本地 `localStorage` 存储；在右上角「设置」（默认演示密码 `1234`，请及时修改）中即可替换为你自己班级的战队名称与学生名单。

### 方式二：Cloudflare Workers + D1 免费云同步（适合多设备协同）
1. 在 Cloudflare 控制台创建一个 D1 数据库，执行 [`schema.sql`](./schema.sql) 初始化数据表。
2. 复制 [`wrangler.example.jsonc`](./wrangler.example.jsonc) 为 `wrangler.jsonc`，填入你自己的 `database_id` 与域名。
3. 运行 `npx wrangler deploy`，即可拥有带自动滚动快照的云端同步班级荣耀榜。
