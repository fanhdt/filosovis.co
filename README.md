# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## AI Campaign Builder

The campaign builder uses the local API server for Gemini and optional public social-account research through Insight Social.

1. Use Node.js 20.6 or newer.
2. Copy `.env.example` to `.env` and add your Gemini API key and Insight Social API key. Keep `.env` private; never commit or share these keys.
3. Install dependencies with `npm install`.
4. Start the website with `npm run dev` and the API in a second terminal with `npm run dev:api`.

The app shows an Insight Social credit estimate and asks for confirmation before making paid requests. Automatic research is available for TikTok, YouTube, LinkedIn Company Pages, and X/Twitter. Instagram, Facebook, and Threads are not currently fetched automatically; their entered handles are only passed as user-provided context. Up to 10 recent posts per account are sent to Gemini, and comment text is not collected. If Gemini fails after social data is retrieved, the app keeps the fetched data in memory for 10 minutes so a strategy retry does not fetch the social data again. Gemini `503` responses trigger one retry with an alternate model (`gemini-4-neon` or `gemini-helium`); other API errors are not retried automatically.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
