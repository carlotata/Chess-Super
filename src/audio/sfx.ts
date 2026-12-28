import { Haptics, ImpactStyle } from '@capacitor/haptics';
import type { GameEvent } from '../engine/types';

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (!noiseBuffer) {
    const length = Math.floor(ctx.sampleRate * 0.2);
    noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return noiseBuffer;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.16,
  slideTo?: number,
  delay = 0,
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
  }
  gain.gain.setValueAtTime(0.0008, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function playNoiseBurst(duration: number, filterFreq: number, gainPeak = 0.12, delay = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, start);
  filter.Q.setValueAtTime(1.8, start);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainPeak, start);
  gain.gain.exponentialRampToValueAtTime(0.0008, start + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(start);
  src.stop(start + duration + 0.02);
}

async function triggerHaptic(style: ImpactStyle) {
  try {
    await Haptics.impact({ style });
  } catch {
    // Ignore on web browsers without Capacitor native shell
  }
}

export function playEventsFeedback(events: GameEvent[], muted: boolean): void {
  if (muted || events.length === 0) return;

  for (const ev of events) {
    switch (ev.type) {
      case 'move':
        // Crisp wooden chess thud
        playTone(175, 0.065, 'triangle', 0.18, 92);
        playNoiseBurst(0.04, 900, 0.08);
        break;
      case 'capture':
        // Heavy tactical impact + crunch
        playTone(135, 0.14, 'sawtooth', 0.22, 48);
        playNoiseBurst(0.09, 1400, 0.16);
        void triggerHaptic(ImpactStyle.Medium);
        break;
      case 'active':
        // Rising cyan energy pulse
        playTone(360, 0.16, 'sine', 0.16, 780);
        playTone(540, 0.14, 'triangle', 0.1, 1080, 0.03);
        void triggerHaptic(ImpactStyle.Light);
        break;
      case 'ult':
        // Sub-bass drop + gold power chord
        playTone(120, 0.42, 'sawtooth', 0.26, 36);
        playNoiseBurst(0.18, 600, 0.18);
        playTone(440, 0.26, 'triangle', 0.14, 660, 0.05);
        playTone(660, 0.3, 'triangle', 0.14, 880, 0.09);
        void triggerHaptic(ImpactStyle.Heavy);
        break;
      case 'shield-break':
        // Crystalline shatter
        playTone(1240, 0.12, 'square', 0.12, 420);
        playNoiseBurst(0.11, 3200, 0.14);
        break;
      case 'stun':
        playTone(260, 0.12, 'square', 0.1, 180);
        break;
      case 'push':
        playTone(210, 0.1, 'triangle', 0.14, 110);
        break;
      case 'check':
        playTone(587, 0.12, 'square', 0.12, 523);
        playTone(784, 0.14, 'square', 0.1, 698, 0.08);
        break;
      case 'checkmate':
        playTone(392, 0.18, 'triangle', 0.18, 392);
        playTone(523, 0.2, 'triangle', 0.18, 523, 0.12);
        playTone(659, 0.38, 'triangle', 0.22, 784, 0.24);
        void triggerHaptic(ImpactStyle.Heavy);
        break;
      default:
        break;
    }
  }
}
