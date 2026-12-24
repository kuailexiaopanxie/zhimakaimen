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
- **更新平台状态、版本或下载链接（含切换至 R2）**：编辑 [`src/data/platforms.ts`](src/data/platforms.ts) 与 [`src/data/downloads.ts`](src/data/downloads.ts)，支持 `'available' | 'testing' | 'coming-soon' | 'unavailable'`；下载地址为空时不会生成假链接。
- **添加更新日志**：在 [`src/data/changelog.ts`](src/data/changelog.ts) 的 `CHANGELOG` 数组顶部插入新版本记录。
- **重新部署网站**：推送代码至 GitHub `main` 分支即可自动触发 Cloudflare 构建上线（配置文件见 [`wrangler.jsonc`](wrangler.jsonc)）。
