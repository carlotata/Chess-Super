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
    <div className="max-w-[980px] mx-auto px-4 py-6 space-y-5">
      {/* Header Bar */}
      <div className="bg-[#262421] rounded-[5px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow">
        <div>
          <h2 className="text-[22px] font-extrabold text-white">Pre-Match Superpower Draft</h2>
          <p className="text-[13px] text-white/65 mt-0.5">
            Opponent: <strong className="text-white">{opponent.name}</strong> ({opponent.rating})
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setScreen('hub')}
            className="px-4 py-2.5 text-xs font-bold cc-btn-secondary cursor-pointer"
          >
            Back
          </button>
          <button
            onClick={launchDraftedMatch}
            className="px-6 py-2.5 text-sm font-extrabold cc-btn-green inline-flex items-center gap-2 cursor-pointer"
          >
            <Swords className="w-4 h-4" /> Lock In &amp; Start
          </button>
        </div>
      </div>

      {/* 6-Piece Horizontal Selector */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {PIECE_ORDER.map((type) => {
          const isFocused = focusedPiece === type;
          const chosen = PIECE_ARCHETYPES[type].find((a) => a.id === loadout[type]);
          return (
            <button
              key={type}
              onClick={() => setFocusedPiece(type)}
              className={`p-3 rounded-[5px] border text-left transition cursor-pointer ${
                isFocused
                  ? 'bg-[#262421] border-[#81B64C] text-white'
                  : 'bg-[#262421]/70 border-white/10 text-white/75 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl leading-none">{GLYPHS[type]}</span>
                <span className="text-xs font-bold">{PIECE_NAMES[type]}</span>
              </div>
              <div className="mt-2 text-[11px] font-semibold text-[#81B64C] truncate">
                {chosen?.name}
              </div>
            </button>
          );
        })}
      </div>

      {/* Side-by-Side Archetype Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {choices.map((arch) => {
          const isSelected = selectedId === arch.id;
          return (
            <button
              key={arch.id}
              onClick={() => setLoadoutChoice(focusedPiece, arch.id)}
              className={`text-left p-5 rounded-[5px] border transition cursor-pointer space-y-4 ${
                isSelected
                  ? 'bg-[#262421] border-[#81B64C]'
                  : 'bg-[#262421]/70 border-white/10 hover:border-white/25'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-[18px] font-extrabold text-white">{arch.name}</h3>
                    <span
                      className="text-[11px] px-2 py-0.5 rounded font-bold"
                      style={{ backgroundColor: `${arch.accent}22`, color: arch.accent }}
                    >
                      {arch.tag}
                    </span>
                  </div>
                  <p className="text-xs text-white/55 mt-0.5">{PIECE_NAMES[focusedPiece]} Archetype</p>
                </div>

                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                    isSelected
                      ? 'bg-[#81B64C] border-[#81B64C] text-white'
                      : 'border-white/20 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-start gap-2.5 p-3 rounded-[4px] bg-black/25">
                  <Shield className="w-4 h-4 text-white/60 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-white/55">Passive</div>
                    <div className="text-white font-semibold">{arch.passiveBonus}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-[4px] bg-black/25">
                  <Zap className="w-4 h-4 text-[#00E5FF] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-[#00E5FF]">Active Ability</div>
                    <div className="text-white font-semibold">{arch.activeLabel}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-3 rounded-[4px] bg-black/25">
                  <Flame className="w-4 h-4 text-[#FFB703] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-[#FFB703]">Ultimate (100% Energy)</div>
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
