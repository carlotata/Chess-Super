import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Flame, Shield, Zap } from 'lucide-react';
import { PIECE_KITS } from '../engine/abilities';
import { PIECE_ARCHETYPES } from '../engine/loadouts';
import type { PieceType } from '../engine/types';
import { drawHeroPiece2D } from '../renderer/heroArt2D';
import { useGameStore } from '../store/gameStore';

const PIECE_ORDER: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];
const PIECE_SLUGS: Record<PieceType, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

function getInitialPieceFromPath(): PieceType {
  if (typeof window === 'undefined') return 'n';
  const seg = window.location.pathname.split('/')[2]?.toLowerCase();
  const match = PIECE_ORDER.find((t) => PIECE_SLUGS[t] === seg);
  return match ?? 'n';
}

function HeroPortrait2D({ type, heroId, accent }: { type: PieceType; heroId: string; accent: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle radial hero aura behind portrait
    const grad = ctx.createRadialGradient(90, 95, 10, 90, 95, 78);
    grad.addColorStop(0, `${accent}44`);
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 180, 180);

    drawHeroPiece2D({
      ctx,
      x: 90,
      y: 102,
      scale: 2.1,
      type,
      heroId,
      color: 'b',
    });
  }, [type, heroId, accent]);

  return <canvas ref={ref} width={180} height={180} className="w-[150px] h-[150px] mx-auto" />;
}

export function Codex() {
  const setScreen = useGameStore((s) => s.setScreen);
  const [selected, setSelected] = useState<PieceType>(getInitialPieceFromPath);
  const [variantIdx, setVariantIdx] = useState<0 | 1>(0);

  const handleSelectPiece = (type: PieceType) => {
    setSelected(type);
    setVariantIdx(0);
    window.history.replaceState({ screen: 'codex' }, '', `/codex/${PIECE_SLUGS[type]}`);
  };

  const kit = PIECE_KITS[selected];
  const archetypes = PIECE_ARCHETYPES[selected];
  const activeHero = archetypes[variantIdx];

  return (
    <div className="max-w-[1040px] mx-auto px-4 py-6 space-y-5">
      <div className="bg-[#171B24] border border-white/[0.08] rounded-xl p-5 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">Hero Codex</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Compare every piece&apos;s Hero variants (e.g. Death Knight vs. Templar), Passives, Actives, and Ultimates.
          </p>
        </div>
        <button
          onClick={() => setScreen('hub')}
          className="px-4 py-2 text-xs cs-btn-secondary inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[230px_1fr] gap-4 items-start">
        {/* Piece Class List */}
        <div className="bg-[#171B24] border border-white/[0.08] rounded-xl p-2 space-y-1">
          {PIECE_ORDER.map((type) => {
            const item = PIECE_KITS[type];
            const active = selected === type;
            return (
              <button
                key={type}
                onClick={() => handleSelectPiece(type)}
                className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-lg flex items-center justify-between text-left transition cursor-pointer ${
                  active
                    ? 'bg-[#1F2533] border border-[#F5A623] text-white'
                    : 'bg-transparent border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <div>
                  <div className="text-sm font-bold">{item.title}</div>
                  <div className="text-[11px] text-slate-400">{item.role}</div>
                </div>
                <span className="text-xs font-mono-clock text-[#F5A623] font-bold">
                  {item.active.cooldown}t
                </span>
              </button>
            );
          })}
        </div>

        {/* Hero Variant Showcase */}
        <div
          className="bg-[#171B24] rounded-xl p-5 space-y-5 border transition"
          style={{ borderColor: `${activeHero.accent}55` }}
        >
          {/* Variant Switcher Tabs */}
          <div className="grid grid-cols-2 gap-2">
            {archetypes.map((arch, idx) => (
              <button
                key={arch.id}
                onClick={() => setVariantIdx(idx as 0 | 1)}
                className={`py-2.5 px-3 rounded-lg text-xs font-bold border transition cursor-pointer flex items-center justify-between ${
                  variantIdx === idx
                    ? 'bg-[#0F1218] text-white'
                    : 'bg-[#0F1218]/40 border-white/[0.06] text-slate-400 hover:text-white'
                }`}
                style={variantIdx === idx ? { borderColor: arch.accent } : undefined}
              >
                <span>{arch.name}</span>
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded font-bold"
                  style={{ backgroundColor: `${arch.accent}22`, color: arch.accent }}
                >
                  {arch.tag}
                </span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-5 items-center">
            <div className="rounded-xl bg-[#0F1218] border border-white/[0.06] p-3">
              <HeroPortrait2D type={selected} heroId={activeHero.id} accent={activeHero.accent} />
            </div>

            <div className="space-y-3">
              <div>
                <h3 className="text-2xl font-display font-extrabold text-white">{activeHero.name}</h3>
                <div className="text-xs font-semibold mt-0.5" style={{ color: activeHero.accent }}>
                  {kit.title} Hero • {activeHero.tag}
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-lg bg-[#0F1218]">
                  <div className="font-bold text-white flex items-center gap-1.5 mb-0.5">
                    <Shield className="w-3.5 h-3.5 text-slate-400" /> Passive
                  </div>
                  <p className="text-slate-300">{activeHero.passiveBonus}</p>
                </div>

                <div className="p-3 rounded-lg bg-[#22D3EE]/[0.08] border border-[#22D3EE]/25">
                  <div className="flex items-center justify-between font-bold text-[#22D3EE] mb-0.5">
                    <span className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5" /> Active
                    </span>
                    <span className="font-mono-clock">{kit.active.cooldown} turns</span>
                  </div>
                  <p className="text-slate-200">{activeHero.activeLabel}</p>
                </div>

                <div className="p-3 rounded-lg bg-[#F5A623]/[0.1] border border-[#F5A623]/30">
                  <div className="flex items-center justify-between font-bold text-[#F5A623] mb-0.5">
                    <span className="flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5" /> Ultimate
                    </span>
                    <span className="font-mono-clock">100% Ult</span>
                  </div>
                  <p className="text-slate-100">{activeHero.ultLabel}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
