/**
 * Accepted answers for the bonus quiz, as SHA-256 hashes of normalised keywords
 * (see `normalize` in quiz.ts: lowercase, no diacritics, single spaces). A guess
 * is right when any 1–3 word phrase in it hashes to one of these.
 *
 * To add a keyword:
 *   node -e "const s=process.argv[1].normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();console.log(s, require('crypto').createHash('sha256').update(s).digest('hex'))" "bình giữ nhiệt"
 *
 * Hashing only keeps the answers from being read at a glance in the shipped
 * JavaScript; a determined player could still brute-force short keywords.
 */

export interface Question {
  id: string;
  prompt: string;
  placeholder: string;
  keywords: readonly string[];
}

export const QUESTIONS: readonly Question[] = [
  {
    id: 'owner',
    prompt: 'Món quà bạn đang cầm là của ai?',
    placeholder: 'Nhập tên chủ món quà',
    // "thien"
    keywords: ['c646ba5feefe17ab9fa629e09d8d05380be1c12ecbd7f0322838713747595ab7'],
  },
  {
    id: 'gift',
    prompt: 'Đoán xem trong hộp quà là gì?',
    placeholder: 'Nhập món quà bạn đoán',
    // TODO: the real gift is not known yet. While this is empty the bonus game is hidden.
    keywords: [],
  },
];

/** The game only shows once every question has an answer. */
export const BONUS_READY = QUESTIONS.every((q) => q.keywords.length > 0);
