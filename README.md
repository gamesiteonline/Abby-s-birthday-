# Project Abby — The Interactive Birthday World

A full-screen, mobile-first interactive 9th birthday adventure built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Motion**, and **Canvas Confetti**.

Instead of a long scrolling page, every experience is a dedicated full-viewport (`100dvh`) scene connected by physical interactions, touch gestures, and scene-to-scene transitions (`/intro`, `/birthday-room`, `/gift`, `/memories`, `/wishes`, `/cake`, `/finale`).

---

## Interactive Scenes

1. **Scene 1 — The Dark Room & Pull-Cord (`/intro`)**
   - Opens in darkness with zero navigation bars—only one warm hanging pendant lamp and a physically draggable spring-physics pull cord (mouse drag, touch drag, and accessible tap button).
   - Pulling the cord triggers a mechanical switch click, realistic lamp flicker, room illumination, decorations, music start, and birthday reveal.
2. **Scene 2 — The Magical Birthday Room (`/birthday-room`)**
   - Interactive pastel birthday room with bouncy balloons, twinkling stars, toggleable fairy lights, Abby’s original birthday video keepsake (`Untitled-Project-20261215-025148_09c08e99.mp4`), cake preview, and glowing gift centerpiece.
3. **Scene 3 — The Interactive Gift (`/gift`)**
   - Multi-step tactile unwrapping: tap to inspect, drag the golden ribbon to untie, swipe up or tap the lid to open, revealing confetti and Abby’s birthday message.
4. **Scene 4 — The Memory Gallery (`/memories`)**
   - 3D-perspective floating frames showcasing all 7 uncropped original photographs (`Sisterly Bond`, `Father & Daughter`, `The Yellow Sweater`, `Solo Portrait`, `Adventure Time`, `Confidence`, `Safari Spirit`), mobile swipe navigation, and a full-screen viewer.
5. **Scene 5 — The Wishes Universe (`/wishes`)**
   - Animated twilight constellation sky where each glowing star opens a birthday wish from Dad, Big Cousin, Uncle, Auntie, Brothers & Sisters, The Entire Family, and the featured family tribute, plus local `localStorage` wish creation clearly labeled as device-local.
6. **Scene 6 — The Birthday Cake Experience (`/cake`)**
   - Rotatable & zoomable 3D-perspective cake with **9 visible candles**, individual candle toggling, `"Make a Wish"` mode, `"Blow Out Candles"` touch button, optional `"Use Mic"` breath-detection blowing, rising smoke particles, confetti bursts, and celebration fanfare.
7. **Scene 7 — The Final Surprise (`/finale`)**
   - Abby’s birthday portrait (`4552585088774f31947b5c38e14749fa_1__fc6fcf6e.jpg`) framed with floating decorations, gentle sparkles, closing family message, and full adventure replay.

---

## Music & Audio

- Uses the uploaded birthday soundtrack at `/public/assets/aistudio/hbd_592ebc57.mp3`.
- Includes Play/Pause, Mute/Unmute, Volume slider, smooth fade transitions, automatic ducking during video playback, and synthesized Web Audio sound effects.

---

## Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server (http://localhost:3000)
npm run dev

# 3. Run TypeScript checks and build for production
npm run lint
npm run build
```

---

## Deployment Instructions

1. Run `npm run build` to bundle the app and all media assets into `dist/`.
2. Because the app uses client-side scene URLs (`/intro`, `/birthday-room`, `/gift`, `/memories`, `/wishes`, `/cake`, `/finale`), configure SPA fallback routing to `index.html` on your host:
   - **Vercel**: Add `"rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]` in `vercel.json` or deploy directly with Vite preset.
   - **Netlify**: Add `/* /index.html 200` in `public/_redirects`.
   - **Cloudflare Pages / Static Host**: Enable single-page app fallback to `index.html`.
