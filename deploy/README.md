# Palm City — POP-DEV

An original open-world browser game: drive, fly, sail, trade, hack and rule a sun-bleached
island city. One HTML file, no build step, no dependencies to install.

**Play locally:** double-click `index.html`.

## Publishing it so other people can play

The whole game is a single static file, so any static host works. Three easy options:

### 1. Netlify Drop (fastest, ~30 seconds, no account needed to try)
1. Go to <https://app.netlify.com/drop>
2. Drag this `deploy` folder onto the page.
3. You get a public URL immediately. (Free account required to keep it permanently.)

### 2. GitHub Pages (free, permanent, good for updates)
1. Create a new repository on GitHub, e.g. `palm-city`.
2. Upload the contents of this `deploy` folder (at minimum `index.html`).
3. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
   The included workflow at `.github/workflows/deploy.yml` publishes on every push.
4. Your game appears at `https://<your-username>.github.io/palm-city/`.

### 3. Cloudflare Pages / Vercel / Surge
Point any of them at this folder with **no build command** and an output directory of `.`.

## Notes for hosting

- The only external request is three.js from `cdnjs.cloudflare.com`, so the host needs no
  special configuration — but the player does need to be online the first time.
- Everything else (textures, audio, models) is generated in code at runtime.
- Save data lives in the player's own browser (`localStorage`), so each visitor keeps
  their own progress. Nothing is sent anywhere; there is no backend and no tracking.

## Testing

```
node test/harness.js
```

Simulates the entire game headlessly (THREE.js and the DOM are stubbed) and runs 157
assertions across the campaign, driving, flight, boats, combat, markets, hacking,
shops, police, gamepad and the graphics pipeline.
