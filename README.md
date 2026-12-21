# Thiệp Noel quét QR

Mobile-first, client-only web app given with a real gift: scan the QR code, tap a gift box open (a
message from the team), take or pick a selfie (the face is detected and cut out **on-device**), then run
around on the snow with the whole team in Santa hats, and shake a fortune stick tube for 2027. Both the
team picture and the fortune card can be saved as images.

Production: `https://noel.oxpro.site` (Vercel). Printable QR codes: [`print/`](print/).

## Local development

Requires Node 22+.

```bash
npm install        # postinstall copies the MediaPipe wasm into public/mediapipe/wasm
npm run dev        # http://localhost:5173
npm run typecheck
npm run lint
npm test
npm run build      # → dist/
npm run preview    # serves dist/ with the production security headers from vercel.json
```

In dev, open a screen directly with `?step=photo|crop|manualCrop|team|fortune` (ignored in production builds).

Camera access needs HTTPS or `localhost`. To test on a phone on your LAN, use `npm run dev -- --host`
plus an HTTPS tunnel, or deploy a Vercel preview.

## MediaPipe files (self-hosted, no CDN at runtime)

| File | Source | Size |
| --- | --- | --- |
| `public/mediapipe/wasm/vision_wasm_internal.{js,wasm}` | copied from `node_modules/@mediapipe/tasks-vision/wasm` by `scripts/copy-mediapipe.mjs` (runs on `postinstall`, `predev`, `prebuild`; git-ignored) | 0.3 MB + 14.8 MB (≈4.2 MB gzip) |
| `public/mediapipe/models/blaze_face_short_range.tflite` | `storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/` (committed) | 230 KB, sha256 `b4578f35…0152f` |
| `public/mediapipe/models/selfie_segmenter.tflite` | `storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/` (committed) | 250 KB, sha256 `191ac952…6658b` |

To upgrade: bump `@mediapipe/tasks-vision`, run `npm install`, re-download the two models if their
format changed, and re-run the app end to end.

## Privacy guarantees

- **The photo never leaves the device.** There is no backend; the only network requests are GETs for
  the app, the fonts and the MediaPipe files. No analytics or session-recording SDK. (Verified in a
  headless browser: every request during a full flow is a GET without a body.)
- Images live only in memory (`ImageBitmap`, `Blob`, short-lived object URLs). Nothing is written to
  localStorage, IndexedDB or the Cache API. Arriving at the gift/photo step (Back, "Chọn ảnh khác")
  closes every bitmap (`bitmap.close()`); download object URLs are revoked right after the click.
- The user's face on the team and fortune screens is a `blob:` URL of the in-memory face, revoked when
  leaving the step. The saved PNGs are drawn on a canvas in memory.
- **The colleagues' photos are public.** `public/team/*.webp` (256×256) ship with the site, so anyone
  with the link can see them. Only add photos of people who agreed to it.
- Strict CSP in `vercel.json`, exactly as specified (MediaPipe needed no extra directive):
  `default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; worker-src 'self' blob:`
- MediaPipe 1.4 can look its wasm/model files up in the experimental Cross-Origin Storage API (by
  sha256). That only concerns those library files, never image data.
- Anonymous page-view counting is not implemented. If added later it must never touch image data.

## Deploy (Vercel + Cloudflare DNS)

1. Import the repo in Vercel (framework: Vite; `vercel.json` sets the build command, output and headers).
2. Vercel → Project → Settings → Domains → add `noel.oxpro.site`.
3. Cloudflare DNS for `oxpro.site`: `CNAME noel → cname.vercel-dns.com`, **proxy OFF (DNS only, grey cloud)**,
   so Vercel can issue the TLS certificate and serve the headers itself.
4. Check `https://noel.oxpro.site` loads, the camera works (HTTPS), and the response has the CSP header.

## Music

Music starts when the gift opens (that third tap is the user gesture browsers require) and keeps playing
through the other steps. For now it is a **placeholder**: the chorus of "Jingle Bells" (public domain,
1857) synthesised live with Web Audio (`src/features/music/`), so there is no audio file and nothing to
license. If the browser still blocks it, it starts on the next tap; the ♪ button turns it off/on, and it
pauses while the tab is hidden.

