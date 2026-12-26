# Portfolio API

Backend API service for [onswix.me](https://onswix.me) providing real-time data from Koito, Discord (Lanyard), Steam, and GitHub.

## 📚 API Endpoints

- `GET /api/health` — service health check (`environment` & `external_connectivity`)
- `GET /api/koito` — currently playing track from Koito
- `GET /api/discord` — Discord presence status (`online` | `idle` | `dnd` | `offline`)
- `GET /api/steam` — current or recently played Steam game
- `GET /api/github` — pinned GitHub repositories

When an upstream service fails, the endpoint responds with `502` and `{ "error": "..." }`.

## ⚙️ Environment Variables

```env
GITHUB_TOKEN=your_github_personal_access_token
STEAM_API_KEY=your_steam_api_key
STEAM_ID=your_steam_id

KOITO_URL=http://koito:4110
KOITO_PUBLIC_URL=https://music.onswix.me
# Optional if KOITO_LOGIN_GATE is enabled
# KOITO_API_KEY=your_koito_api_key
```

## 🛠️ Development

```bash
npm install
npm run dev
```

Available scripts:
- `npm run dev` — start development server at `http://localhost:3000`
- `npm run build` — build standalone Next.js production bundle (`.next/standalone`)
- `npm run start` — run production build
- `npm run lint` — run ESLint

## 🐳 Docker Deployment

Built as a multi-stage standalone Next.js image via [Dockerfile](Dockerfile), designed to run alongside Koito and Caddy behind `https://api.onswix.me`.

## 📄 License

Licensed under the MIT License — see [LICENSE](LICENSE) for details.
