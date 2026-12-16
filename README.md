# SIXGUN Showdown

Browser 2D online PvP arena shooter. Six guns, bots, Quick Match, private rooms with invite links, and no sign-in.

## Play

- Railway: `https://<your-service>.up.railway.app/` (invite links look like `https://<your-service>.up.railway.app/?join=CODE`).
- GitHub Pages: https://trashbagmancodes.github.io/sixgun-showdown/
- Freebuff Sites: https://sixgun-showdown-dnspyx.freebuff.site

## Railway

This repo has the built static site at the root (`index.html`, `assets/`, `favicon.svg`) plus a small static server. There is no build step.

1. In Railway, create a project from GitHub repo `trashbagmancodes/sixgun-showdown`, branch `main`.
2. Railway detects `package.json` and `railway.json`. The service uses:
   - Start command: `node server.mjs`
   - Health check path: `/healthz`
   - Port: the server listens on `$PORT` (default `3000`)
3. Generate a public domain in Railway (Settings -> Networking -> Generate Domain).

`railway.json` sets the same start command and health check path.

## Live multiplayer

On Railway and any non-`freebuff.site` host, the game sends live room traffic through the free public relay `public.cloud.shiftr.io` (MQTT over WSS on port 443, no account needed). The school or local network must allow that domain. On freebuff.site, the game keeps using Freebuff Sites realtime.

## Files

- `index.html`, `favicon.svg`, `assets/` - built game (root-relative `/assets/...` paths)
- `server.mjs` - dependency-free Node static server
- `package.json` - `npm start` runs `node server.mjs`
- `railway.json` - Railway start command and health check
- `.github/workflows/pages.yml` - copies the build from freebuff.site to the `gh-pages` branch
