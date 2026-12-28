import { Haptics, ImpactStyle } from '@capacitor/haptics';
import type { GameEvent } from '../engine/types';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'triangle', gainPeak = 0.16, slideTo?: number) {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
  }
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration + 0.02);
}

async function triggerHaptic(style: ImpactStyle) {
  try {
    await Haptics.impact({ style });
  } catch {
    // Web fallback: ignore when not running in Capacitor native shell
  }
}

export function playEventsFeedback(events: GameEvent[], muted: boolean): void {
  if (muted || events.length === 0) return;

  for (const ev of events) {
    switch (ev.type) {
      case 'move':
        playTone(190, 0.08, 'triangle', 0.14, 120);
        break;
      case 'capture':
        playTone(150, 0.14, 'sawtooth', 0.2, 65);
        void triggerHaptic(ImpactStyle.Medium);
        break;
      case 'active':
        playTone(420, 0.18, 'sine', 0.18, 760);
        void triggerHaptic(ImpactStyle.Light);
        break;
      case 'ult':
        playTone(110, 0.38, 'sawtooth', 0.25, 42);
        setTimeout(() => playTone(660, 0.22, 'triangle', 0.16, 980), 60);
        void triggerHaptic(ImpactStyle.Heavy);
        break;
      case 'shield-break':
        playTone(880, 0.15, 'square', 0.12, 320);
        break;
      case 'check':
        playTone(540, 0.16, 'square', 0.14, 480);
        break;
      case 'checkmate':
        playTone(330, 0.18, 'triangle', 0.2, 660);
        setTimeout(() => playTone(660, 0.35, 'triangle', 0.22, 880), 140);
        void triggerHaptic(ImpactStyle.Heavy);
        break;
      default:
        break;
    }
  }
}
