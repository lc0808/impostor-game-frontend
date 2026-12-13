# Impostor Game — Frontend

> Working title. Mobile-first web client for a party word game: everyone gets the same secret word — except the impostor.

## Features

- Create a room and invite friends by code, link or native share.
- Live lobby with generated avatars, host crown and presence.
- **Seamless reconnection**: losing the network shows a banner instantly and recovers on its own; closing and reopening the tab brings you back to your seat. Duplicate tabs are detected.
- Neon-noir visuals: animated haze, pointer spotlight, glitch type, scanlines and grain — with a reduced-effects mode that also follows `prefers-reduced-motion`.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · Motion · Zustand · Socket.IO client · Vitest · Playwright

## Getting started

Run the [backend](https://github.com/lc0808/impostor-game-backend) first, then:

```bash
corepack enable
pnpm install
cp .env.example .env    # VITE_SOCKET_URL=http://localhost:3000
pnpm dev                # http://localhost:5173
```

| Script                         | Description                                                                       |
| ------------------------------ | --------------------------------------------------------------------------------- |
| `pnpm test`                    | Unit and component tests (Vitest)                                                 |
| `pnpm test:e2e`                | Multi-player end-to-end tests; starts the backend from `../impostor-game-backend` |
| `pnpm lint` / `pnpm typecheck` | Quality gate                                                                      |
| `pnpm build`                   | Production build                                                                  |

## How state flows

```
socket connects with session token → server sends a versioned snapshot → store replaces state → UI renders the phase
```

The client never computes game state; it renders the latest snapshot and sends intents with acknowledgements.

## Structure

```
src/
├── protocol/    # Copy of the backend contract
├── realtime/    # Socket, connection manager, emitWithAck
├── store/       # Session (persisted token) and room snapshot
├── features/    # home, lobby, shell (phase routing)
├── components/  # Design system and visual effects
└── constants/   # All UI copy (Portuguese)
```

Design tokens and components: [`docs/design-system.md`](docs/design-system.md).
