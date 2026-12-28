import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Howl } from 'howler';
import type { GameEvent, GameEventType } from '../engine/types';

type SfxKey = 'move' | 'capture' | 'active' | 'ult' | 'shield-break' | 'check' | 'checkmate';

const SFX_FILES: Record<SfxKey, string> = {
  move: '/assets/sfx/move.wav',
  capture: '/assets/sfx/capture.wav',
  active: '/assets/sfx/active.wav',
  ult: '/assets/sfx/ult.wav',
  'shield-break': '/assets/sfx/shield-break.wav',
  check: '/assets/sfx/check.wav',
  checkmate: '/assets/sfx/checkmate.wav',
};

let bank: Partial<Record<SfxKey, Howl>> | null = null;

function getBank(): Partial<Record<SfxKey, Howl>> {
  if (typeof window === 'undefined') return {};
  if (!bank) {
    bank = {};
    (Object.keys(SFX_FILES) as SfxKey[]).forEach((key) => {
      bank![key] = new Howl({
        src: [SFX_FILES[key]],
        preload: true,
        volume: key === 'ult' || key === 'capture' ? 0.85 : 0.72,
      });
    });
  }
  return bank;
}

function playKey(key: SfxKey) {
  const howl = getBank()[key];
  if (howl) howl.play();
}

async function triggerHaptic(style: ImpactStyle) {
  try {
    await Haptics.impact({ style });
  } catch {
    // Ignore on web browsers without Capacitor native shell
  }
}

const EVENT_TO_SFX: Partial<Record<GameEventType, SfxKey>> = {
  move: 'move',
  capture: 'capture',
  active: 'active',
  ult: 'ult',
  'shield-break': 'shield-break',
  stun: 'shield-break',
  push: 'move',
  check: 'check',
  checkmate: 'checkmate',
};

export function playEventsFeedback(events: GameEvent[], muted: boolean): void {
  if (muted || events.length === 0) return;

  for (const ev of events) {
    const key = EVENT_TO_SFX[ev.type];
    if (key) playKey(key);

    if (ev.type === 'ult' || ev.type === 'checkmate') {
      void triggerHaptic(ImpactStyle.Heavy);
    } else if (ev.type === 'capture' || ev.type === 'shield-break') {
      void triggerHaptic(ImpactStyle.Medium);
    } else if (ev.type === 'active') {
      void triggerHaptic(ImpactStyle.Light);
    }
  }
}
