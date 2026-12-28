import { Box, Flame, Layers, RotateCcw, Shield, Swords, Zap } from 'lucide-react';
import { PIECE_KITS, ULT_MAX } from '../engine/abilities';
import { getPieceAt } from '../engine/boardUtils';
import { getLegalActiveTargets, getLegalUltTargets } from '../engine/gameEngine';
import { Board3DCanvas } from '../renderer/Board3DCanvas';
import { BoardCanvas } from '../renderer/BoardCanvas';
import { RookieSprite } from '../renderer/RookieSprite';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';

export function BattleArena() {
  const game = useGameStore((s) => s.game);
  const viewMode = useGameStore((s) => s.viewMode);
  const setViewMode = useGameStore((s) => s.setViewMode);
  const selectedSquare = useGameStore((s) => s.selectedSquare);
  const actionMode = useGameStore((s) => s.actionMode);
  const aiThinking = useGameStore((s) => s.aiThinking);
  const opponent = useGameStore((s) => s.opponent);
  const rookieState = useGameStore((s) => s.rookieState);
  const lastRatingDelta = useGameStore((s) => s.lastRatingDelta);
  const setActionMode = useGameStore((s) => s.setActionMode);
  const launchDraftedMatch = useGameStore((s) => s.launchDraftedMatch);
  const user = useAuthStore((s) => s.user);

  const selectedPiece = selectedSquare ? getPieceAt(game.pieces, selectedSquare) : undefined;
  const selectedKit = selectedPiece ? PIECE_KITS[selectedPiece.type] : undefined;
  const activeTargets = selectedSquare ? getLegalActiveTargets(game, selectedSquare) : [];
  const ultTargets = selectedSquare ? getLegalUltTargets(game, selectedSquare) : [];
  const isGameOver = game.status === 'checkmate' || game.status === 'stalemate';

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-5 py-4 grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-5 items-start">
      {/* Left: Chess.com-style Opponent Plate -> 2.5D/3D Board -> Player Plate */}
      <div className="space-y-3">
        {/* Top Toolbar: 2.5D / 3D Switch + Reset */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-[#1A1F2B] border border-slate-700 p-1">
            <button
              onClick={() => setViewMode('2.5d')}
              className={`px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === '2.5d' ? 'bg-[#00E5FF] text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> 2.5D Tactical
            </button>
            <button
              onClick={() => setViewMode('3d')}
              className={`px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === '3d' ? 'bg-[#FFB703] text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" /> 3D Arena
            </button>
          </div>

          <button
            onClick={launchDraftedMatch}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A1F2B] border border-slate-700 text-xs font-bold hover:border-[#00E5FF] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Rematch
          </button>
        </div>

        {/* Opponent Plate */}
        <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-[#1A1F2B] border border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#12151C] border border-[#FFB703]/40 flex items-center justify-center">
              <RookieSprite state={rookieState} size={28} />
            </div>
            <div>
              <div className="text-sm font-black text-white flex items-center gap-2">
                {opponent.name}
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-[#FFB703] font-bold">
                  {opponent.badge}
                </span>
              </div>
              <div className="text-xs text-slate-400">{opponent.rating} ELO</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-black text-[#FFB703]">{game.ultEnergy.b}% ULT</div>
            <div className="w-24 h-1.5 rounded-full bg-[#12151C] mt-1 overflow-hidden">
              <div
                className="h-full bg-[#FFB703] transition-all"
                style={{ width: `${game.ultEnergy.b}%` }}
              />
            </div>
          </div>
        </div>

        {/* Live Status Strip */}
        <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-[#12151C] border border-slate-800 text-xs">
          <span className="font-bold text-slate-200">
            {aiThinking
              ? `${opponent.name} is thinking...`
              : game.doubleHopPieceId
                ? 'DOUBLE HOP! Choose a second landing square.'
                : game.status === 'check'
                  ? `${game.turn === 'w' ? 'White' : 'Black'} King is in CHECK!`
                  : game.status === 'checkmate'
                    ? `CHECKMATE! ${game.winner === 'w' ? user.username : opponent.name} wins!`
                    : game.status === 'stalemate'
                      ? 'STALEMATE — Draw!'
                      : `${game.turn === 'w' ? 'Your Turn (White)' : `${opponent.name}'s Turn`} • Turn ${game.turnNumber}`}
          </span>
          {lastRatingDelta !== null && (
            <span
              className={`font-black px-2 py-0.5 rounded ${
                lastRatingDelta >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
              }`}
            >
              {lastRatingDelta >= 0 ? `+${lastRatingDelta}` : lastRatingDelta} ELO
            </span>
          )}
          {game.ultEnergy[game.turn] >= ULT_MAX && !isGameOver && (
            <span className="px-2 py-0.5 rounded bg-[#FFB703]/20 text-[#FFB703] font-black animate-pulse">
              ULT READY
            </span>
          )}
        </div>

        {/* 2.5D PixiJS or 3D Three.js Board */}
        {viewMode === '3d' ? <Board3DCanvas /> : <BoardCanvas />}

        {/* Player Plate */}
        <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-[#1A1F2B] border border-slate-800">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-slate-950 text-sm"
              style={{ backgroundColor: user.avatarColor }}
            >
              {user.username.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="text-sm font-black text-white flex items-center gap-2">
                {user.username}
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-[#00E5FF] font-bold">
                  {user.isGuest ? 'GUEST' : user.division}
                </span>
              </div>
              <div className="text-xs text-slate-400">{user.rating} ELO</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-black text-[#00E5FF]">{game.ultEnergy.w}% ULT</div>
            <div className="w-24 h-1.5 rounded-full bg-[#12151C] mt-1 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#00E5FF] to-[#FFB703] transition-all"
                style={{ width: `${game.ultEnergy.w}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right: Dota/League-Style On-Turn Ability Dock & Battle Log */}
      <aside className="space-y-4">
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-700/70 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
              On-Turn Superpowers
            </h3>
            {selectedPiece && (
              <span className="text-xs font-black text-[#FFB703]">
                {selectedKit?.title} @ {selectedPiece.square.toUpperCase()}
              </span>
            )}
          </div>

          {!selectedPiece || !selectedKit ? (
            <p className="text-xs text-slate-400 py-5 text-center">
              Click any of your pieces to unlock its Move, Active, and Ultimate slots.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="p-2.5 rounded-xl bg-[#12151C] border border-slate-800 text-xs">
                <div className="font-bold text-slate-200 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-slate-400" /> Passive: {selectedKit.passive.name}
                </div>
                <p className="text-slate-400 mt-0.5">{selectedKit.passive.description}</p>
              </div>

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

        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-700/70 p-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
            Battle Log
          </h3>
          <div className="max-h-52 overflow-y-auto space-y-1 text-xs font-mono">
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
