# 📣 Shouter

Shouter is a modern, high-performance micro-blogging platform designed for technical insights and quick "shouts." It combines the simplicity of markdown-based content with the richness of modern social media embeds and a premium, responsive glassmorphism UI.

## ✨ Features

- **📄 Markdown-First Content**: Write your shouts in Markdown. It supports advanced formatting, including code blocks with syntax highlighting.
- **🌍 Bilingual by Design**: Full support for English (US) and Polish. Content and dates localize automatically based on the user's selection.
- **🎨 Premium UI/UX**: Dynamic Dark and Light modes featuring a sleek glassmorphism aesthetic, smooth transitions, and micro-animations.
- **🔗 Rich Social Embeds**: First-class support for:
  - **Twitter (X)** tweets
  - **Instagram** posts
  - **TikTok** videos
  - **YouTube** embeds
- **💬 Interactive Discussions**: Integrated with **Disqus** for community engagement, with theme-aware comment sections.
- **⌨️ Syntax Highlighting**: Beautifully highlighted code snippets for developers (uses Prism).
- **📱 Mobile Responsive**: A seamless experience across all devices.
- **🔍 SEO Optimized**: Dynamic meta tags, semantic HTML, and pre-configured `robots.txt` and sitemap targets for better search engine visibility.

## 🚀 Getting Started

### Prerequisites
- Node.js (Latest LTS recommended)
- npm or yarn

### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## 📂 Project Structure

- `src/posts/`: Where the content lives. Add `.md` for English and `.pl.md` for Polish versions.
- `src/lib/`: Core utilities for post fetching and parsing.
- `src/components/`: Modular React components (Feed, PostItem, PostView, ErrorBoundary).
- `src/AppContext.tsx`: Global state management for theme and language.

## 🛠️ Tech Stack

- **Framework**: React 18 (Vite + TypeScript)
- **Styling**: Modern Vanilla CSS
- **Markdown**: `react-markdown` + `rehype-raw`
- **Icons**: `lucide-react`
- **Date Handling**: `date-fns`
- **Syntax Highlighting**: `react-syntax-highlighter`
- **Comments**: `disqus-react`

---
*Fully Vibe Coded with help of [Antigravity](https://antigravity.google/)*

*Built with ❤️ for the tech community.*

---
