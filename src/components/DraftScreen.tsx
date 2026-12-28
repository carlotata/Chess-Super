import { Check, Flame, Shield, Sparkles, Swords, Zap } from 'lucide-react';
import { PIECE_ARCHETYPES } from '../engine/loadouts';
import type { PieceType } from '../engine/types';
import { useGameStore } from '../store/gameStore';

const PIECE_ORDER: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];
const PIECE_NAMES: Record<PieceType, string> = {
  p: 'Pawn',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King',
};
const GLYPHS: Record<PieceType, string> = {
  p: '♙',
  n: '♘',
  b: '♗',
  r: '♖',
  q: '♕',
  k: '♔',
};

export function DraftScreen() {
  const loadout = useGameStore((s) => s.loadout);
  const opponent = useGameStore((s) => s.opponent);
  const mode = useGameStore((s) => s.mode);
  const setLoadoutChoice = useGameStore((s) => s.setLoadoutChoice);
  const launchDraftedMatch = useGameStore((s) => s.launchDraftedMatch);
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      {/* Draft Header */}
      <div className="rounded-3xl bg-[#1A1F2B] border border-[#FFB703]/40 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-[#FFB703]">
            <Sparkles className="w-3.5 h-3.5" /> Pre-Match Superpower Draft • {mode.toUpperCase()}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Draft Your Squad vs. <span className="text-[#00E5FF]">{opponent.name}</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Choose each piece&apos;s superpower archetype before entering the 3D/2.5D arena.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setScreen('hub')}
            className="px-4 py-2.5 rounded-xl bg-[#12151C] border border-slate-700 text-xs font-bold text-slate-300 hover:border-slate-500 cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={launchDraftedMatch}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#FFB703] text-slate-950 font-black text-sm hover:brightness-110 transition cursor-pointer shadow-lg shadow-[#FFB703]/20"
          >
            <Swords className="w-4 h-4" /> LOCK IN &amp; PLAY
          </button>
        </div>
      </div>

      {/* 6-Piece Archetype Picker Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PIECE_ORDER.map((type) => {
          const choices = PIECE_ARCHETYPES[type];
          const selectedId = loadout[type];
          return (
            <div
              key={type}
              className="rounded-2xl bg-[#1A1F2B] border border-slate-800 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-black text-white text-base">{PIECE_NAMES[type]}</span>
                <span className="w-9 h-9 rounded-lg bg-[#12151C] border border-slate-700 flex items-center justify-center text-2xl">
                  {GLYPHS[type]}
                </span>
              </div>

              <div className="space-y-2">
                {choices.map((arch) => {
                  const active = selectedId === arch.id;
                  return (
                    <button
                      key={arch.id}
                      onClick={() => setLoadoutChoice(type, arch.id)}
                      className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                        active
                          ? 'bg-[#12151C] border-[#FFB703] ring-1 ring-[#FFB703]/40'
                          : 'bg-[#12151C]/60 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-sm text-white flex items-center gap-1.5">
                          {arch.name}
                          <span
                            className="text-[10px] px-1.5 py-0.5 rounded font-black uppercase"
                            style={{ backgroundColor: `${arch.accent}22`, color: arch.accent }}
                          >
                            {arch.tag}
                          </span>
                        </span>
                        {active && <Check className="w-4 h-4 text-[#FFB703]" />}
                      </div>
                      <div className="space-y-0.5 text-[11px] text-slate-400">
                        <div className="flex items-center gap-1">
                          <Shield className="w-3 h-3 text-slate-400 shrink-0" /> {arch.passiveBonus}
                        </div>
                        <div className="flex items-center gap-1 text-[#00E5FF]">
                          <Zap className="w-3 h-3 shrink-0" /> {arch.activeLabel}
                        </div>
                        <div className="flex items-center gap-1 text-[#FFB703]">
                          <Flame className="w-3 h-3 shrink-0" /> {arch.ultLabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
