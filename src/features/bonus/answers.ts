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
    // 40 keywords: cup noodles in every spelling (mì/mỳ, ly/cốc/hộp/thùng), instant noodles in
    // general, Vietnamese cup-noodle brands and English words. Not "mì"/"mỳ" alone: "mỹ phẩm" and
    // "mì chính" would match. The plain-text list is kept out of the repository on purpose.
    keywords: [
      '859f877f85b52bfbd11c4567d0289bcc68f0521aff0ad9c05e530ab7c48d05c0',
      'e08e34434dd6dccac3a6546e8b370f1caab43e84c3891c23d502c492d7da82b6',
      '305b8336d92fa204d968c91c0e02275ed6b4cfbb7f3d901c260bbe460eb5f2a1',
      'dc7fb9fbc6cb21b6c7bbcacf596f0e2172470ac71d1531f57268ffe797c6696d',
      '06478450cf9ab5cb4f636471438fbbd67ab461e2582ceba1a712907dd898e930',
      '951a0fcc28cc51f0746e75598581a394be633c8187fcbfe1118f675ac4dc846b',
      '1f1736dc0cc18f20761673260a6e179f49a6ea3922b28678ab41f39cfb585ee7',
      '057a10bb02b7f1758c412d71449b16a3fc9e0c1456af4c9ae2877043669aa59e',
      '7802daf3c395ea93fe38dc849147122347dc43e5d40fda0a1010e934e9b219e9',
      'f6d53abe9aad3efe2727f7d3713898842099c5381632ec24404245b6fa7789ee',
      'c63f9322dd4335088d3ccff1d8bf164f7382c9d6d65c53ba4c8972c4f05cb7b6',
      'e04013a609f8e920585d42e225a0b51f15db781e9c2236c3fe8c56f610c89f8c',
      '6b8fce4cbde165944041efad8499fc8057127d6a2c593a4f548ffaad1260de30',
      'a3610a6b7f3a18bf419ac30b7ed1c9a013ef0ff253e2388c867476141cb181d9',
      '6fde26c21711ca247be22cf918c4a4b8b92212df010443922553745aba731c02',
      '8fb5b942b07f9bccfa0af34e833e49f7b19f4df231381d1d33f958d1e1c4a8bb',
      '92760a1ee74ed0fc17254b0cf46d99bfa6bd30e405ea01083918e6fbe96a6d65',
      '04add253a77c7235c5471c4d9a308d0ea7d0eaa638ab5acf466842207d0035e8',
      '42ff726a473ac40c1d43e0be8c417491c74d27120ab183f267a132c01f33b30f',
      '1bf0767fc79f51ec38b018d9053f177a8003fd00ced5ae59312d87e0a0fd548b',
      '7b0ee54706ce6f94ebccdc78bcf869ae42a7c0480ced95282fbee4c93467ce15',
      '6e2cd9bfd5c41ed786b65442697c175ee48470e0e7e790d2d59b7ae96dfc4801',
      'b8a66c63abef80ca2788e095bcc5ff3e38d8a87ece576c8a0764bfef01d1e068',
      '16cadec0bd64c8ca03f74513be9df9dd26892b5c2768a1668323ea4974cdbbf9',
      '53d1900a6935093191367c4546c9aade4dba293bd6dc5293a862f5c197e132d7',
      '89808b8d9962c955d638732869a18152ab04103dfc9ee38706a100e707ebe02a',
      'b3cc2463698e8166fb5dd2cf93bcaccf22799ae082c3ac3c263fb3e1a15bbc1b',
      '8d456603c5d11e77d1b6b4801dfabb6330cc25677f53f528563a052ee5dd92c6',
      '774cdf08f6a80fc9dded9eea9e0937f9a1a89e34f448ab28d8930cc17fef803c',
      '5db2380c274a08638f5b651b727f8b96ae7f29645f29a554a026433f58392a1c',
      '5cf845f7e4e5730bd98650ccc2ae680203056e0523cb9b4239ff635314a05092',
      '3b06285b53252deb49536db7cf01f5d69bd59f8c6d22a19aeb841df37dafe25f',
      '889e6e7d0225333b5af7036b40697973990c644ca531496676783552517b9593',
      '6a3556786781e70d31b2885e19f108eddff3248a36639b7e2c88aab7429ac71c',
      'd78dd98245617c06e611d2e32d7c1843fcd274cebb6ddd2af492a22b350b4b0c',
      'cd30151334076e44c30dc731baeda8cc0523067812a93817ae211e3972a2b422',
      '49742b4b8dd3a7ff2a2a32410e34f55a57d09a2327edb26d726a30e400960966',
      '838f8d9acc45bd36e3213c47c3222e644f44c959fa370bbfa6df46b171c02f0c',
      'd391fdaaefcafd898beb64beb6f29ebeaaa636f9dc7350fc1256726aa60a94f9',
      'd8472e7f4f470b142075ada25acd85415ae9c7dfab273b21c696461e12b772d8',
    ],
  },
];

/** The game only shows once every question has an answer. */
export const BONUS_READY = QUESTIONS.every((q) => q.keywords.length > 0);
