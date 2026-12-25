# 芝麻开门（zhimakaimen）官方网站

「芝麻开门」（`zhimakaimen`）极简官方品牌网站源码，正式域名：`https://zhimakai.men`。

采用 **方案 A 极简旗舰架构**（Astro 5 + TypeScript + 模块化原生 CSS），通过 GitHub 自动构建部署于 **Cloudflare（Workers Static Assets）**，所有平台状态、下载信息、更新日志与基础配置均集中在 `src/data/` 统一维护。

---

## 页面清单

| 路径 | 页面 | 说明 |
| :--- | :--- | :--- |
| `/` | 首页 Home | 无框四设备空间互联 Hero、三核心价值、四平台交互式下载舱与高频 FAQ |
| `/guide` | 使用指南 Guide | 三步快速上手、macOS / Windows / iOS / Android 分平台标签页指引与故障排查 |
| `/changelog` | 更新日志 Changelog | 时间倒序版本历史，支持按平台筛选（从页脚进入） |
| `/privacy` | 隐私政策 Privacy | 蓝牙与系统权限、本机加密存储、网络通信及待确认法务项明示 |
| `/404` | 404 页面 | 友好的错误页与快捷导航 |

旧路径 `/product`、`/download`、`/contact` 通过 [`public/_redirects`](public/_redirects) 自动 301 重定向至首页对应区块。

---

## 本地开发与构建

环境要求：Node.js `>= 20.19.0`（Cloudflare 构建环境通过 `.nvmrc` 自动使用 Node `22`）。

```bash
npm install
npm run dev      # 本地预览 http://localhost:4321
npm run check    # TypeScript 与 Astro 模板检查
npm run build    # 构建静态站点至 dist/
npm run preview  # 预览生产构建产物
```

---

## 日常内容维护指南

- **修改首页文案或启用联系邮箱**：编辑 [`src/data/site.ts`](src/data/site.ts)（将 `contactEmail` 设为真实邮箱后，页脚与隐私页自动展示）。
- **版本号、下载链接与更新日志自动同步**：官网在每次 Astro 构建时通过 [`src/data/releases.ts`](src/data/releases.ts) 自动从 `kuailexiaopanxie/Suo` 的 GitHub Releases 拉取最新版本号、真实安装包大小、下载直链与更新日志（含本地兜底快照防构建失败）。当 `Suo` 仓库发布新 Tag 后，其 GitHub Actions 会自动调用 Cloudflare Deploy Hook 触发官网重建上线，无需手工修改版本号。
- **修改平台发布状态（例如 iOS 正式上架）**：编辑 [`src/data/platforms.ts`](src/data/platforms.ts) 中的 `status` 与 `storeUrl`，状态切换仍由人工显式控制。
- **重新部署网站**：推送代码至 GitHub `main` 分支即可自动触发 Cloudflare 构建上线（配置文件见 [`wrangler.jsonc`](wrangler.jsonc)）。
