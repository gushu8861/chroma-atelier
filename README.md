# 色韵工坊 · Pigment & Token Lab

一个面向设计师与前端工程师的**东方传统色库、实时设计令牌（Design Token）生成器与 WCAG 2.1 对比度检测工坊**。采用纯静态架构构建，零后端依赖，可一键部署至 GitHub Pages、Cloudflare Pages 或 Vercel。

## 核心功能

- **传统色库与情绪专辑**：收录 36 种东方矿物与植物传统色样，编排为 6 组情绪色盘（青瓷烟雨、朱砂绛阙、松烟水墨、秋实琥珀、月白霜华、紫宸暮云），支持关键词搜索（色名、拼音、英文名、HEX、标签）、专辑筛选与整套一键套用。
- **实时色阶与令牌工坊**：支持主色（Primary）、辅色（Secondary）、点缀色（Accent）、画布底色（Surface）四个语义槽位的自由拾色与 HEX 输入，实时生成 `50–950` 十一阶色梯并展示 OKLCH 色值。
- **WCAG 2.1 对比度校验**：自动评估明暗画布与按钮组合的对比度，并提供自定义前景/背景测算器与 `AAA / AA / AA 大字 / 未通过` 评级。
- **实景 UI 与排版预览**：内置可独立切换明暗画布的卡片、指标条、按钮层级、表单输入与字体排印样例。
- **多格式一键导出**：支持复制或下载 **CSS Variables**（含 `[data-theme="dark"]`）、**Tailwind Config** 与 **W3C JSON Design Tokens**。
- **本地收藏与明暗主题**：支持一键收藏方案至浏览器 `localStorage`，全局浅色/深色模式平滑切换。

## 技术栈

- React 18 + TypeScript
- Vite 5（配置相对路径 `base: './'`，兼容 GitHub Pages 子路径部署）
- 原生 CSS 自定义属性（零运行时 CSS 框架开销）
- `lucide-react` 矢量图标

## 本地开发与构建

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器
npm run dev

# 3. 类型检查
npm run typecheck

# 4. 构建生产环境静态产物（输出至 dist/）
npm run build

# 5. 本地预览生产产物
npm run preview
```

## 部署指南

### 方式一：GitHub Pages（已内置 CI/CD）

仓库已包含 `.github/workflows/deploy.yml`：

1. 打开仓库 **Settings → Pages**。
2. 在 **Build and deployment → Source** 中选择 **GitHub Actions**。
3. 每次推送到 `main` 分支后，GitHub Actions 会自动执行类型检查、构建并发布至 GitHub Pages。

### 方式二：Cloudflare Pages / Vercel

- **Build command**: `npm run build`
- **Output directory**: `dist`
- **Node.js version**: `18` 或 `20`

## 自定义域名绑定

1. **DNS 配置**：
   - 绑定子域名（推荐，如 `color.example.com`）：在 DNS 服务商处添加一条 `CNAME` 记录，指向 `<your-github-username>.github.io`。
   - 绑定根域名（如 `example.com`）：添加 GitHub Pages 官方 `A` 记录，或使用 Cloudflare Proxy / ALIAS 记录。
2. **GitHub Pages**：
   - 在 **Settings → Pages → Custom domain** 中填入你的域名并勾选 **Enforce HTTPS**。
   - 如需在仓库中固定域名，可参考根目录 `CNAME.example` 复制为 `public/CNAME` 并填入纯域名（不含 `https://`）。
3. **更新 SEO 文件**：
   - 将 `public/robots.txt` 与 `public/sitemap.xml` 中的占位 URL 替换为你的正式域名。

## 项目结构

```text
chroma-atelier/
├── .github/workflows/deploy.yml   # GitHub Pages 自动构建部署
├── public/
│   ├── favicon.svg                # 品牌 SVG 图标
│   ├── manifest.webmanifest       # PWA 清单
│   ├── robots.txt                 # 搜索引擎抓取规则
│   └── sitemap.xml                # 站点地图
├── src/
│   ├── components/                # 功能模块组件
│   ├── data/pigments.ts           # 36 色传统色库与 6 组专辑
│   ├── utils/color.ts             # 色彩转换、WCAG 计算与色阶生成
│   ├── utils/exportTokens.ts      # CSS / Tailwind / JSON 导出器
│   ├── App.tsx                    # 应用主入口
│   ├── index.css                  # 明暗双主题编辑级样式
│   └── main.tsx                   # React 挂载入口
├── CNAME.example                  # 自定义域名示例
├── index.html                     # 语义化 HTML 与 SEO / OG Meta
├── LICENSE                        # MIT 许可证
├── tsconfig.json
└── vite.config.ts
```

## License

[MIT](./LICENSE)
