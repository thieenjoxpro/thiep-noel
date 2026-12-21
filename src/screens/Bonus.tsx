import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useFlow } from '../app/store';
import { Button } from '../components/Button';
import { ArrowRightIcon } from '../components/icons';
import { Screen } from '../components/Screen';
import { Garland } from '../decor/Garland';
import { Moon } from '../decor/Moon';
import { Snowfall } from '../decor/Snowfall';
import { SwingingSanta } from '../decor/SwingingSanta';
import { QUESTIONS } from '../features/bonus/answers';
import {
  type BonusState,
  isCorrect,
  loadBonus,
  MAX_TRIES,
  pickPartner,
  saveBonus,
  verdict,
  wheelRotation,
} from '../features/bonus/quiz';
import { prefetchModelFiles } from '../features/face/vision';
import { CREW } from '../features/team/crew';
import { useReducedMotion } from '../lib/motion';
import { Honor } from './Honor';

const SPIN_MS = 5000;
const WHEEL_COLORS = ['#D4252F', '#F2C14E', '#1D6B46', '#FFF8EC'] as const;
function Title({ children }: { children: string }) {
  return <h1 className="title-script mb-2 mt-0 text-[34px] leading-[1.3] short:text-[30px]">{children}</h1>;
}

function Offer({ onPlay, onSkip }: { onPlay(): void; onSkip(): void }) {
  return (
    <>
      <div className="text-center">
        <Title>Khoan đã!</Title>
        <p className="balance m-0 text-[17px] leading-[1.6] text-mist-200">
          Bạn có muốn nhận thêm 1 phần quà bằng cách trả lời câu hỏi đơn giản? Nếu thất bại phần thưởng sẽ bị chia đôi
          với người quay trúng tại vòng quay may mắn tiếp theo chứ?
        </p>
      </div>
      <div className="min-h-6 flex-1" />
      <div className="flex flex-col gap-3">
        <Button onClick={onPlay}>Chơi luôn</Button>
        <Button variant="secondary" onClick={onSkip}>
          Sống an phận
        </Button>
      </div>
    </>
  );
}

/** `count` inputs on one page and one button. Nothing here ever says whether an answer is right. */
function Ask({
  question,
  note,
  count = 1,
  submitLabel,
  onSubmit,
}: {
  question: number;
  note: string;
  /** How many guesses fit on the page; they are all sent with one tap. */
  count?: number;
  submitLabel: string;
  onSubmit(ok: boolean): void;
}) {
  const q = QUESTIONS[question];
  const [guesses, setGuesses] = useState(() => Array.from({ length: count }, (_, n) => ({ id: `guess${n}`, text: '' })));
  const [checking, setChecking] = useState(false);
  const filled = guesses.map((g) => g.text).filter((t) => t.trim());

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!q || filled.length === 0 || checking) return;
    setChecking(true);
    const results = await Promise.all(filled.map((g) => isCorrect(g, q.keywords)));
    setChecking(false);
    onSubmit(results.some(Boolean));
  };

  if (!q) return null;
  return (
    <form className="flex flex-1 flex-col" onSubmit={(e) => void submit(e)}>
      <div className="text-[13px] font-semibold text-gold-400">
        Câu {question + 1}/{QUESTIONS.length}
      </div>
      <h1 className="mb-0 mt-2 text-[26px] font-bold leading-[1.3]">{q.prompt}</h1>
      <div className="mt-5 flex flex-col gap-3 short:gap-2">
        {guesses.map((g, i) => (
          <input
            key={g.id}
            aria-label={count > 1 ? `${q.prompt} (lần ${i + 1}/${count})` : q.prompt}
            value={g.text}
            onChange={(e) => setGuesses((all) => all.map((x) => (x.id === g.id ? { ...x, text: e.target.value } : x)))}
            placeholder={count > 1 ? `Lần ${i + 1}: ${q.placeholder}` : q.placeholder}
            autoComplete="off"
            enterKeyHint={i === count - 1 ? 'done' : 'next'}
            className="h-[56px] w-full rounded-2xl border-[1.5px] border-[rgba(242,193,78,.7)] bg-[rgba(255,255,255,.08)] px-4 text-[17px] text-cream-50 placeholder:text-[rgba(217,225,232,.6)] focus:outline-none focus-visible:border-gold-400 short:h-[50px]"
          />
        ))}
      </div>
      <p aria-live="polite" className="balance mb-0 mt-3 min-h-[22px] text-sm font-semibold text-mist-200">
        {note}
      </p>
      <div className="min-h-6 flex-1" />
      <Button type="submit" disabled={filled.length === 0 || checking} iconAfter={<ArrowRightIcon size={20} />}>
        {submitLabel}
      </Button>
    </form>
  );
}

