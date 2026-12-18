import { describe, expect, it } from 'vitest';
import { detectInAppBrowser, isLowEndDevice } from './device';

const UA = {
  zaloIos:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Zalo iOS/23.11.01',
  zaloAndroid:
    'Mozilla/5.0 (Linux; Android 13; SM-A536E Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/119.0.6045.163 Mobile Safari/537.36 Zalo android/12100651 ZaloTheme/light ZaloLanguage/vi',
  facebookIos:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/442.0.0.40.110;FBBV/543119318;FBDV/iPhone14,5;FBMD/iPhone;FBSN/iOS;FBSV/17.1;FBSS/3;FBCR/;FBID/phone;FBLC/vi_VN;FBOP/80]',
  facebookAndroid:
    'Mozilla/5.0 (Linux; Android 14; Pixel 7 Build/UQ1A.240205.002; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/121.0.6167.143 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/450.0.0.42.110;]',
  messengerIos:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/MessengerForiOS;FBAV/440.0.0.33.109;FBBV/540398960;FBDV/iPhone14,5]',
  instagram:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 312.0.2.17.107 (iPhone14,5; iOS 17_1; vi_VN; vi; scale=3.00; 1170x2532; 545441253)',
  tiktok:
    'Mozilla/5.0 (Linux; Android 12; SM-G991B Build/SP1A.210812.016; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.230 Mobile Safari/537.36 trill_320304 BytedanceWebview/d8a21c6',
  safari:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1',
  chromeAndroid:
    'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Mobile Safari/537.36',
  samsung:
    'Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/24.0 Chrome/117.0.0.0 Mobile Safari/537.36',
};

describe('detectInAppBrowser', () => {
  it.each([
    ['zaloIos', 'zalo'],
    ['zaloAndroid', 'zalo'],
    ['facebookIos', 'facebook'],
    ['facebookAndroid', 'facebook'],
    ['messengerIos', 'messenger'],
    ['instagram', 'instagram'],
    ['tiktok', 'tiktok'],
  ] as const)('detects %s', (key, expected) => {
    expect(detectInAppBrowser(UA[key])).toBe(expected);
  });

  it.each(['safari', 'chromeAndroid', 'samsung'] as const)('leaves real browser %s alone', (key) => {
    expect(detectInAppBrowser(UA[key])).toBeNull();
  });
});

describe('isLowEndDevice', () => {
  it('flags ≤ 4 cores or ≤ 2 GB', () => {
    expect(isLowEndDevice({ hardwareConcurrency: 4, deviceMemory: 8 })).toBe(true);
    expect(isLowEndDevice({ hardwareConcurrency: 8, deviceMemory: 2 })).toBe(true);
    expect(isLowEndDevice({ hardwareConcurrency: 8, deviceMemory: 4 })).toBe(false);
  });
  it('treats unknown values as capable (Safari hides deviceMemory)', () => {
    expect(isLowEndDevice({ hardwareConcurrency: 6 })).toBe(false);
    expect(isLowEndDevice({})).toBe(false);
  });
});
