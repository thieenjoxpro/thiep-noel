export type InAppBrowser = 'zalo' | 'messenger' | 'facebook' | 'instagram' | 'tiktok';

/** Order matters: Messenger's UA also carries FBAN/FBAV. */
const IN_APP_PATTERNS: ReadonlyArray<readonly [InAppBrowser, RegExp]> = [
  ['zalo', /Zalo/i],
  ['messenger', /Messenger|FB_IAB\/MESSENGER|FBAN\/MessengerForiOS/i],
  ['instagram', /Instagram/i],
  ['facebook', /FBAN|FBAV|FB_IAB|FBIOS/],
  ['tiktok', /musical_ly|BytedanceWebview|TikTok|trill_/i],
];

export function detectInAppBrowser(ua: string): InAppBrowser | null {
  for (const [name, re] of IN_APP_PATTERNS) {
    if (re.test(ua)) return name;
  }
  return null;
}

interface DeviceHints {
  hardwareConcurrency?: number;
  deviceMemory?: number;
}

/** Low-end heuristic from §6.2: ≤ 4 cores or ≤ 2 GB RAM. Unknown values count as fine. */
export function isLowEndDevice(hints: DeviceHints): boolean {
  const cores = hints.hardwareConcurrency;
  const mem = hints.deviceMemory;
  return (cores !== undefined && cores <= 4) || (mem !== undefined && mem <= 2);
}

let cachedLowEnd: boolean | undefined;
export function isLowEnd(): boolean {
  if (cachedLowEnd === undefined) {
    const nav: DeviceHints = typeof navigator !== 'undefined' ? (navigator as Navigator & DeviceHints) : {};
    cachedLowEnd = isLowEndDevice({ hardwareConcurrency: nav.hardwareConcurrency, deviceMemory: nav.deviceMemory });
  }
  return cachedLowEnd;
}
