// Copies the MediaPipe wasm runtime from node_modules into public/ so it is
// self-hosted (no third-party CDN at runtime). Models are committed under
// public/mediapipe/models/ (see README for their source and checksums).
import { copyFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const from = join(root, 'node_modules/@mediapipe/tasks-vision/wasm');
const to = join(root, 'public/mediapipe/wasm');
// Only the classic-script build is used (FilesetResolver.forVisionTasks(path, false)).
const files = ['vision_wasm_internal.js', 'vision_wasm_internal.wasm'];

mkdirSync(to, { recursive: true });
for (const f of files) {
  copyFileSync(join(from, f), join(to, f));
  console.log(`mediapipe: ${f} (${(statSync(join(to, f)).size / 1e6).toFixed(1)} MB)`);
}
