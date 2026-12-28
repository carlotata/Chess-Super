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
  const setLoadoutChoice = useGameStore((s) => s.setLoadoutChoice);
  const launchDraftedMatch = useGameStore((s) => s.launchDraftedMatch);
  const setScreen = useGameStore((s) => s.setScreen);

  const [focusedPiece, setFocusedPiece] = useState<PieceType>('q');
  const choices = PIECE_ARCHETYPES[focusedPiece];
  const selectedId = loadout[focusedPiece];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Matchup Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
        <div>
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white">
            Draft your squad
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Opponent: <span className="text-white font-semibold">{opponent.name}</span> ({opponent.rating} ELO)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setScreen('hub')}
            className="px-4 py-2.5 rounded-xl bg-[#181C26] border border-white/10 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            Back
          </button>
          <button
            onClick={launchDraftedMatch}
            className="px-6 py-2.5 rounded-xl bg-[#FFB703] text-[#12151C] font-extrabold text-sm inline-flex items-center gap-2 hover:brightness-105 transition cursor-pointer"
          >
            <Swords className="w-4 h-4" /> Lock in &amp; start
          </button>
        </div>
      </div>

      {/* 6-Slot Horizontal Champion Selector Strip */}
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
                  ? 'bg-[#232A38] border-[#FFB703] text-white'
                  : 'bg-[#181C26] border-white/[0.06] text-slate-300 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl leading-none">{GLYPHS[type]}</span>
                <span className="text-xs font-bold">{PIECE_NAMES[type]}</span>
              </div>
              <div className="mt-2 text-[11px] font-medium text-[#FFB703] truncate">
                {chosen?.name}
              </div>
            </button>
          );
        })}
      </div>

      {/* Spotlight Side-by-Side Archetype Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {choices.map((arch) => {
          const isSelected = selectedId === arch.id;
          return (
            <button
              key={arch.id}
              onClick={() => setLoadoutChoice(focusedPiece, arch.id)}
              className={`text-left p-6 rounded-2xl border transition cursor-pointer space-y-5 ${
                isSelected
                  ? 'bg-[#181C26] border-[#FFB703] shadow-lg shadow-[#FFB703]/10'
                  : 'bg-[#181C26]/60 border-white/[0.08] hover:border-white/20'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-display font-bold text-white">{arch.name}</h3>
                    <span
                      className="text-xs px-2 py-0.5 rounded-md font-semibold"
                      style={{ backgroundColor: `${arch.accent}20`, color: arch.accent }}
                    >
                      {arch.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {PIECE_NAMES[focusedPiece]} archetype
                  </p>
                </div>

                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                    isSelected
                      ? 'bg-[#FFB703] border-[#FFB703] text-[#12151C]'
                      : 'border-white/20 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-[#12151C]">
                  <Shield className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-slate-400">Passive</div>
                    <div className="text-slate-100 font-medium">{arch.passiveBonus}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-[#12151C]">
                  <Zap className="w-4 h-4 text-[#00E5FF] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-[#00E5FF]">Active ability</div>
                    <div className="text-slate-100 font-medium">{arch.activeLabel}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-[#12151C]">
                  <Flame className="w-4 h-4 text-[#FFB703] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-xs text-[#FFB703]">Ultimate (100% energy)</div>
                    <div className="text-slate-100 font-medium">{arch.ultLabel}</div>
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
