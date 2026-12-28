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
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setScreen('hub')}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1A1F2B] border border-slate-700 text-sm font-semibold hover:border-[#FFB703] transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Hub
        </button>
        <h2 className="text-xl font-black tracking-tight">
          PIECE <span className="text-[#FFB703]">CODEX</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PIECE_ORDER.map((type) => {
          const kit = PIECE_KITS[type];
          return (
            <div
              key={type}
              className="rounded-2xl bg-[#1A1F2B] border border-slate-700/70 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-black text-white">{kit.title}</div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {kit.role}
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#12151C] border border-slate-700 flex items-center justify-center text-3xl">
                  {GLYPHS[type]}
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#12151C] border border-slate-800">
                  <div className="flex items-center gap-1.5 font-bold text-slate-200 mb-1">
                    <Shield className="w-3.5 h-3.5 text-slate-400" /> PASSIVE: {kit.passive.name}
                  </div>
                  <p className="text-slate-400">{kit.passive.description}</p>
                </div>

                <div className="p-3 rounded-xl bg-[#00E5FF]/5 border border-[#00E5FF]/30">
                  <div className="flex items-center justify-between font-bold text-[#00E5FF] mb-1">
                    <span className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5" /> ACTIVE: {kit.active.name}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#00E5FF]/20">
                      {kit.active.cooldown}T CD
                    </span>
                  </div>
                  <p className="text-slate-300">{kit.active.description}</p>
                </div>

                <div className="p-3 rounded-xl bg-[#FFB703]/10 border border-[#FFB703]/40">
                  <div className="flex items-center justify-between font-bold text-[#FFB703] mb-1">
                    <span className="flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5" /> ULT: {kit.ult.name}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FFB703]/20">
                      100% ULT
                    </span>
                  </div>
                  <p className="text-slate-200">{kit.ult.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
