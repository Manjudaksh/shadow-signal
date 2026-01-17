# Deployment Guide

This application uses a **Custom Node.js Server** (`server.ts`) to handle both the Next.js frontend and the Socket.io (WebSocket) backend in a single process.

## ⚠️ Important Note About Vercel
**Vercel does NOT support this architecture.**
Vercel is designed for Serverless/Edge functions. It cannot host the long-running process required for the Socket.io server to maintain persistent connections with players.

## ✅ Recommended Host: Railway or Render
We recommend using **Railway** or **Render** as they allow you to deploy full Node.js applications with zero configuration.

### Option 1: Deploying on Railway (Recommended)
1.  Push your code to GitHub.
2.  Go to [Railway.app](https://railway.app/).
3.  Click **New Project** > **Deploy from GitHub repo**.
4.  Select your repository.
5.  Railway will automatically detect `package.json`.
6.  **Configuration**:
    -   Railway should automatically use `npm run build` and `npm start`.
    -   Since we updated the `start` script to run `server.ts`, it should work out of the box!
7.  **Domain**: Railway assigns a default domain (e.g., `shadow-signal.up.railway.app`).

### Option 2: Deploying on Render
1.  Push your code to GitHub.
2.  Go to [Render.com](https://render.com/).
3.  Click **New +** > **Web Service**.
4.  Connect your GitHub repository.
5.  **Settings**:
    -   **Environment**: Node
    -   **Build Command**: `npm install && npm run build`
    -   **Start Command**: `npm start`
6.  Click **Create Web Service**.

## Troubleshooting
-   **Environment Variables**: If you add API keys later, remember to add them in the Dashboard of your hosting provider.
-   **Build Time**: The first build might take a few minutes as Next.js compiles the pages.
