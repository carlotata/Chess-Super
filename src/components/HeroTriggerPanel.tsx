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
 * Unified, balanced Per-Piece Hero Tactical Trigger UI.
 * All 3 action buttons share identical geometry, alignment, and tactile borders,
 * with full Passive / Active / Ult specs cleanly displayed below.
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
  const hero =
    PIECE_ARCHETYPES[piece.type].find((a) => a.id === piece.heroId) ?? PIECE_ARCHETYPES[piece.type][0];
  const heroAccent = hero.accent;
  const { rank } = squareToCoords(piece.square);
  const pastMidline = piece.color === 'w' ? rank >= 4 : rank <= 3;
  const ultReady = game.ultEnergy[piece.color] >= ULT_MAX;

  return (
    <div className="space-y-4">
      {/* Hero Header */}
      <div
        className="p-3.5 rounded-xl bg-[#0F1218] border space-y-3"
        style={{ borderColor: `${heroAccent}44` }}
      >
        <div className="flex items-center justify-between pb-2.5 border-b border-white/[0.08]">
          <div>
            <div className="text-base font-display font-bold text-white flex items-center gap-2">
              {hero.name}
              <span
                className="text-[11px] font-mono-clock px-1.5 py-0.5 rounded uppercase"
                style={{ backgroundColor: `${heroAccent}22`, color: heroAccent }}
              >
                {piece.square}
              </span>
            </div>
            <div className="text-xs text-slate-400">
              {kit.title} • {hero.tag}
            </div>
          </div>
          {piece.shielded && (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#22D3EE]/15 text-[#22D3EE]">
              Shielded
            </span>
          )}
        </div>

        {/* Signature Hero Mechanic Bar */}
        {piece.type === 'p' && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" style={{ color: heroAccent }} />
                {hero.id === 'p-berserker' ? 'Bloodlust Meter' : 'Vanguard Momentum'}
              </span>
              <span className="font-mono-clock text-xs font-bold" style={{ color: pastMidline ? '#F5A623' : '#94A3B8' }}>
                Rank {rank + 1}/8
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className="h-full transition-all"
                style={{
                  width: `${((piece.color === 'w' ? rank : 7 - rank) / 7) * 100}%`,
                  backgroundColor: heroAccent,
                }}
              />
            </div>
          </div>
        )}

        {piece.type === 'n' && (
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" style={{ color: heroAccent }} />
              {hero.id === 'n-deathknight' ? 'Frost Step Charge' : 'Double Hop Nodes'}
            </span>
            <div className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${piece.activeCooldown === 0 ? 'bg-[#22D3EE]' : 'bg-slate-600'}`} />
              <span className={`w-2.5 h-2.5 rounded-full ${game.doubleHopPieceId === piece.id ? 'bg-[#F5A623]' : piece.activeCooldown === 0 ? 'bg-[#22D3EE]' : 'bg-slate-600'}`} />
            </div>
          </div>
        )}

        {piece.type === 'b' && (
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Crosshair className="w-3.5 h-3.5" style={{ color: heroAccent }} /> Prism Sightline
            </span>
            <span className="font-mono-clock font-bold" style={{ color: heroAccent }}>
              {ultCount > 0 ? `${ultCount} Lock` : 'Ready'}
            </span>
          </div>
        )}

        {piece.type === 'r' && (
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" style={{ color: heroAccent }} /> Fortress Hull
            </span>
            <span className="text-[11px] font-bold text-emerald-400">Push &amp; Stun Immune</span>
          </div>
        )}

        {piece.type === 'q' && (
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" style={{ color: heroAccent }} /> Sovereign Aura
            </span>
            <span className="text-[11px] font-bold" style={{ color: heroAccent }}>
              +10% Ally Ult
            </span>
          </div>
        )}

        {piece.type === 'k' && (
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5" style={{ color: heroAccent }} /> Royal Aura
            </span>
            <span className="text-[11px] font-bold text-[#22D3EE]">-1 CD Adjacent</span>
          </div>
        )}

        {/* 3D Beveled Tactile Action Row (Move, Active, Ult — adapts to Hero kit) */}
        <div
          className={`grid gap-2 pt-1 ${
            hero.hasActive && hero.hasUlt
              ? 'grid-cols-3'
              : hero.hasActive || hero.hasUlt
                ? 'grid-cols-2'
                : 'grid-cols-1'
          }`}
        >
          <button
            onClick={() => onSelectMode('move')}
            className={`h-[58px] text-xs font-bold flex flex-col items-center justify-center gap-1 cursor-pointer transition ${
              actionMode === 'move' ? 'cs-btn-primary' : 'cs-btn-secondary'
            }`}
          >
            <Swords className="w-4 h-4" />
            <span>Move (1)</span>
          </button>

          {hero.hasActive && (
            <button
              disabled={activeCount === 0}
              onClick={() => onSelectMode('active')}
              className={`h-[58px] text-xs font-bold flex flex-col items-center justify-center gap-1 transition ${
                activeCount === 0
                  ? 'rounded-[10px] bg-[#171B24]/60 text-slate-600 border border-white/[0.06] cursor-not-allowed'
                  : actionMode === 'active'
                    ? 'cs-btn-cyan cursor-pointer'
                    : 'cs-btn-secondary text-[#22D3EE] border-[#22D3EE]/40 cursor-pointer'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>{piece.activeCooldown > 0 ? `CD ${piece.activeCooldown}t` : 'Active (2)'}</span>
            </button>
          )}

          {hero.hasUlt && (
            <button
              disabled={ultCount === 0}
              onClick={() => onSelectMode('ult')}
              className={`h-[58px] text-xs font-bold flex flex-col items-center justify-center gap-1 transition ${
                ultCount === 0
                  ? 'rounded-[10px] bg-[#171B24]/60 text-slate-600 border border-white/[0.06] cursor-not-allowed'
                  : actionMode === 'ult'
                    ? 'cs-btn-ult cursor-pointer'
                    : 'cs-btn-secondary text-[#F43F5E] border-[#F43F5E]/40 cursor-pointer'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span>{ultReady ? 'Ult (3)' : `${game.ultEnergy[piece.color]}%`}</span>
            </button>
          )}
        </div>
      </div>

      {/* Always-Visible Kit Specs (eliminates empty sidebar void) */}
      <div className="space-y-2 text-xs">
        <div className="p-3 rounded-xl bg-[#0F1218] border border-white/[0.06]">
          <div className="font-bold text-slate-200 mb-0.5">Passive</div>
          <p className="text-slate-400 leading-relaxed">{hero.passiveBonus}</p>
        </div>
        <div className="p-3 rounded-xl bg-[#0F1218] border border-[#22D3EE]/20">
          <div className="font-bold text-[#22D3EE] mb-0.5">Active ({kit.active.cooldown}t CD)</div>
          <p className="text-slate-300 leading-relaxed">{hero.activeLabel}</p>
        </div>
        <div className="p-3 rounded-xl bg-[#0F1218] border border-[#F5A623]/25">
          <div className="font-bold text-[#F5A623] mb-0.5">Ultimate (100% Energy)</div>
          <p className="text-slate-300 leading-relaxed">{hero.ultLabel}</p>
        </div>
      </div>
    </div>
  );
}