/** The player has locked in guesses; now they open the real gift and come back for the verdict. */
function Reveal({ onNext }: { onNext(): void }) {
  return (
    <>
      <div className="text-center">
        <Title>Đã chốt đáp án!</Title>
        <p className="balance m-0 text-[17px] leading-[1.6] text-mist-200">
          Mình đã ghi lại đáp án của bạn nhưng chưa bật mí đâu nhé.
        </p>
        <div className="mt-6 rounded-[20px] bg-cream-50 px-5 py-5 text-[#1F2A37] shadow-[0_16px_40px_rgba(0,0,0,.35)]">
          <div className="text-[40px] leading-none" aria-hidden="true">
            🎁
          </div>
          <div className="mt-2 text-xl font-bold text-red-700">Giờ hãy mở quà ra xem!</div>
          <p className="balance mb-0 mt-2 text-[15px] leading-normal">
            Mở món quà thật trên tay bạn, xem bên trong là gì, rồi bấm Tiếp tục để kiểm tra kết quả.
          </p>
        </div>
      </div>
      <div className="min-h-6 flex-1" />
      <Button onClick={onNext} iconAfter={<ArrowRightIcon size={20} />}>
        Tiếp tục
      </Button>
    </>
  );
}

function Wheel({ partner, onSpun, onNext }: { partner?: number; onSpun(i: number): void; onNext(): void }) {
  const reduced = useReducedMotion();
  const n = CREW.length;
  const [target, setTarget] = useState<number | null>(null);
  const [rotation, setRotation] = useState(partner === undefined ? 0 : wheelRotation(partner, n, 0));
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const seg = 360 / n;
  const landed = partner !== undefined;
  const spinning = target !== null && !landed;
  const chosen = landed ? CREW[partner] : undefined;

  const spin = () => {
    if (spinning || landed) return;
    const i = pickPartner(n);
    setTarget(i);
    setRotation(wheelRotation(i, n));
    // Saved only once the wheel stops, so the reveal is not spoiled.
    timer.current = window.setTimeout(() => onSpun(i), reduced ? 0 : SPIN_MS);
  };

  const gradient = `conic-gradient(${Array.from(
    { length: n },
    (_, i) => `${WHEEL_COLORS[i % WHEEL_COLORS.length]} ${i * seg}deg ${(i + 1) * seg}deg`,
  ).join(', ')})`;

  return (
    <>
      <div className="text-center">
        <Title>{landed ? 'Chia đôi nha!' : 'Tiếc ghê!'}</Title>
        <p aria-live="polite" className="balance m-0 text-base leading-[1.55] text-mist-200">
          {landed
            ? 'Phần thưởng sẽ chia đôi với người này nhé!'
            : 'Ẹc ẹc, trả lời trớt quớt hết rồi, bây giờ bấm quay vòng quay để chọn người sẽ chia đôi phần thưởng của bạn.'}
        </p>
      </div>

      <div className="relative mx-auto mt-6 h-[280px] w-[280px] flex-none short:mt-2 short:h-[214px] short:w-[214px]">
        <div
          data-testid="wheel"
          className="absolute inset-0 rounded-full border-[6px] border-gold-400 shadow-[0_0_40px_rgba(242,193,78,.25)]"
          style={{
            background: gradient,
            transform: `rotate(${rotation}deg)`,
            transition: spinning && !reduced ? `transform ${SPIN_MS}ms cubic-bezier(.17,.67,.12,1)` : 'none',
          }}
        >
          {CREW.map((m, i) => {
            const a = ((i + 0.5) * seg * Math.PI) / 180;
            return (
              <img
                key={m.id}
                src={m.src}
                alt=""
                className="absolute h-[13%] w-[13%] rounded-full border-2 border-cream-50 object-cover"
                style={{
                  left: `${50 + 38 * Math.sin(a) - 6.5}%`,
                  top: `${50 - 38 * Math.cos(a) - 6.5}%`,
                  transform: `rotate(${(i + 0.5) * seg}deg)`,
                }}
              />
            );
          })}
        </div>
        <div className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-gold-400 bg-night-900" />
        <svg aria-hidden="true" viewBox="0 0 30 30" width="30" height="30" className="absolute left-1/2 top-[-14px] -translate-x-1/2">
          <path d="M3 2 H27 L15 26 Z" fill="#FFF8EC" stroke="#C99A2E" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>

      {chosen && (
        <div className="mt-5 flex items-center justify-center gap-3 short:mt-3">
          <img src={chosen.src} alt="Người được chọn" className="h-16 w-16 rounded-full border-[3px] border-gold-400 object-cover" />
          <span className="text-lg font-bold text-gold-400">Người may mắn!</span>
        </div>
      )}

      <div className="min-h-6 flex-1" />
      {landed ? (
        <Button onClick={onNext} iconAfter={<ArrowRightIcon size={20} />}>
          Tiếp tục
        </Button>
      ) : (
        <Button onClick={spin} disabled={spinning}>
          {spinning ? 'Đang quay…' : 'Quay'}
        </Button>
      )}
    </>
  );
}

