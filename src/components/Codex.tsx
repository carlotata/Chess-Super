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
    <div className="max-w-[980px] mx-auto px-4 py-6 space-y-5">
      <div className="bg-[#262421] rounded-[5px] p-5 flex items-center justify-between shadow">
        <div>
          <h2 className="text-[22px] font-extrabold text-white">Piece Ability Codex</h2>
          <p className="text-[13px] text-white/65 mt-0.5">
            Every piece&apos;s Passive, Active cooldown, and 100% Ultimate.
          </p>
        </div>
        <button
          onClick={() => setScreen('hub')}
          className="px-4 py-2 text-xs font-bold cc-btn-secondary inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PIECE_ORDER.map((type) => {
          const kit = PIECE_KITS[type];
          return (
            <div key={type} className="bg-[#262421] rounded-[5px] p-5 space-y-4 shadow">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-extrabold text-white">{kit.title}</div>
                  <div className="text-xs text-white/55">{kit.role}</div>
                </div>
                <div className="w-11 h-11 rounded-[4px] bg-black/30 flex items-center justify-center text-2xl">
                  {GLYPHS[type]}
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-[4px] bg-black/25">
                  <div className="flex items-center gap-1.5 font-bold text-white/90 mb-1">
                    <Shield className="w-3.5 h-3.5 text-white/60" /> {kit.passive.name}
                  </div>
                  <p className="text-white/65 leading-relaxed">{kit.passive.description}</p>
                </div>

                <div className="p-3 rounded-[4px] bg-[#00E5FF]/[0.08] border border-[#00E5FF]/25">
                  <div className="flex items-center justify-between font-bold text-[#00E5FF] mb-1">
                    <span className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5" /> {kit.active.name}
                    </span>
                    <span className="font-mono-clock text-[11px]">{kit.active.cooldown}t</span>
                  </div>
                  <p className="text-white/80 leading-relaxed">{kit.active.description}</p>
                </div>

                <div className="p-3 rounded-[4px] bg-[#FFB703]/[0.1] border border-[#FFB703]/30">
                  <div className="flex items-center justify-between font-bold text-[#FFB703] mb-1">
                    <span className="flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5" /> {kit.ult.name}
                    </span>
                    <span className="font-mono-clock text-[11px]">100%</span>
                  </div>
                  <p className="text-white/85 leading-relaxed">{kit.ult.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
