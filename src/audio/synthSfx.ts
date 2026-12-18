import Settings from "../settings";

export type SynthSfxKind =
  | "jump"
  | "doubleJump"
  | "land"
  | "death"
  | "slash"
  | "wave"
  | "nova"
  | "hit"
  | "kill"
  | "hurt"
  | "shieldBreak"
  | "pickup"
  | "stageUp";

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === "undefined") return null;
    if (sharedCtx) {
      if (sharedCtx.state === "suspended") {
        void sharedCtx.resume().catch(() => {});
      }
      return sharedCtx;
    }
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    sharedCtx = new Ctor();
    return sharedCtx;
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  startOffset: number,
  duration: number,
  freqStart: number,
  freqEnd: number,
  gainPeak: number,
  type: OscillatorType,
): void {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(20, freqStart), now);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(20, freqEnd),
    now + duration,
  );
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.015, duration * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

function playFilteredNoise(
  ctx: AudioContext,
  startOffset: number,
  duration: number,
  cutoffHz: number,
  gainPeak: number,
): void {
  const now = ctx.currentTime + startOffset;
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(cutoffHz, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainPeak, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + duration + 0.01);
}

export function playSynthSfx(kind: SynthSfxKind): void {
  const vol = Settings.load().sfxVolume;
  if (vol <= 0) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  const v = Math.min(1, Math.max(0, vol)) * 0.24;

  try {
    switch (kind) {
      case "jump":
        playTone(ctx, 0, 0.11, 240, 560, v * 0.72, "triangle");
        playTone(ctx, 0.01, 0.09, 480, 740, v * 0.35, "sine");
        break;
      case "doubleJump":
        playTone(ctx, 0, 0.12, 420, 880, v * 0.68, "triangle");
        playTone(ctx, 0.02, 0.12, 660, 1180, v * 0.45, "sine");
        break;
      case "land":
        playTone(ctx, 0, 0.065, 135, 52, v * 0.6, "triangle");
        playFilteredNoise(ctx, 0, 0.045, 520, v * 0.35);
        break;
      case "death":
        playTone(ctx, 0, 0.14, 392, 294, v * 0.75, "sawtooth");
        playTone(ctx, 0.12, 0.16, 294, 220, v * 0.72, "triangle");
        playTone(ctx, 0.25, 0.28, 220, 98, v * 0.85, "sawtooth");
        break;
      case "slash":
        playTone(ctx, 0, 0.11, 660, 170, v * 0.85, "sawtooth");
        playTone(ctx, 0.01, 0.09, 320, 110, v * 0.65, "triangle");
        break;
      case "wave":
        playTone(ctx, 0, 0.18, 420, 920, v * 0.7, "triangle");
        playTone(ctx, 0.04, 0.16, 680, 480, v * 0.5, "sine");
        break;
      case "nova":
        playTone(ctx, 0, 0.35, 220, 880, v * 0.75, "sawtooth");
        playTone(ctx, 0.04, 0.36, 440, 1100, v * 0.65, "triangle");
        playTone(ctx, 0.09, 0.32, 660, 1320, v * 0.55, "sine");
        break;
      case "hit":
        playTone(ctx, 0, 0.08, 220, 85, v * 0.85, "square");
        break;
      case "kill":
        playTone(ctx, 0, 0.08, 480, 720, v * 0.7, "triangle");
        playTone(ctx, 0.06, 0.1, 720, 1046, v * 0.65, "sine");
        break;
      case "hurt":
        playTone(ctx, 0, 0.2, 190, 68, v * 0.95, "sawtooth");
        break;
      case "shieldBreak":
        playTone(ctx, 0, 0.08, 960, 520, v * 0.7, "triangle");
        playTone(ctx, 0.07, 0.14, 520, 220, v * 0.65, "sawtooth");
        break;
      case "pickup":
        playTone(ctx, 0, 0.08, 587, 659, v * 0.65, "sine");
        playTone(ctx, 0.06, 0.1, 784, 1046, v * 0.7, "triangle");
        break;
      case "stageUp":
        playTone(ctx, 0, 0.1, 523, 523, v * 0.6, "triangle");
        playTone(ctx, 0.09, 0.1, 659, 659, v * 0.6, "triangle");
        playTone(ctx, 0.18, 0.22, 784, 1046, v * 0.75, "sine");
        break;
    }
  } catch {
    // Ignore audio context edge errors silently.
  }
}
