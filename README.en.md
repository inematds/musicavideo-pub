# musicavideo-pub — INEMA MUSICAVIDEO V2.x.x

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

The **showcase** for the [musicavideo](https://github.com/inematds/musicavideo) collection:
the clips, tracks, and covers served from Hugging Face, with the dashboard on Vercel.

## 📖 User guide

Complete guide (landing page + step-by-step instructions): **https://inematds.github.io/musicavideo-pub/guia/en/**

Don’t confuse it with **the dashboard** — that’s the local one (`musicavideo painel`,
`INEMA MUSICAVIDEO V1.x.x`), where you listen, compare, send items to the trash, and
**approve what gets uploaded here**. This is read-only, with one exception: the
public **like**.

## The process from start to finish

🧠 = session with Nei · ⚙️ = script or service (zero tokens)

| # | Step | Command / what happens | Who |
|---|---|---|---|
| 1 | Produce | [musicavideo](https://github.com/inematds/musicavideo) creates the music, cover, and clip from the request | 🧠 + ⚙️ |
| 2 | Choose | In the local dashboard (`musicavideo painel`, :5400), listen to the versions and approve one for upload | 🧠 |
| 3 | Upload the media | The dashboard button (or `musicavideo publica-hf`) uploads the clip, track, and covers to Hugging Face | ⚙️ |
| 4 | Save the text | The same command rewrites `data/manifest.json` in this repo, commits it, and runs `git push` | ⚙️ |
| 5 | Publish | The push triggers a Vercel deployment. The site generates a page for each song and each analysis from the manifest | ⚙️ |
| 6 | Update the site | Make edits here, run `npm test` and `npm run build`, check the site with `npm run start`, then run `git push` | 🧠 |

Titles, lyrics, search, style filters, the sitemap, and social sharing covers all
come from the manifest automatically. New productions require no manual changes in
this repo.

## How it works

```
painel local  --aprova-->  publica-hf  --mídia-->  dataset no Hugging Face
                               |                             |
                               | data/manifest.json          | <video>, <audio>, capas
                               v                             v
                        este repo  --push-->  esta app (Vercel)
                                                 |  like
                                                 v
                                   musicavideo likes  -->  painel local
```

- **Files:** public dataset `Inematds/musicavideo-acervo`. The `<video>` and
  `<audio>` elements fetch directly from there — HF’s `resolve/main` supports range requests
  (verified: HTTP 206 with `Content-Range` on a 101 MB mp4), so you can seek through
  the video without any proxy. This app doesn’t store media. The only image it
  generates is the landscape cover (`/capa/<id>.jpg`). The app creates it on demand
  from the square cover on HF and uses it as the clip’s poster image and the link
  preview on WhatsApp and Telegram.
- **Metadata:** `data/manifest.json`, written by `musicavideo publica-hf` using
  the SAME collector as the local dashboard. The file lives in this repo and is
  included in the build.
- **Identity:** each song’s `MVD-000` ID and version form its page URL
  (`/mvd-014-v1`). The old URL format (`/mvd-014`) still opens the approved version.
- **Play in order:** the home page button queues all tracks that match the search and style filters
  (including those hidden behind "mostrar mais"), with one version per track. The player lives in the `layout`,
  which stays mounted when you switch pages, so playback continues (`app/Radio.js`, `lib/radio.js`).
- **Which video inspired the track:** new productions include the analysis `slug` in the manifest
  (`analise`). Older productions are listed in `data/inspiracoes.json` and matched by text.
  `npm test` checks that each analysis prompt appears in the request.
- **Lyrics:** they come from the plan included in the manifest. A derivative
  production without its own plan uses the parent production’s lyrics.
- **Search styles:** the planner enters genres as free text, and `lib/textos.js`
  groups them into families. If a new genre doesn’t fit any group, it appears
  under "outras" (other), and `npm test` flags it.

## What is NOT here

- **`fonte.mp4` files from the analyses.** These are third-party videos downloaded from YouTube.
  Rehosting them would amount to redistribution. Each analysis has its own page
  with the TEXT and a thumbnail that links to the original video.
- **`raw/`, test folders, duplicate `clipe.mp4`.** They stay on the machine.
- **Trash and approval.** These are work actions — they live in the local dashboard.

## The like

The public’s only write action, and the reason the app isn’t pure static HTML.
Stored in a Redis REST service (Vercel KV / Upstash), where `INCR` is atomic. Variables:

| variable | what it’s for |
|---|---|
| `KV_REST_API_URL` / `UPSTASH_REDIS_REST_URL` | KV endpoint |
| `KV_REST_API_TOKEN` / `UPSTASH_REDIS_REST_TOKEN` | token |
| `HF_REPO` | dataset, if not the default |

**The app stays up without these variables** — the counter disappears and clicks
aren’t persisted. A showcase without a counter is still a showcase; a showcase that
won’t open is nothing. That’s how it is today: the like feature was deliberately
left for later.

The short path to enabling it: in the Vercel project, **Storage → Create Database →
Upstash Redis**, connect it to the project, and redeploy. Vercel injects both
variables automatically — nothing needs to be entered. If you create it directly in
Upstash, the values are in the database’s **REST API** tab (the token must allow
writes; read-only won’t work because the like feature writes).

The counts return to the local dashboard with `musicavideo likes`
(`MUSICAVIDEO_PUB_URL` pointing here), and become a ♥ on each card. Without this
return, the only public signal the project has would die here.

## Deploy

Import **this repo** into Vercel with *Root Directory* `./` (the default). After
that, publishing is `git push` — the webhook does the rest.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # test the text functions against the actual manifest
npm run build
```
