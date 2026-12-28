import { useEffect, useRef, useState } from 'react';
import { Check, Flame, Shield, Swords, Zap } from 'lucide-react';
import { PIECE_ARCHETYPES } from '../engine/loadouts';
import type { PieceType } from '../engine/types';
import { drawHeroPiece2D } from '../renderer/heroArt2D';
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

function DraftHeroPortrait({
  type,
  heroId,
  accent,
  size = 96,
  scale = 1.45,
}: {
  type: PieceType;
  heroId: string;
  accent: string;
  size?: number;
  scale?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    // MOBA Champion-Select radial spotlight behind the piece
    const cx = size / 2;
    const cy = size * 0.56;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.48);
    grad.addColorStop(0, `${accent}44`);
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    drawHeroPiece2D({
      ctx,
      x: cx,
      y: size * 0.62,
      scale,
      type,
      heroId,
      color: 'w',
    });
    ctx.restore();
  }, [type, heroId, accent, size, scale]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className="shrink-0 select-none"
    />
  );
}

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
    <div className="max-w-[1060px] mx-auto px-4 py-6 space-y-5">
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

      {/* 6-Slot MOBA Squad Bar with Live Piece Portraits */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {PIECE_ORDER.map((type) => {
          const isFocused = focusedPiece === type;
          const chosen = PIECE_ARCHETYPES[type].find((a) => a.id === loadout[type]) ?? PIECE_ARCHETYPES[type][0];
          return (
            <button
              key={type}
              onClick={() => setFocusedPiece(type)}
              className={`p-2.5 rounded-xl border text-center transition cursor-pointer flex flex-col items-center ${
                isFocused
                  ? 'bg-[#1F2533] border-[#F5A623] text-white'
                  : 'bg-[#171B24] border-white/[0.08] text-slate-300 hover:border-white/20'
              }`}
            >
              <DraftHeroPortrait
                type={type}
                heroId={chosen.id}
                accent={chosen.accent}
                size={54}
                scale={0.78}
              />
              <div className="text-xs font-bold mt-1">{PIECE_NAMES[type]}</div>
              <div
                className="text-[11px] font-semibold truncate w-full"
                style={{ color: chosen.accent }}
              >
                {chosen.name}
              </div>
            </button>
          );
        })}
      </div>

      {/* 3-Column Champion Select Cards with Featured 2.5D Piece Portraits */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {choices.map((arch) => {
          const isSelected = selectedId === arch.id;
          return (
            <button
              key={arch.id}
              onClick={() => setLoadoutChoice(focusedPiece, arch.id)}
              className={`text-left p-5 rounded-xl border transition cursor-pointer flex flex-col justify-between gap-4 ${
                isSelected
                  ? 'bg-[#171B24]'
                  : 'bg-[#171B24]/60 border-white/[0.08] hover:border-white/20'
              }`}
              style={isSelected ? { borderColor: arch.accent } : undefined}
            >
              <div className="space-y-4">
                {/* Champion Portrait Stage */}
                <div className="relative rounded-lg bg-[#0F1218] border border-white/[0.06] py-2 flex items-center justify-center">
                  <DraftHeroPortrait
                    type={focusedPiece}
                    heroId={arch.id}
                    accent={arch.accent}
                    size={112}
                    scale={1.55}
                  />
                  <div
                    className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center border ${
                      isSelected ? 'text-[#0F1218]' : 'border-white/20 text-transparent'
                    }`}
                    style={
                      isSelected
                        ? { backgroundColor: arch.accent, borderColor: arch.accent }
                        : undefined
                    }
                  >
                    <Check className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Hero Title & Kit Type Tag */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-display font-bold text-white">{arch.name}</h3>
                    <span
                      className="text-[10px] px-2 py-0.5 rounded font-bold shrink-0"
                      style={{ backgroundColor: `${arch.accent}22`, color: arch.accent }}
                    >
                      {arch.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{PIECE_NAMES[focusedPiece]} Hero</p>
                </div>

                {/* Passive / Active / Ult Breakdown */}
                <div className="space-y-2 text-xs">
                  <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[#0F1218]">
                    <Shield className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-slate-400">Passive</div>
                      <div className="text-white font-semibold">{arch.passiveBonus}</div>
                    </div>
                  </div>
                  {arch.hasActive && (
                    <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[#0F1218]">
                      <Zap className="w-3.5 h-3.5 text-[#22D3EE] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-[#22D3EE]">Active</div>
                        <div className="text-white font-semibold">{arch.activeLabel}</div>
                      </div>
                    </div>
                  )}
                  {arch.hasUlt && (
                    <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[#0F1218]">
                      <Flame className="w-3.5 h-3.5 text-[#F5A623] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-[#F5A623]">Ultimate</div>
                        <div className="text-white font-semibold">{arch.ultLabel}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