/**
 * Optional bonus game, played after the photo is sent: guess who owns the gift
 * (one guess) and what is in it (three guesses on one page), with no feedback; open the real
 * gift, continue, and only then get the verdict. Right = the honour screen,
 * wrong = the wheel picks a colleague to split the reward with. The progress is
 * remembered on this device (a few booleans, never the photo).
 */
export function Bonus() {
  const go = useFlow((s) => s.go);
  const [state, setState] = useState<BonusState>(() => loadBonus());
  useEffect(() => prefetchModelFiles(), []);

  const update = (next: BonusState) => {
    setState(next);
    saveBonus(next);
  };
  const toGift = () => go('welcome');

  // Chose "Sống an phận" earlier: straight to the gift.
  useEffect(() => {
    if (state.phase === 'skipped') go('welcome');
  }, [state.phase, go]);

  if (state.phase === 'won') return <Honor onNext={toGift} />;

  return (
    <Screen label="Trò chơi nhận thêm quà">
      <Moon />
      <Snowfall count={24} seed={7} />
      <Garland />
      <SwingingSanta size="sm" className="left-[26px]" />
      <div className="relative z-10 flex flex-1 flex-col px-6 pb-[calc(28px+var(--safe-bottom))] pt-[calc(150px+var(--safe-top))] short:pb-[calc(16px+var(--safe-bottom))] short:pt-[calc(130px+var(--safe-top))]">
        {state.phase === 'offer' && (
          <Offer onPlay={() => update({ phase: 'owner' })} onSkip={() => update({ phase: 'skipped' })} />
        )}
        {state.phase === 'owner' && (
          <Ask
            key="owner"
            question={0}
            note="Chỉ được đoán 1 lần duy nhất, nghĩ kỹ rồi hãy gửi nhé."
            submitLabel="Chốt đáp án"
            onSubmit={(ok) => update({ phase: 'gift', ownerOk: ok })}
          />
        )}
        {state.phase === 'gift' && (
          <Ask
            key="gift"
            question={1}
            count={MAX_TRIES}
            note={`Bạn có ${MAX_TRIES} lượt đoán, điền một hay đủ cả ${MAX_TRIES} ô đều được. Mình chưa báo đúng sai đâu.`}
            submitLabel="Chốt đáp án"
            onSubmit={(hit) => update({ phase: 'reveal', ownerOk: state.ownerOk, hit })}
          />
        )}
        {state.phase === 'reveal' && (
          <Reveal onNext={() => update(verdict(state) === 'won' ? { phase: 'won' } : { phase: 'lost' })} />
        )}
        {state.phase === 'lost' && (
          <Wheel partner={state.partner} onSpun={(i) => update({ phase: 'lost', partner: i })} onNext={toGift} />
        )}
      </div>
    </Screen>
  );
}
