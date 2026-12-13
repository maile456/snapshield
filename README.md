# 🛡️ SnapShield

**100% Local Privacy-First Screenshot Beautifier & Auto-Redaction Studio**  
**一键「隐私打码 + 颜值美化」开源截图工具（纯本地浏览器运行 · 零上传）**

[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](LICENSE)
[![100% Local](https://img.shields.io/badge/Privacy-100%25%20Local%20Zero%20Upload-10b981.svg)](#privacy--security)

---

## ✨ Why SnapShield? / 为什么做 SnapShield？

When sharing screenshots in docs, GitHub Issues, blogs, or group chats, you usually need two things:
1. **Hide sensitive info** (API keys, tokens, emails, phone numbers, internal IPs, order IDs, avatars) without manually painting over every single line.
2. **Make it look studio-grade** (clean gradient backgrounds, macOS window frames, rounded corners, soft shadows, callout arrows & step badges).

**SnapShield** combines both in a single lightweight, zero-backend web app — press `Ctrl+V` to paste any screenshot, click **Auto-Detect Sensitive Info**, tweak the frame, and copy/export a crisp Retina PNG in seconds.

写文档、提 Issue、发帖晒图时，再也不用在截图工具和马赛克工具之间反复横跳：
- 打开网页按 `Ctrl+V` 直接粘贴截图（或拖入图片）
- **本地 WebAssembly OCR + 正则引擎**自动识别图中的 **API Key / Token / 手机号 / 邮箱 / IP / 身份证与订单号 / 自定义敏感词**，一键打码
- 套上高级感渐变背景、macOS 窗口栏 / 毛玻璃边框、阴影与高亮标注，一键复制或导出 2x 高清 PNG

---

## 🚀 Key Features / 核心功能

- 🔒 **100% Local & Zero Upload**: Powered by client-side HTML5 Canvas + `tesseract.js` WebAssembly. Your screenshots **never leave your browser**.
- 🤖 **One-Click Smart Privacy Redaction**:
  - Auto-detects OpenAI/Anthropic keys (`sk-...`), GitHub tokens (`ghp_...`), AWS/Google keys, JWTs, Bearer/env secrets, emails, phone numbers, IPv4 addresses, ID/card/order numbers.
  - Supports **Custom Keywords** (e.g. your name, company, or domain) with instant re-matching.
  - 3 redaction styles: **Gaussian Blur**, **Pixel Mosaic**, and **Solid Bar** + adjustable intensity & padding.
  - Per-item toggle + **Manual Redact Box** for avatars, logos, or photos.
- 🎨 **CleanShot-Style Beautification Studio**:
  - 10 curated gradient & minimal presets + custom 2-color gradient picker + transparent background.
  - Frame styles: **macOS Dark**, **macOS Light**, **Glass Frame**, or **Frameless** with optional window title.
  - Aspect ratios: `Auto`, `16:9`, `4:3`, `1:1`, `3:4` (ideal for Xiaohongshu / social posts).
  - Adjustable padding, corner radius, drop shadow, and subtle highlight ring.
- ✏️ **Built-in Annotation Tools**: Highlight Arrows, Rectangles, Auto-numbered Step Badges (`1, 2, 3...`), Text Labels, with full Undo (`Ctrl+Z`) / Redo (`Ctrl+Y`).
- ⚡ **Instant Workflow**: Global `Ctrl+V` paste, built-in **Developer Demo Screenshot** for 1-click tryout, 1-click **Copy PNG to Clipboard**, and **Retina 2x PNG / 1x PNG / WebP** export.
- 🌐 **Bilingual UI**: Switch between 中文 and English in one click.

---

## 🛠️ Quick Start / 本地运行

```bash
# 1. Clone the repo
git clone https://github.com/maile456/snapshield.git
cd snapshield

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev
```

Build for production (static files in `dist/`):

```bash
npm run build
```

---

## 🔒 Privacy & Security / 隐私说明

SnapShield is a **100% static client-side application** with no backend API, no analytics, and no telemetry. All OCR recognition (`tesseract.js` WASM) and canvas rendering execute locally on your machine.

---

## 📦 Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4**
- **Tesseract.js** (client-side WASM OCR)
- **Lucide React** (icons)
- Pure **HTML5 Canvas 2D** WYSIWYG rendering engine

---

## 📄 License

[MIT](LICENSE)
