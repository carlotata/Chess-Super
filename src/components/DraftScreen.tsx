import { useState } from 'react';
import { Check, Flame, Shield, Swords, Zap } from 'lucide-react';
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

export function DraftScreen() {
  const loadout = useGameStore((s) => s.loadout);
  const opponent = useGameStore((s) => s.opponent);
  const setLoadoutChoice = useGameStore((s) => s.setLoadoutChoice);
  const launchDraftedMatch = useGameStore((s) => s.launchDraftedMatch);
  const setScreen = useGameStore((s) => s.setScreen);

  const [focusedPiece, setFocusedPiece] = useState<PieceType>('n');
  const choices = PIECE_ARCHETYPES[focusedPiece];
  const selectedId = loadout[focusedPiece];

  return (
    <div className="max-w-[980px] mx-auto px-4 py-6 space-y-5">
      {/* Unified Header Panel */}
      <div className="bg-[#171B24] border border-white/[0.08] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">Pre-Match Hero Draft</h2>
          <p className="text-xs text-slate-400 mt-1">
            Opponent: <strong className="text-white">{opponent.name}</strong> ({opponent.rating} ELO)
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setScreen('hub')}
            className="h-11 px-4 text-xs cs-btn-secondary cursor-pointer"
          >
            Back
          </button>
          <button
            onClick={launchDraftedMatch}
            className="h-11 px-6 text-sm cs-btn-primary inline-flex items-center gap-2 cursor-pointer"
          >
            <Swords className="w-4 h-4" /> Lock In &amp; Start
          </button>
        </div>
      </div>

      {/* 6-Piece Horizontal Selector */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {PIECE_ORDER.map((type) => {
          const isFocused = focusedPiece === type;
          const chosen = PIECE_ARCHETYPES[type].find((a) => a.id === loadout[type]);
          return (
            <button
              key={type}
              onClick={() => setFocusedPiece(type)}
              className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                isFocused
                  ? 'bg-[#1F2533] border-[#F5A623] text-white'
                  : 'bg-[#171B24] border-white/[0.08] text-slate-300 hover:border-white/20'
              }`}
            >
              <div className="text-xs font-bold">{PIECE_NAMES[type]}</div>
              <div
                className="mt-1.5 text-[11px] font-semibold truncate"
                style={{ color: chosen?.accent ?? '#F5A623' }}
              >
                {chosen?.name}
              </div>
            </button>
          );
        })}
      </div>

      {/* Side-by-Side Hero Archetype Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {choices.map((arch) => {
          const isSelected = selectedId === arch.id;
          return (
            <button
              key={arch.id}
              onClick={() => setLoadoutChoice(focusedPiece, arch.id)}
              className={`text-left p-5 rounded-xl border transition cursor-pointer space-y-4 ${
                isSelected
                  ? 'bg-[#171B24]'
                  : 'bg-[#171B24]/60 border-white/[0.08] hover:border-white/20'
              }`}
              style={isSelected ? { borderColor: arch.accent } : undefined}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-display font-bold text-white">{arch.name}</h3>
                    <span
                      className="text-[11px] px-2 py-0.5 rounded font-bold"
                      style={{ backgroundColor: `${arch.accent}22`, color: arch.accent }}
                    >
                      {arch.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{PIECE_NAMES[focusedPiece]} Hero</p>
                </div>

                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                    isSelected ? 'text-[#0F1218]' : 'border-white/20 text-transparent'
                  }`}
                  style={isSelected ? { backgroundColor: arch.accent, borderColor: arch.accent } : undefined}
                >
                  <Check className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#0F1218]">
                  <Shield className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-slate-400">Passive</div>
                    <div className="text-white font-semibold">{arch.passiveBonus}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#0F1218]">
                  <Zap className="w-4 h-4 text-[#22D3EE] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-[#22D3EE]">Active Ability</div>
                    <div className="text-white font-semibold">{arch.activeLabel}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-[#0F1218]">
                  <Flame className="w-4 h-4 text-[#F5A623] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-[#F5A623]">Ultimate (100% Energy)</div>
                    <div className="text-white font-semibold">{arch.ultLabel}</div>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
