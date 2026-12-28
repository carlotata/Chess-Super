import { ArrowLeft, Flame, Shield, Zap } from 'lucide-react';
import { PIECE_KITS } from '../engine/abilities';
import type { PieceType } from '../engine/types';
import { useGameStore } from '../store/gameStore';

const PIECE_ORDER: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];
const GLYPHS: Record<PieceType, string> = {
  p: '♙',
  n: '♘',
  b: '♗',
  r: '♖',
  q: '♕',
  k: '♔',
};

export function Codex() {
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
        <div>
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white">
            Piece Codex
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Every piece&apos;s base Passive, Active cooldown, and 100% Ultimate ability.
          </p>
        </div>
        <button
          onClick={() => setScreen('hub')}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#181C26] border border-white/10 text-xs font-semibold text-slate-200 hover:border-[#FFB703]/60 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PIECE_ORDER.map((type) => {
          const kit = PIECE_KITS[type];
          return (
            <div
              key={type}
              className="rounded-2xl bg-[#181C26] border border-white/[0.08] p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-display font-bold text-white">{kit.title}</div>
                  <div className="text-xs text-slate-400">{kit.role}</div>
                </div>
                <div className="w-11 h-11 rounded-xl bg-[#12151C] border border-white/10 flex items-center justify-center text-2xl">
                  {GLYPHS[type]}
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#12151C]">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-200 mb-1">
                    <Shield className="w-3.5 h-3.5 text-slate-400" /> {kit.passive.name}
                  </div>
                  <p className="text-slate-400 leading-relaxed">{kit.passive.description}</p>
                </div>

                <div className="p-3 rounded-xl bg-[#00E5FF]/[0.06] border border-[#00E5FF]/20">
                  <div className="flex items-center justify-between font-semibold text-[#00E5FF] mb-1">
                    <span className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5" /> {kit.active.name}
                    </span>
                    <span className="font-mono-num text-[11px]">{kit.active.cooldown}t</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{kit.active.description}</p>
                </div>

                <div className="p-3 rounded-xl bg-[#FFB703]/[0.08] border border-[#FFB703]/25">
                  <div className="flex items-center justify-between font-semibold text-[#FFB703] mb-1">
                    <span className="flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5" /> {kit.ult.name}
                    </span>
                    <span className="font-mono-num text-[11px]">100%</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed">{kit.ult.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
