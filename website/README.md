# Delta-T website

One-page site for Delta-T. The plan it was built from is in [PLAN.md](PLAN.md).

## Run it

```sh
cd website
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs website/dist
```

Node 20 or newer. `npm run dev` and `npm run build` first regenerate `src/data/trace.json` from `../data/workload_trace_standard.csv`, so the hero panel always replays the repo's real server trace.

## Scroll films on phones

Desktop scrubs the MP4 films (`public/study/*.mp4`). Phones and tablets draw still frames on a canvas instead (`public/study/frames.js`), because iOS won't load video in Low Power Mode and often won't paint a seek on a paused video. The frames in `public/study/frames/` are exported from the same MP4s. The Air and Liquid films (`air-v2`, `liquid-v2`) are re-rendered from the original Blender scenes in `../blender-films` at Heat V3's settings (1600x900, 90 frames): `../blender-films/web/films.py` renders them and `../blender-films/web/grade.sh` grades, encodes and exports their posters and phone frames. The Heat phone frames come from `heat-v3.mp4`:

```sh
ffmpeg -i public/study/heat-v3.mp4 -vf "crop=600:900:372:0" -c:v libwebp -quality 72 public/study/frames/heat-portrait/%02d.webp
ffmpeg -i public/study/heat-v3.mp4 -vf scale=1280:720 -c:v libwebp -quality 75 public/study/frames/heat-v2/%02d.webp
```

## Browser checks

`npm run check -- http://localhost:4173/ visual-check` runs Playwright against a running build (`npx vite preview`, or `npx wrangler dev` to include the Worker). It checks that the Heat film follows the scroll in both directions with no player controls, the fixed grain, the Air and Liquid films, the calculators, horizontal overflow and console errors at desktop, laptop, phone and phone-landscape sizes, and saves screenshots to `visual-check/` for review. It needs Google Chrome (`npx playwright install chrome`), because Chromium can't decode the MP4 films.

## Where things live

| Path | What it is |
|---|---|
| `index.html` | All page content and copy |
| `src/styles/main.css` | Design tokens (top of file) and every style |
| `src/main.ts` | Smooth scroll, motion, hero panel, dew point explorer, fan law chart |
| `src/physics.ts` | Dew point (Magnus), coolant floor, the toy rig model behind the hero panel |
| `src/logo.ts` | The Δt mark as inline SVG |
| `public/brand/` | Logo files |

## Stack

Vite 8, TypeScript, GSAP with ScrollTrigger, Lenis smooth scrolling, Three.js for the 3D rig, self-hosted fonts from Fontsource (Archivo, IBM Plex Mono). No framework.

## Still to fill in

- Teammate names in the Team section (`index.html`, search for `person`).
- A contact email for the footer.
- Hosting. The repo is private, so GitHub Pages needs a paid plan. Vercel or Netlify deploy free from a private repo: set the root directory to `website`, build command `npm run build`, output `dist`.

The hero panel is a simulated preview labeled as such. Replace it with logged rig data once the head-to-head runs are done.

## Team photos

The team page (`team.html`) loads portraits from `public/team/`: `akshayraj.jpg` and `praneeth.jpg` (Shantanu shows initials for now). Keep them small: about 800×1000 JPG. A missing photo falls back to the person's initials. Use roughly 4:5 portrait crops; they display in full color.

## Deploying to Cloudflare

The site is a Cloudflare Worker named `delta-t-website` that serves `dist/` as static assets. In the Cloudflare build settings use either:

- Root directory `website`: build `npm run build`, deploy `npx wrangler deploy` (uses `website/wrangler.toml`)
- Root directory `/`: build `npm run build`, deploy `npx wrangler deploy` (uses the repo-root `wrangler.toml` and `package.json`)

Add the custom domains (thechangeintemperature.tech and www.thechangeintemperature.tech) under the Worker's Settings → Domains & Routes.
