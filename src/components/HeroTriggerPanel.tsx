import { Crosshair, Crown, Flame, Shield, Sparkles, Swords, Zap } from 'lucide-react';
import { PIECE_KITS, ULT_MAX } from '../engine/abilities';
import { squareToCoords } from '../engine/boardUtils';
import { PIECE_ARCHETYPES } from '../engine/loadouts';
import type { GameState, PieceEntity } from '../engine/types';
import type { ActionMode } from '../store/gameStore';

interface HeroTriggerPanelProps {
  piece: PieceEntity;
  game: GameState;
  actionMode: ActionMode;
  activeCount: number;
  ultCount: number;
  onSelectMode: (mode: ActionMode) => void;
}

/**
 * Per-Piece Hero Tactical Trigger UI.
 * Each of the 6 chess heroes renders its own specialized mechanic readout & trigger
 * while keeping gameplay 100% fair and balanced.
 */
export function HeroTriggerPanel({
  piece,
  game,
  actionMode,
  activeCount,
  ultCount,
  onSelectMode,
}: HeroTriggerPanelProps) {
  const kit = PIECE_KITS[piece.type];
  const draftedArchetype =
    PIECE_ARCHETYPES[piece.type].find((a) => a.id === piece.heroId) ?? PIECE_ARCHETYPES[piece.type][0];
  const heroAccent = draftedArchetype.accent;
  const { rank } = squareToCoords(piece.square);
  const pastMidline = piece.color === 'w' ? rank >= 4 : rank <= 3;
  const ultReady = game.ultEnergy[piece.color] >= ULT_MAX;

  return (
    <div
      className="space-y-3.5 p-3 rounded-xl bg-[#0F1218]/60 border transition"
      style={{ borderColor: `${heroAccent}44` }}
    >
      {/* Hero Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08]">
        <div>
          <div className="text-base font-display font-bold text-white flex items-center gap-2">
            {draftedArchetype.name}
            <span
              className="text-[11px] font-mono-clock px-1.5 py-0.5 rounded uppercase"
              style={{ backgroundColor: `${heroAccent}22`, color: heroAccent }}
            >
              {piece.square}
            </span>
          </div>
          <div className="text-xs text-slate-400">
            {kit.title} • {draftedArchetype.tag}
          </div>
        </div>
        {piece.shielded && (
          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#22D3EE]/15 text-[#22D3EE]">
            Shielded
          </span>
        )}
      </div>

      {/* Piece-Specific Signature Mechanic Readout */}
      {piece.type === 'p' && (
        <div className="p-3 rounded-lg bg-[#0F1218] border border-white/[0.06] space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#22D3EE]" /> Vanguard Momentum
            </span>
            <span className={`font-mono-clock font-bold ${pastMidline ? 'text-[#F5A623]' : 'text-slate-400'}`}>
              {pastMidline ? '+10% Ult Active' : `Rank ${rank + 1}/8`}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className="h-full bg-[#F5A623] transition-all"
              style={{ width: `${((piece.color === 'w' ? rank : 7 - rank) / 7) * 100}%` }}
            />
          </div>
        </div>
      )}

      {piece.type === 'n' && (
        <div className="p-3 rounded-lg bg-[#0F1218] border border-white/[0.06] flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#22D3EE]" /> Double Hop Nodes
          </span>
          <div className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${piece.activeCooldown === 0 ? 'bg-[#22D3EE]' : 'bg-slate-600'}`} />
            <span className={`w-2.5 h-2.5 rounded-full ${game.doubleHopPieceId === piece.id ? 'bg-[#F5A623] animate-pulse' : piece.activeCooldown === 0 ? 'bg-[#22D3EE]' : 'bg-slate-600'}`} />
          </div>
        </div>
      )}

      {piece.type === 'b' && (
        <div className="p-3 rounded-lg bg-[#0F1218] border border-white/[0.06] flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200 flex items-center gap-1.5">
            <Crosshair className="w-3.5 h-3.5 text-[#F5A623]" /> Prism Sightline
          </span>
          <span className="font-mono-clock text-[#F5A623] font-bold">
            {ultCount > 0 ? `${ultCount} Snipe Lock` : '+15% Diag Ult'}
          </span>
        </div>
      )}

      {piece.type === 'r' && (
        <div className="p-3 rounded-lg bg-[#0F1218] border border-white/[0.06] flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-[#F5A623]" /> Fortress Hull
          </span>
          <span className="text-[11px] font-bold text-emerald-400">Push &amp; Stun Immune</span>
        </div>
      )}

      {piece.type === 'q' && (
        <div className="p-3 rounded-lg bg-[#0F1218] border border-white/[0.06] flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#F5A623]" /> Sovereign Aura
          </span>
          <span className="text-[11px] font-bold text-[#F5A623]">+10% Adjacent Ally Ult</span>
        </div>
      )}

      {piece.type === 'k' && (
        <div className="p-3 rounded-lg bg-[#0F1218] border border-white/[0.06] flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-200 flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5 text-[#F5A623]" /> Royal Aura
          </span>
          <span className="text-[11px] font-bold text-[#22D3EE]">-1 CD Adjacent Allies</span>
        </div>
      )}

      {/* 1 / 2 / 3 Tactical Trigger Buttons */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => onSelectMode('move')}
          className={`min-h-[56px] p-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center gap-1 cursor-pointer transition ${
            actionMode === 'move' ? 'cs-btn-primary' : 'cs-btn-secondary'
          }`}
        >
          <Swords className="w-4 h-4" />
          Move (1)
        </button>

        <button
          disabled={activeCount === 0}
          onClick={() => onSelectMode('active')}
          className={`min-h-[56px] p-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center gap-1 transition ${
            activeCount === 0
              ? 'bg-[#0F1218] text-slate-600 border border-white/[0.04] cursor-not-allowed'
              : actionMode === 'active'
                ? 'bg-[#22D3EE] text-[#0F1218] cursor-pointer'
                : 'bg-[#22D3EE]/10 text-[#22D3EE] border border-[#22D3EE]/40 hover:bg-[#22D3EE]/20 cursor-pointer'
          }`}
        >
          <Zap className="w-4 h-4" />
          {piece.activeCooldown > 0 ? `CD ${piece.activeCooldown}t` : 'Active (2)'}
        </button>

        <button
          disabled={ultCount === 0}
          onClick={() => onSelectMode('ult')}
          className={`min-h-[56px] p-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center gap-1 transition ${
            ultCount === 0
              ? 'bg-[#0F1218] text-slate-600 border border-white/[0.04] cursor-not-allowed'
              : actionMode === 'ult'
                ? 'bg-[#F5A623] text-[#0F1218] cursor-pointer'
                : 'bg-[#F5A623]/15 text-[#F5A623] border border-[#F5A623]/50 hover:bg-[#F5A623]/25 cursor-pointer'
          }`}
        >
          <Flame className="w-4 h-4" />
          {ultReady ? 'Ult (3)' : `${game.ultEnergy[piece.color]}%`}
        </button>
      </div>

      {/* Active / Ult Contextual Helper */}
      {actionMode === 'active' && (
        <div className="p-3 rounded-lg bg-[#22D3EE]/10 border border-[#22D3EE]/30 text-xs text-[#22D3EE]">
          <strong>{kit.active.name}:</strong> {kit.active.description}
        </div>
      )}
      {actionMode === 'ult' && (
        <div className="p-3 rounded-lg bg-[#F5A623]/15 border border-[#F5A623]/40 text-xs text-[#F5A623]">
          <strong>{kit.ult.name}:</strong> {kit.ult.description}
        </div>
      )}
    </div>
  );
}
