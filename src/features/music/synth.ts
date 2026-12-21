import { BASS, MELODY, schedule, totalBeats } from './score';
import type { MusicPlayer } from './types';

const BPM = 132;
const LOOP_SECONDS = (totalBeats(MELODY) * 60) / BPM;
const MASTER_GAIN = 0.16;

type AudioContextCtor = typeof AudioContext;

function audioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

/** Soft bell: a sine with two quiet inharmonic partials and an exponential decay. */
function bell(ctx: AudioContext, out: AudioNode, t: number, hz: number, dur: number) {
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(0.5, t + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.35, dur * 1.6));
  env.connect(out);
  for (const [mult, level] of [
    [1, 1],
    [2.01, 0.28],
    [3.98, 0.08],
  ] as const) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = hz * mult;
    g.gain.value = level;
    osc.connect(g).connect(env);
    osc.start(t);
    osc.stop(t + Math.max(0.4, dur * 1.7));
  }
}

function bass(ctx: AudioContext, out: AudioNode, t: number, hz: number, dur: number) {
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
  env.connect(out);
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.value = hz;
  osc.connect(env);
  osc.start(t);
  osc.stop(t + dur);
}

/** Sleigh-bell shake: a short burst of high-passed noise. */
function sleigh(ctx: AudioContext, out: AudioNode, t: number, noise: AudioBuffer, level: number) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 7000;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(level, t + 0.004);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  src.connect(hp).connect(env).connect(out);
  src.start(t);
  src.stop(t + 0.14);
}

/** Loops the placeholder tune with Web Audio. Each loop is scheduled in one go. */
export function createSynthPlayer(): MusicPlayer {
  let ctx: AudioContext | null = null;
  let noise: AudioBuffer | null = null;
  let loopOut: GainNode | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let playing = false;

  const melody = schedule(MELODY, BPM);
  const bassLine = schedule(BASS, BPM);
  const beats = totalBeats(MELODY);

  const scheduleLoop = (start: number) => {
    if (!ctx || !noise) return;
    // A fresh output per loop: stopping just disconnects it, silencing notes already queued.
    const out = ctx.createGain();
    out.gain.value = MASTER_GAIN;
    out.connect(ctx.destination);
    loopOut = out;
    for (const n of melody) bell(ctx, out, start + n.time, n.hz, n.dur);
    for (const n of bassLine) bass(ctx, out, start + n.time, n.hz, n.dur);
    for (let b = 0; b < beats; b++) sleigh(ctx, out, start + (b * 60) / BPM, noise, b % 2 === 0 ? 0.25 : 0.14);
    const next = start + LOOP_SECONDS;
    timer = setTimeout(() => {
      if (playing && ctx) scheduleLoop(next);
    }, Math.max(0, (next - ctx.currentTime - 0.5) * 1000));
  };

  return {
    async play() {
      const Ctor = audioContextCtor();
      if (!Ctor) return false;
      ctx ??= new Ctor();
      if (!noise) {
        noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.2), ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      try {
        await ctx.resume();
      } catch {
        return false;
      }
      if (ctx.state !== 'running') return false;
      if (!playing) {
        playing = true;
        scheduleLoop(ctx.currentTime + 0.08);
      }
      return true;
    },
    stop() {
      playing = false;
      if (timer) clearTimeout(timer);
      timer = null;
      loopOut?.disconnect();
      loopOut = null;
      void ctx?.suspend().catch(() => {});
    },
    dispose() {
      this.stop();
      void ctx?.close().catch(() => {});
      ctx = null;
      noise = null;
    },
  };
}
