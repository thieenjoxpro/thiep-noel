export interface Fortune {
  no: string;
  rank: string;
  health: string;
  money: string;
  work: string;
  joy: string;
  wish: string;
}

/** Copy from the design ("5. Lắc quẻ 2027"), verbatim. */
export const FORTUNES: readonly Fortune[] = [
  { no: '08', rank: 'Đại cát', health: 'Khoẻ như tuần lộc kéo xe', money: 'Vào nhiều hơn ra', work: 'Deadline tự né bạn', joy: 'Ngày nào cũng có trà sữa', wish: 'Năm 2027 việc gì cũng suôn, ai gặp cũng thương.' },
  { no: '03', rank: 'Thượng cát', health: 'Ngủ đủ, dậy không cần báo thức', money: 'Ví dày như áo ông già Noel', work: 'Họp ngắn, chốt nhanh', joy: 'Tết được nghỉ đủ ngày', wish: 'Cười nhiều hơn năm 2026 ít nhất gấp đôi.' },
  { no: '12', rank: 'Đại cát', health: 'Dẻo dai như người tuyết không tan', money: 'Thưởng Tết làm bạn bất ngờ', work: 'File gửi một lần là đúng', joy: 'Đi du lịch ít nhất một chuyến', wish: 'Muốn gì được nấy, trừ tăng cân.' },
  { no: '21', rank: 'Cát', health: 'Ăn Tết thả ga không lên cân', money: 'Lì xì nhận nhiều hơn phát', work: 'Tuần nào cũng được khen', joy: 'Gặp toàn người dễ thương', wish: 'Một năm bình an, đủ đầy và nhẹ nhàng.' },
  { no: '27', rank: 'Thượng cát', health: 'Cả năm không cảm cúm', money: 'Săn sale lần nào trúng lần đó', work: 'Không có email lúc 10 giờ tối', joy: 'Sáng nào cũng có người rủ ăn', wish: 'Việc nhẹ, lương đều, tình cảm ấm.' },
];

/** A random fortune index, never the same as `prev` twice in a row. `rnd` returns [0, 1). */
export function drawFortune(prev: number | undefined, rnd: () => number = Math.random, n = FORTUNES.length): number {
  if (n <= 1) return 0;
  if (prev === undefined || prev < 0 || prev >= n) return Math.min(n - 1, Math.floor(rnd() * n));
  // Pick among the other n − 1 and skip over prev.
  const i = Math.min(n - 2, Math.floor(rnd() * (n - 1)));
  return i >= prev ? i + 1 : i;
}