To use a real track: put it in `public/audio/` (e.g. `public/audio/noel.mp3`) and set
`MUSIC_URL = '/audio/noel.mp3'` in `src/features/music/player.ts`. It is served from our own origin, so
the CSP (`media-src 'self'`) needs no change. Use a track you have the rights to.

## Flow and the bonus game

Merry Xmas landing → photo (cut-out) → crop → bonus game → honour screen or wheel → gift → team → fortune.
The crew runs loose in the background of the screens after the photo; the face also sits in the snow
globe that is shaken for the 2027 fortune.

Bonus game ("Khoan đã!"): the player can try for one more gift ("Chơi luôn") or skip it ("Sống an phận").
Question 1 (whose gift is it) gets **one** guess; question 2 (what is inside) up to 5. The quiz never
says right or wrong while playing: it only keeps a yes/no per question, tells the player to open the
real gift and press "Tiếp tục", and only then gives the verdict. Both right: the honour screen with the
player's own cut-out face and the winner theme. Otherwise a wheel of the team
picks who the prize is split with. Accents, case and extra words do not matter (a guess is right when it
contains an accepted keyword).

- **Winner theme:** `public/audio/assemble.mp3` (30 s, supplied by the owner, who is responsible for its licence). To replace it, put another track at
  `public/audio/assemble.mp3`; without it the honour screen is silent and the background music continues.
- Answers live in `src/features/bonus/answers.ts` as SHA-256 hashes of the normalised keywords (the
  file has a one-line command to hash a new one). Hashing only keeps them from being read at a glance
  in the shipped JavaScript.
- **The game stays hidden until every question has an answer** (`BONUS_READY`); the app then goes
  from the photo straight to the gift.
- The outcome and progress are saved in `localStorage` (`thiep-noel:bonus`, a few bytes of JSON, never
  an image), so reloading does not give fresh tries. In dev, `?reset-bonus` forgets it; on a phone,
  clearing the site's data does.

## How it works

```
[bonus quiz →] gift (tap ×3 → message) → photo → (processing overlay) → crop → team ⇄ fortune
                                        ↘ no face / error → manualCrop → team
```

```
src/
  app/        App.tsx, store.ts (Zustand flow state), history.ts (Back button ↔ steps)
  components/ Button, IconButton, Progress, Chip, Toast, Bauble, StepHeader, Screen, InAppBanner, icons
  decor/      Garland, Snowfall, SwingingSanta, RunningReindeer, Hills, Moon
  screens/    Bonus, Gift, Photo, Processing, Crop/ManualCrop (CropLayout), Fortune, Landing, Honor
  features/
    camera/   useCamera.ts
    face/     vision.ts (lazy MediaPipe), detector.ts, segmenter.ts, pipeline.ts, cropMath.ts,
              maskMath.ts, FaceView.tsx (zoom/pan), composeFace.ts, runPhoto.ts
    bonus/    quiz.ts (matching, wheel, saved outcome), answers.ts (hashed answers)
    team/     crew.ts (who runs where), Elf.tsx (figures), shapes.ts (hat/crown paths)
    fortune/  fortunes.ts (the five fortunes, no repeat twice in a row), shake.ts (device shake)
    music/    musicStore.ts, player.ts, synth.ts, score.ts
    export/   cards.ts (two 1080×1350 PNGs), wrap.ts, useCardSaver.ts, saveShare.ts
  lib/        device.ts, motion.ts, random.ts, image/ (canvas helpers, normalise)
```

### Image pipeline

1. **Normalise:** `createImageBitmap(file, { imageOrientation: 'from-image' })` (falls back to `<img>`),
   downscaled to a 1280px long edge. Camera frames are drawn un-mirrored (the mirror is CSS-only).
2. **Detect:** `FaceDetector` (BlazeFace short-range, `IMAGE` mode, confidence 0.5). The largest face wins.
   No face → manual crop.
