import { useEffect } from 'react';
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

  // MOBA-style 1 / 2 / 3 hotkeys for Move / Active / Ult
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!selectedSquare) return;
      if (e.key === '1') setActionMode('move');
      if (e.key === '2' && activeTargets.length > 0) setActionMode('active');
      if (e.key === '3' && ultTargets.length > 0) setActionMode('ult');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedSquare, activeTargets.length, ultTargets.length, setActionMode]);

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
      {/* Left: Broadcast Arena Column */}
      <div className="space-y-2.5">
        {/* Top Controls */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-[#181C26] border border-white/[0.08] p-1">
            <button
              onClick={() => setViewMode('2.5d')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === '2.5d' ? 'bg-[#00E5FF] text-[#12151C]' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> 2.5D
            </button>
            <button
              onClick={() => setViewMode('3d')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                viewMode === '3d' ? 'bg-[#FFB703] text-[#12151C]' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" /> 3D
            </button>
          </div>

          <div className="text-xs font-medium text-slate-300 truncate">
            {aiThinking
              ? `${opponent.name} is thinking...`
              : game.doubleHopPieceId
                ? 'Double Hop active — pick a second square'
                : game.status === 'check'
                  ? `${game.turn === 'w' ? 'White' : 'Black'} king is in check`
                  : game.status === 'checkmate'
                    ? `Checkmate — ${game.winner === 'w' ? user.username : opponent.name} wins`
                    : game.status === 'stalemate'
                      ? 'Stalemate — Draw'
                      : `Turn ${game.turnNumber}`}
          </div>

          <button
            onClick={launchDraftedMatch}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181C26] border border-white/[0.08] text-xs font-semibold text-slate-200 hover:border-white/25 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Rematch
          </button>
        </div>

        {/* Opponent Plate */}
        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#181C26] border border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#12151C] border border-white/10 flex items-center justify-center">
              <RookieSprite state={rookieState} size={28} />
            </div>
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                {opponent.name}
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-[#FFB703] font-semibold">
                  {opponent.badge}
                </span>
              </div>
              <div className="text-xs font-mono-num text-slate-400">{opponent.rating}</div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs font-mono-num font-bold text-[#FFB703]">{game.ultEnergy.b}% Ult</div>
            <div className="w-24 h-1.5 rounded-full bg-[#12151C] mt-1 overflow-hidden">
              <div
                className="h-full bg-[#FFB703] transition-all"
                style={{ width: `${game.ultEnergy.b}%` }}
              />
            </div>
          </div>
        </div>

        {/* 2.5D or 3D Board */}
        <div className="rounded-2xl bg-[#0B0D12]/60 border border-white/[0.06] p-2">
          {viewMode === '3d' ? <Board3DCanvas /> : <BoardCanvas />}
        </div>

        {/* Player Plate */}
        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#181C26] border border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-[#12151C] text-xs"
              style={{ backgroundColor: user.avatarColor }}
            >
              {user.username.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                {user.username}
                {lastRatingDelta !== null && (
                  <span
                    className={`font-mono-num text-xs px-1.5 py-0.5 rounded ${
                      lastRatingDelta >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {lastRatingDelta >= 0 ? `+${lastRatingDelta}` : lastRatingDelta}
                  </span>
                )}
              </div>
              <div className="text-xs font-mono-num text-slate-400">{user.rating}</div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs font-mono-num font-bold text-[#00E5FF]">
              {game.ultEnergy.w}% Ult
              {game.ultEnergy.w >= ULT_MAX && !isGameOver && (
                <span className="ml-1.5 text-[#FFB703]">Ready</span>
              )}
            </div>
            <div className="w-24 h-1.5 rounded-full bg-[#12151C] mt-1 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#00E5FF] to-[#FFB703] transition-all"
                style={{ width: `${game.ultEnergy.w}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right: Tactical Ability Hotbar & Move List */}
      <aside className="space-y-4">
        <div className="rounded-2xl bg-[#181C26] border border-white/[0.08] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-display font-bold text-white">Piece abilities</h3>
            {selectedPiece && (
              <span className="text-xs font-mono-num font-bold text-[#FFB703]">
                {selectedKit?.title} {selectedPiece.square}
              </span>
            )}
          </div>

          {!selectedPiece || !selectedKit ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              Select one of your pieces on the board to use Move (1), Active (2), or Ultimate (3).
            </p>
          ) : (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#12151C] text-xs space-y-1">
                <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-slate-400" /> {selectedKit.passive.name}
                </div>
                <p className="text-slate-400 leading-relaxed">{selectedKit.passive.description}</p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setActionMode('move')}
                  className={`relative p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition cursor-pointer ${
                    actionMode === 'move'
                      ? 'bg-white text-[#12151C] border-white'
                      : 'bg-[#12151C] text-slate-300 border-white/10 hover:border-white/25'
                  }`}
                >
                  <span className="absolute top-1.5 left-2 text-[10px] opacity-60 font-mono-num">1</span>
                  <Swords className="w-4 h-4" />
                  Move
                </button>

                <button
                  disabled={activeTargets.length === 0}
                  onClick={() => setActionMode('active')}
                  className={`relative p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                    activeTargets.length === 0
                      ? 'bg-[#12151C]/50 text-slate-600 border-white/[0.04] cursor-not-allowed'
                      : actionMode === 'active'
                        ? 'bg-[#00E5FF] text-[#12151C] border-[#00E5FF] cursor-pointer'
                        : 'bg-[#00E5FF]/10 text-[#00E5FF] border-[#00E5FF]/40 hover:border-[#00E5FF] cursor-pointer'
                  }`}
                >
                  <span className="absolute top-1.5 left-2 text-[10px] opacity-60 font-mono-num">2</span>
                  <Zap className="w-4 h-4" />
                  {selectedPiece.activeCooldown > 0 ? `${selectedPiece.activeCooldown}t` : 'Active'}
                </button>

                <button
                  disabled={ultTargets.length === 0}
                  onClick={() => setActionMode('ult')}
                  className={`relative p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                    ultTargets.length === 0
                      ? 'bg-[#12151C]/50 text-slate-600 border-white/[0.04] cursor-not-allowed'
                      : actionMode === 'ult'
                        ? 'bg-[#FFB703] text-[#12151C] border-[#FFB703] cursor-pointer'
                        : 'bg-[#FFB703]/15 text-[#FFB703] border-[#FFB703]/50 hover:border-[#FFB703] cursor-pointer'
                  }`}
                >
                  <span className="absolute top-1.5 left-2 text-[10px] opacity-60 font-mono-num">3</span>
                  <Flame className="w-4 h-4" />
                  Ult
                </button>
              </div>

              {actionMode === 'active' && (
                <div className="p-3 rounded-xl bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-xs text-[#00E5FF]">
                  <strong>{selectedKit.active.name}:</strong> {selectedKit.active.description}
                </div>
              )}
              {actionMode === 'ult' && (
                <div className="p-3 rounded-xl bg-[#FFB703]/15 border border-[#FFB703]/40 text-xs text-[#FFB703]">
                  <strong>{selectedKit.ult.name}:</strong> {selectedKit.ult.description}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Clean Tabular Move History */}
        <div className="rounded-2xl bg-[#181C26] border border-white/[0.08] p-4">
          <h3 className="text-sm font-display font-bold text-white mb-3">Moves</h3>
          <div className="max-h-56 overflow-y-auto space-y-1 text-xs font-mono-num">
            {game.moveHistory.length === 0 ? (
              <div className="text-slate-500">Make your opening move.</div>
            ) : (
              [...game.moveHistory].reverse().map((m, idx) => (
                <div
                  key={`${m.turnNumber}-${idx}`}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#12151C]"
                >
                  <span className="text-slate-500">{m.turnNumber}.</span>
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
