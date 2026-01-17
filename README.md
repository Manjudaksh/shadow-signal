# Shadow Signal 🕵️‍♂️

A realtime multiplayer social deduction game built with Next.js, Node.js (Socket.io), and Tailwind CSS.

## 🚀 Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```
   This starts the custom server on `http://localhost:3000`.

## 🎮 Game Modes

### Infiltrator Mode
- **Citizens**: Receive a secret word.
- **Infiltrator**: Receives NO word.
- **Goal**: Citizens must find the Infiltrator. Infiltrator must blend in.

### Spy Mode
- **Agents**: Receive a secret word (e.g., "Beach").
- **Spy**: Receives a similar word (e.g., "Island").
- **Goal**: Agents must find the Spy. Spy must not be detected.

## 🏗 Architecture

### Tech Stack
- **Frontend**: Next.js (App Router), React, Tailwind CSS.
- **Backend**: Custom Node.js server (`server.ts`) unifying Next.js rendering and Socket.io.
- **Realtime**: Socket.io for bi-directional event-based communication.
- **Styling**: Glassmorphism design system using Tailwind utility classes (`backdrop-blur`, `bg-white/10`).

### Realtime Logic
The game state is managed centrally on the server in `src/server/gameManager.ts`.
- **State Machine**: The `Room` object tracks `phase` (LOBBY -> ROLE_REVEAL -> SPEAKING -> VOTING -> RESULT).
- **Synchronization**: The server broadcasts `room_update` events whenever state changes.
- **Timers**:Server-side interval ticks down the timer and auto-advances phases.

### 🤖 AI Usage
- **Word Generation**: The game uses a structured dataset (`words.json`) of related concepts (e.g., "Coffee" vs "Tea") to simulate AI-curated word pairs. 
- *Note*: In a production environment, this could be replaced with a call to an LLM (e.g., OpenAI) to generate infinite context-aware word pairs on the fly.

## 📱 Mobile Friendly
The UI is fully responsive, optimized for mobile devices with large touch targets and adaptive layouts.
