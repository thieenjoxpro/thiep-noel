import { describe, expect, it } from 'vitest';
import { BONUS_READY, QUESTIONS } from './answers';
import { isCorrect } from './quiz';

const [owner, gift] = QUESTIONS;
const check = (q: typeof owner, guess: string) => {
  if (!q) throw new Error('missing question');
  return isCorrect(guess, q.keywords);
};

describe('real answers', () => {
  it('the game is on', () => {
    expect(BONUS_READY).toBe(true);
  });

  it.each(['Thiện', 'anh thien', 'Của Thiện chứ ai', 'THIEN'])('owner: "%s" is right', async (g) => {
    expect(await check(owner, g)).toBe(true);
  });

  it.each([
    'Thùng mỳ ly',
    'mì ly',
    'mi li',
    'Mỳ cốc',
    'một thùng mì',
    'mì gói',
    'mì tôm Hảo Hảo',
    'Omachi',
    'đồ ăn liền',
    'mì ăn liền',
    'cup noodles',
    'chắc là mỳ 3 miền',
  ])('gift: "%s" is right', async (g) => {
    expect(await check(gift, g)).toBe(true);
  });

  it.each(['mỹ phẩm', 'mì chính', 'bánh kẹo', 'cái ly', 'ly sứ', 'bình giữ nhiệt', 'son môi', 'thùng bia', 'mít'])(
    'gift: "%s" is wrong',
    async (g) => {
      expect(await check(gift, g)).toBe(false);
    },
  );
});