3. **Crop:** square of 1.9 × max(w, h), lifted by 0.15 × h, shifted (not shrunk) to stay inside the image.
4. **Segment:** `ImageSegmenter` (selfie segmenter) on the 512×512 crop. Confidence mask → 2px box blur →
   `smoothstep(0.35, 0.65)` → alpha. Fallback (model failed, slow device): 12px-feathered oval.
5. **Zoom/pan** only change a transform; the 512×512 face is baked on "Tiếp tục" in the crop step.

### Decisions and tradeoffs

- **Main thread, not a worker.** MediaPipe's worker setup needs module workers + OffscreenCanvas
  plumbing that is unreliable on iOS 16. Inference on 512–1280px images takes ~100–300 ms; we yield a
  frame between stages so the progress overlay repaints.
- **CPU delegate.** Avoids WebGL context loss and iOS GPU-delegate issues; fast enough at these sizes.
- **Timeouts.** MediaPipe's `detect`/`segment` are synchronous, so the 8 s / 10 s limits are checked
  after the call: a slow detection skips segmentation (oval fallback, `error = 'too-slow'`); a slow
  segmentation keeps its (already computed) result and only flags `too-slow`. Model loading has a 45 s
  limit (it includes downloading ~4 MB over 4G).
- **The wasm, not the models, is the heavy part.** Models are ~480 KB together, but the MediaPipe runtime
  is ~4.2 MB gzip. So the gift screen only *downloads* the wasm + models into the HTTP cache in idle
  time (no CPU cost); the photo step *initialises* MediaPipe in idle time. The two tasks are created one
  after the other so the wasm is fetched once and then served from cache.
- **Export is pre-rendered.** iOS Safari rejects `navigator.share()` once the tap's user activation has
  expired, so each PNG is rendered as soon as its screen (or a new fortune) appears; tapping
  "Lưu ảnh cả đội"/"Lưu thiệp và quẻ" then shares immediately.
- **Lưu ảnh on iOS** uses the share sheet ("Lưu hình ảnh") because a download opens a new tab there;
  elsewhere it downloads `thiep-noel-2026.png`.
- **Layout tiers.** Designed at 390×844. ≤ 820px tall: tighter spacing, bauble 200px, the team crowd
  scaled to 90%. ≤ 720px (e.g. 360×640): bauble 156px, crowd 74%, the fortune hides its intro line once
  a fortune is shown. Desktop: centred 430px column.
- **The team crowd** keeps the design's 390-wide coordinates (`crew.ts`) and is scaled as a whole, so
  every runner keeps its place on every phone. Animations are CSS transforms only.
- **Device shake** for the fortune: listened to right away on Android; on iOS the motion permission is
  asked on the first tap on the tube (it must come from a user gesture).
- **Fonts** are preloaded and applied from JS (`display=swap`) so they do not block first paint; the CSP
  forbids the inline `onload` trick.

## Quality

- Tests (Vitest + React Testing Library): crop math, mask math, shake detection, fortune draw, word wrap, history
  guard, in-app browser UA detection, pipeline fallbacks, and the user flows (gift opens on the third tap and
  starts the music, face found → crop, no face → manual crop, camera denied, crop → team, saving both
  cards, fortunes never repeat, going back closes bitmaps, reduced motion).
- Lighthouse (mobile, simulated throttling, local `vite preview`): Performance 100, Accessibility 100,
  Best Practices 100, SEO 100; LCP 1.3 s, TBT 10 ms, CLS 0.002. Initial JS 60 KB gzip.

### Manual checklist (needs real devices)

- [ ] iPhone Safari and Android Chrome: full flow with camera and with library
- [ ] One older/low-end Android over 4G
- [ ] Back-lit photo, photo with glasses, photo with two people (largest face wins: unit-tested)
- [ ] Open link inside Zalo and Facebook in-app browsers
- [ ] Saved image is sharp and opens in Photos/Gallery
- [x] Network tab shows no request carrying image data (checked in headless Chromium)
