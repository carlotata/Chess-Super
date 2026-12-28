import { ArrowLeft, Flame, RotateCcw, Shield, Swords, Zap } from 'lucide-react';
import { PIECE_KITS, ULT_MAX } from '../engine/abilities';
import { getPieceAt } from '../engine/boardUtils';
import { getLegalActiveTargets, getLegalUltTargets } from '../engine/gameEngine';
import { BoardCanvas } from '../renderer/BoardCanvas';
import { RookieSprite } from '../renderer/RookieSprite';
import { useGameStore } from '../store/gameStore';

export function BattleArena() {
  const game = useGameStore((s) => s.game);
  const selectedSquare = useGameStore((s) => s.selectedSquare);
  const actionMode = useGameStore((s) => s.actionMode);
  const aiThinking = useGameStore((s) => s.aiThinking);
  const mode = useGameStore((s) => s.mode);
  const difficulty = useGameStore((s) => s.difficulty);
  const rookieState = useGameStore((s) => s.rookieState);
  const setActionMode = useGameStore((s) => s.setActionMode);
  const setScreen = useGameStore((s) => s.setScreen);
  const startMatch = useGameStore((s) => s.startMatch);

  const selectedPiece = selectedSquare ? getPieceAt(game.pieces, selectedSquare) : undefined;
  const selectedKit = selectedPiece ? PIECE_KITS[selectedPiece.type] : undefined;
  const activeTargets = selectedSquare ? getLegalActiveTargets(game, selectedSquare) : [];
  const ultTargets = selectedSquare ? getLegalUltTargets(game, selectedSquare) : [];

  const isGameOver = game.status === 'checkmate' || game.status === 'stalemate';

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
      {/* Left: 2.5D Board & Top Energy Bars */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setScreen('hub')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1F2B] border border-slate-700 text-xs font-semibold hover:border-[#FFB703] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Hub
          </button>

          <div className="flex items-center gap-2 text-xs font-bold">
            <span
              className={`px-2.5 py-1 rounded-lg border ${
                game.turn === 'w'
                  ? 'bg-white text-slate-900 border-white'
                  : 'bg-[#1A1F2B] text-slate-400 border-slate-700'
              }`}
            >
              White {game.ultEnergy.w}% ULT
            </span>
            <span
              className={`px-2.5 py-1 rounded-lg border ${
                game.turn === 'b'
                  ? 'bg-[#FFB703] text-slate-950 border-[#FFB703]'
                  : 'bg-[#1A1F2B] text-slate-400 border-slate-700'
              }`}
            >
              Black {game.ultEnergy.b}% ULT
            </span>
          </div>

          <button
            onClick={() => startMatch(mode, difficulty)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1F2B] border border-slate-700 text-xs font-semibold hover:border-[#00E5FF] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        {/* Status Banner */}
        <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-[#1A1F2B] border border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <RookieSprite state={rookieState} size={28} />
            <span className="font-bold text-slate-200">
              {aiThinking
                ? 'AI is calculating ability combos...'
                : game.doubleHopPieceId
                  ? 'DOUBLE HOP! Choose a second landing square.'
                  : game.status === 'check'
                    ? `${game.turn === 'w' ? 'White' : 'Black'} King is in CHECK!`
                    : game.status === 'checkmate'
                      ? `CHECKMATE! ${game.winner === 'w' ? 'White' : 'Black'} wins!`
                      : game.status === 'stalemate'
                        ? 'STALEMATE — Draw!'
                        : `${game.turn === 'w' ? 'White' : 'Black'} to move (Turn ${game.turnNumber})`}
            </span>
          </div>
          {game.ultEnergy[game.turn] >= ULT_MAX && !isGameOver && (
            <span className="px-2 py-0.5 rounded bg-[#FFB703]/20 text-[#FFB703] font-black animate-pulse">
              ULT READY
            </span>
          )}
        </div>

        <BoardCanvas />
      </div>

      {/* Right: Tactile Ability Dock & Move Log */}
      <aside className="space-y-4">
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-700/70 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-300">
              Ability Dock
            </h3>
            {selectedPiece && (
              <span className="text-xs font-bold text-[#FFB703]">
                {selectedKit?.title} @ {selectedPiece.square.toUpperCase()}
              </span>
            )}
          </div>

          {!selectedPiece || !selectedKit ? (
            <p className="text-xs text-slate-400 py-4 text-center">
              Tap any of your pieces on the 2.5D board to inspect its Passive, Active, and Ultimate.
            </p>
          ) : (
            <div className="space-y-2.5">
              {/* Passive info */}
              <div className="p-2.5 rounded-xl bg-[#12151C] border border-slate-800 text-xs">
                <div className="font-bold text-slate-200 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-slate-400" /> {selectedKit.passive.name} (Passive)
                </div>
                <p className="text-slate-400 mt-0.5">{selectedKit.passive.description}</p>
              </div>

              {/* Action Mode Buttons */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setActionMode('move')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition cursor-pointer ${
                    actionMode === 'move'
                      ? 'bg-slate-100 text-slate-950 border-white'
                      : 'bg-[#12151C] text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <Swords className="w-4 h-4" />
                  Move
                </button>

                <button
                  disabled={activeTargets.length === 0}
                  onClick={() => setActionMode('active')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                    activeTargets.length === 0
                      ? 'bg-[#12151C]/50 text-slate-600 border-slate-800 cursor-not-allowed'
                      : actionMode === 'active'
                        ? 'bg-[#00E5FF] text-slate-950 border-[#00E5FF] cursor-pointer'
                        : 'bg-[#00E5FF]/10 text-[#00E5FF] border-[#00E5FF]/40 hover:border-[#00E5FF] cursor-pointer'
                  }`}
                >
                  <Zap className="w-4 h-4" />
                  {selectedPiece.activeCooldown > 0 ? `CD ${selectedPiece.activeCooldown}T` : 'Active'}
                </button>

                <button
                  disabled={ultTargets.length === 0}
                  onClick={() => setActionMode('ult')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                    ultTargets.length === 0
                      ? 'bg-[#12151C]/50 text-slate-600 border-slate-800 cursor-not-allowed'
                      : actionMode === 'ult'
                        ? 'bg-[#FFB703] text-slate-950 border-[#FFB703] cursor-pointer'
                        : 'bg-[#FFB703]/15 text-[#FFB703] border-[#FFB703]/50 hover:border-[#FFB703] cursor-pointer'
                  }`}
                >
                  <Flame className="w-4 h-4" />
                  ULT
                </button>
              </div>

              {actionMode === 'active' && (
                <div className="p-2.5 rounded-xl bg-[#00E5FF]/10 border border-[#00E5FF]/40 text-xs text-[#00E5FF]">
                  <strong>{selectedKit.active.name}:</strong> {selectedKit.active.description}
                </div>
              )}
              {actionMode === 'ult' && (
                <div className="p-2.5 rounded-xl bg-[#FFB703]/15 border border-[#FFB703]/50 text-xs text-[#FFB703]">
                  <strong>{selectedKit.ult.name}:</strong> {selectedKit.ult.description}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Ult Meter Progress */}
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-700/70 p-4 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-300">White Ult Meter</span>
            <span className="text-[#FFB703]">{game.ultEnergy.w}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#12151C] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#00E5FF] to-[#FFB703] transition-all duration-300"
              style={{ width: `${game.ultEnergy.w}%` }}
            />
          </div>
        </div>

        {/* Move History */}
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-700/70 p-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
            Battle Log
          </h3>
          <div className="max-h-44 overflow-y-auto space-y-1 text-xs font-mono">
            {game.moveHistory.length === 0 ? (
              <div className="text-slate-500">No moves yet.</div>
            ) : (
              [...game.moveHistory].reverse().map((m, idx) => (
                <div
                  key={`${m.turnNumber}-${idx}`}
                  className="flex items-center justify-between px-2 py-1 rounded bg-[#12151C]"
                >
                  <span className="text-slate-500">#{m.turnNumber}</span>
                  <span className={m.color === 'w' ? 'text-white font-semibold' : 'text-[#FFB703]'}>
                    {m.notation}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
