# Thiệp Noel quét QR

Mobile-first, client-only web app: scan a QR code, take or pick a selfie, the face is cut out **on-device** and placed inside an animated Christmas snow globe, then saved or shared as an image.

Live target: `noel.oxpro.site` (Vercel).

## Local development

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck
npm run lint
npm test
npm run build
```

In dev, open a screen directly with `?step=photo|crop|manualCrop|globe` (ignored in production builds).

## Privacy guarantees

- The photo never leaves the device: no request carries image data, no analytics or session-recording SDK.
- Images live only in memory (`ImageBitmap`, `Blob`, object URLs); never in localStorage, IndexedDB or the Cache API. `reset()` closes every bitmap.
- A strict CSP is added in `vercel.json` (milestone 5).

## Project layout

```
src/
  app/        App.tsx, store.ts (Zustand flow state), history.ts (Back button ↔ steps)
  components/ Button, IconButton, Progress, Chip, Toast, Bauble, StepHeader, Screen, icons
  decor/      Garland, Snowfall, SwingingSanta, RunningReindeer, Hills, Village, Moon
  screens/    Welcome, Photo, Crop, ManualCrop, Globe
  lib/        device.ts (low-end + in-app browser), motion.ts (reduced motion), random.ts
  styles/     index.css (keyframes, reduced-motion rules, responsive layout vars)
```

All decor is `aria-hidden`, animates transform/opacity only, and drops its animation classes under
`prefers-reduced-motion: reduce` (each element's base style is its resting pose).

Layout is designed at 390×844. Below 820px tall, spacing tightens and the bauble/globe shrink;
below 720px (e.g. 360×640) they shrink further and the village is hidden behind the feature card.

## Status

- [x] M1: scaffold, tokens, decor, static screens with navigation, reduced motion
- [ ] M2: camera + library input, normalisation, face detection, crop math
- [ ] M3: segmentation + fallbacks, processing overlay, crop zoom/pan
- [ ] M4: SnowGlobe canvas renderer, particles, shake
- [ ] M5: export/save/share, in-app browser banner, OG image, CSP
- [ ] M6: device testing, performance pass, deploy
