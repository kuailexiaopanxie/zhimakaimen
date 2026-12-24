# 芝麻开门（zhimakaimen）官方网站

「芝麻开门」（`zhimakaimen`）官方品牌网站源码，域名：`https://zhimakai.men`。

网站基于 **Astro + TypeScript + 模块化原生 CSS** 构建纯静态站点，通过 GitHub 自动构建部署于 **Cloudflare（Workers Static Assets）**，所有平台状态、下载信息、更新日志与基础配置均集中在 `src/data/` 维护，易于长期扩展。

---

## 页面清单

| 路径 | 页面 | 说明 |
| :--- | :--- | :--- |
| `/` | 首页 Home | 品牌主张、四设备空间互联交互舞台、核心价值、工作原理与四平台入口 |
| `/product` | 产品介绍 Product | 产品定位、用户价值、已确认原理、使用场景、支持平台与 FAQ |
| `/download` | 下载中心 Download | macOS / Windows / iOS / Android 统一状态、安装包、SHA-256 校验与渠道状态 |
| `/guide` | 使用指南 Guide | 入门指南、四平台分步配置、跨平台配对标定与故障排查 |
| `/changelog` | 更新日志 Changelog | 时间倒序版本历史，支持按平台筛选，空数据自动回退提示 |
| `/privacy` | 隐私政策 Privacy | 蓝牙与系统权限、本机加密存储、网络通信及待确认法务项明示 |
| `/contact` | 关于与联系我们 Contact | 品牌理念、反馈/Bug/支持/合作入口与可配置官方邮箱占位 |
| `/404` | 404 页面 | 友好的错误页与快捷导航 |

---

## 本地开发与构建

环境要求：Node.js `>= 20.19.0`（Cloudflare Pages 推荐通过 `.nvmrc` 指定 Node `22`）。

```bash
# 安装依赖
npm install

# 启动本地开发预览（默认 http://localhost:4321）
npm run dev

# 类型与模板检查
npm run check

# 构建静态站点（输出至 dist/）
npm run build

# 预览生产构建结果
npm run preview
```

---

## 日常内容维护指南

### 1. 修改首页文案或配置官方邮箱
编辑 [`src/data/site.ts`](src/data/site.ts)：
- `heroTitle` / `heroSubtitle` / `tagline`：修改首页主标题、副标题与品牌核心主张。
- `contactEmail`：确认官方邮箱后将其从 `undefined` 改为真实邮箱字符串（例如 `'hi@zhimakai.men'`），联系页面、隐私政策和页脚会自动同步显示。

### 2. 修改平台发布状态与下载链接
编辑 [`src/data/platforms.ts`](src/data/platforms.ts)：
- `status` 支持四种受控状态：
  - `'available'`：已正式发布（自动展示可点击下载或商店按钮）
  - `'testing'`：测试中（有测试链接时展示测试入口，无链接时自动回退至使用指南）
  - `'coming-soon'`：即将推出（自动禁用下载按钮，不生成假链接）
  - `'unavailable'`：暂不可用（自动禁用按钮）
- 更新 `version`、`downloadUrl`、`storeUrl`、`fileSize`、`sha256`、`requirements` 与 `releaseNotes` 后，首页、产品页与下载中心会自动保持一致。

### 3. 接入 Cloudflare R2 下载镜像
当未来启用 Cloudflare R2 存储桶（例如 `zhimakaimen-downloads`）并绑定自定义下载域名（例如 `https://download.zhimakai.men`）后：
1. 按如下目录结构上传真实安装包与校验文件：
   ```text
   releases/
   └── v1.0.8/
       ├── OpenSesame-macOS-arm64.dmg
       ├── OpenSesame-macOS-arm64.zip
       ├── OpenSesame-Windows-x64.zip
       ├── OpenSesame-Android.apk
       ├── SHA256SUMS.txt
       └── update-manifest.json
   ```
2. 在 `src/data/platforms.ts` 中将对应平台的 `downloadUrl` 切换为 `https://download.zhimakai.men/releases/vX.Y.Z/...`，并在 `src/data/site.ts` 中更新 `r2DownloadBaseUrl`。

### 4. 添加更新日志
在 [`src/data/changelog.ts`](src/data/changelog.ts) 的 `CHANGELOG` 数组**顶部**插入新版本对象（包含 `version`、`date`、`platforms`、`summary` 以及 `added` / `improved` / `fixed`）。

### 5. 新增支持平台
1. 在 `src/data/platforms.ts` 的 `PlatformId` 联合类型中添加新平台 ID，并在 `PLATFORMS` 数组中追加一条配置；
2. 在 `src/components/PlatformIcon.astro` 补充对应矢量图标；
3. 在 `src/pages/guide.astro` 补充对应平台使用指南章节。

### 6. 重新部署网站
仓库已绑定 Cloudflare 自动构建（配置文件见 [`wrangler.jsonc`](wrangler.jsonc)），将修改提交并推送至 GitHub 仓库 `main` 分支即可自动触发构建与上线：
```bash
git add .
git commit -m "chore: update release v1.0.9"
git push origin main
```

---

## 安全约定

- 严禁向仓库提交任何 API Token、Cloudflare 凭证、私钥或 `.env` 文件。
- 严禁将大型安装包（`.dmg` / `.exe` / `.zip` / `.apk`）直接提交至官网 Git 仓库或 Pages 静态资产目录。
