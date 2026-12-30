<div align="center">

<img src="public/assets/img/site-img/aninetbox-logo.png" alt="AninetBox" width="110" />

# AninetBox

**Free & ad-free anime streaming and discovery platform — no login required.**

Sub & Dub · Fast · Clean

</div>

---

## What is AninetBox?

AninetBox is a lightweight anime streaming and discovery platform built on Cloudflare Workers. Browse, search, and watch anime subbed or dubbed with zero ads and no login walls.

## Features

### 🎬 Watch
- **Sub & dub** playback across multiple streaming servers, with automatic fallback
- **Senshi Player** — custom HTML5 video player with double-tap seek, volume control, subtitles, and prev/next episode navigation
- Ad-overlay blocking on streaming servers

### 🔎 Discover
- **Browse** with genre, status, and season filters
- **Seasonal** chart for currently airing anime
- **Top Anime** rankings
- **Schedule** with live countdowns to the next episode (JST-accurate)
- Live search-as-you-type suggestions

## Tech Stack

| Layer | Tech |
|---|---|
| Web App | Cloudflare Workers (TypeScript), [Hono](https://hono.dev) |
| Database | Cloudflare D1 |
| Caching | Cloudflare KV |
| Media Storage | Cloudflare R2 |
| Player | Senshi Player (custom HTML5 player) |

## Scripts

```bash
npm run dev        # Start local dev server
npm run typecheck  # Run TypeScript check
npm run deploy     # Deploy to Cloudflare Workers
```

---

<div align="center">

Made with ❤️ for anime fans.

</div>
