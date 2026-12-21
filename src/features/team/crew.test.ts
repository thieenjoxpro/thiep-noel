import { CREW, GIFT_PHOTOS, member, photoSrc, TEAM_PHOTOS } from './crew';

describe('team photos', () => {
  it('numbers map to zero-padded files', () => {
    expect(photoSrc(0)).toBe('/team/00.webp');
    expect(photoSrc(7)).toBe('/team/07.webp');
    expect(photoSrc(20)).toBe('/team/20.webp');
  });

  it('has no duplicate numbers and the gift faces are on the team', () => {
    expect(new Set(TEAM_PHOTOS).size).toBe(TEAM_PHOTOS.length);
    for (const n of GIFT_PHOTOS) expect(TEAM_PHOTOS).toContain(n);
  });

  it('builds one member per photo, in order', () => {
    expect(CREW.map((m) => m.no)).toEqual([...TEAM_PHOTOS]);
    expect(new Set(CREW.map((m) => m.id)).size).toBe(CREW.length);
  });

  it('keeps every member inside the crowd area, bigger at the front', () => {
    for (let slot = 0; slot < 60; slot++) {
      const m = member(slot, slot);
      expect(m.x).toBeGreaterThanOrEqual(0);
      expect(m.x).toBeLessThanOrEqual(320);
      expect(m.y).toBeGreaterThanOrEqual(0);
      expect(m.y).toBeLessThanOrEqual(300);
      expect(m.k).toBeGreaterThanOrEqual(0.62);
      expect(m.k).toBeLessThanOrEqual(1);
      expect(m.dur).toBeGreaterThan(3);
    }
    const [back, front] = [member(0, 0), member(1, 1)].sort((a, b) => a.y - b.y);
    expect(back && front && back.k <= front.k && back.z <= front.z).toBe(true);
  });

  it('is deterministic', () => {
    expect(member(5, 3)).toEqual(member(5, 3));
  });
});
