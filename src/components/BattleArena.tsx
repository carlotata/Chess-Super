import { useEffect, useState } from 'react';
import { Flag, Flame, List, RotateCcw, Shield, Sparkles, Swords, Zap } from 'lucide-react';
import { PIECE_KITS, ULT_MAX } from '../engine/abilities';
import { getPieceAt } from '../engine/boardUtils';
import { BoardCanvas } from '../renderer/BoardCanvas';
import { RookieSprite } from '../renderer/RookieSprite';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';
import { getLegalActiveTargets, getLegalUltTargets } from '../engine/gameEngine';

type SidebarTab = 'play' | 'moves';

export function BattleArena() {
  const game = useGameStore((s) => s.game);
  const selectedSquare = useGameStore((s) => s.selectedSquare);
  const actionMode = useGameStore((s) => s.actionMode);
  const aiThinking = useGameStore((s) => s.aiThinking);
  const opponent = useGameStore((s) => s.opponent);
  const rookieState = useGameStore((s) => s.rookieState);
  const lastRatingDelta = useGameStore((s) => s.lastRatingDelta);
  const setActionMode = useGameStore((s) => s.setActionMode);
  const launchDraftedMatch = useGameStore((s) => s.launchDraftedMatch);
  const setScreen = useGameStore((s) => s.setScreen);
  const user = useAuthStore((s) => s.user);

  const [tab, setTab] = useState<SidebarTab>('play');

  const selectedPiece = selectedSquare ? getPieceAt(game.pieces, selectedSquare) : undefined;
  const selectedKit = selectedPiece ? PIECE_KITS[selectedPiece.type] : undefined;
  const activeTargets = selectedSquare ? getLegalActiveTargets(game, selectedSquare) : [];
  const ultTargets = selectedSquare ? getLegalUltTargets(game, selectedSquare) : [];
  const isGameOver = game.status === 'checkmate' || game.status === 'stalemate';

  // Keyboard hotkeys: 1 Move, 2 Active, 3 Ult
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

  // Group moveHistory into 2-column algebraic pairs (1:1 Chess.com move list)
  const moveRows: { num: number; white?: string; black?: string }[] = [];
  for (const m of game.moveHistory) {
    if (m.color === 'w') {
      moveRows.push({ num: m.turnNumber, white: m.notation });
    } else {
      const last = moveRows[moveRows.length - 1];
      if (last && !last.black) last.black = m.notation;
      else moveRows.push({ num: m.turnNumber, black: m.notation });
    }
  }

  return (
    <div className="max-w-[1140px] mx-auto px-3 sm:px-5 py-4 flex flex-col lg:flex-row items-start justify-center gap-4">
      {/* Center Board Column (1:1 Chess.com 640px board + 40px top/bottom player bars) */}
      <div className="w-full max-w-[640px] mx-auto lg:mx-0 flex flex-col gap-[10px]">
        {/* Top Opponent Bar (40px height, 40x40 avatar, 140x40 clock) */}
        <div className="h-[40px] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-[40px] h-[40px] rounded-[3px] bg-[#262421] flex items-center justify-center shrink-0 overflow-hidden">
              <RookieSprite state={rookieState} size={34} />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-white leading-tight truncate flex items-center gap-1.5">
                {opponent.name}
                <span className="text-[12px] font-normal text-white/60">({opponent.rating})</span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="w-20 h-1.5 rounded-full bg-black/40 overflow-hidden">
                  <div className="h-full bg-[#FFB703]" style={{ width: `${game.ultEnergy.b}%` }} />
                </div>
                <span className="text-[11px] font-mono-clock text-[#FFB703]">{game.ultEnergy.b}% Ult</span>
              </div>
            </div>
          </div>

          <div
            className={`w-[120px] sm:w-[140px] h-[40px] rounded-[3px] bg-[#262421] text-white font-mono-clock text-[22px] font-bold flex items-center justify-end px-3 ${
              game.turn === 'b' ? 'opacity-100' : 'opacity-50'
            }`}
          >
            10:00
          </div>
        </div>

        {/* 2.5D Classic Green/Cream Board */}
        <BoardCanvas interactive />

        {/* Bottom Player Bar (40px height, white clock #FFFFFF) */}
        <div className="h-[40px] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-[40px] h-[40px] rounded-[3px] flex items-center justify-center font-extrabold text-[#262421] text-sm shrink-0"
              style={{ backgroundColor: user.avatarColor }}
            >
              {user.username.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-white leading-tight truncate flex items-center gap-1.5">
                {user.username}
                <span className="text-[12px] font-normal text-white/60">({user.rating})</span>
                {lastRatingDelta !== null && (
                  <span
                    className={`text-xs font-mono-clock font-bold ${
                      lastRatingDelta >= 0 ? 'text-[#81B64C]' : 'text-[#FA412D]'
                    }`}
                  >
                    {lastRatingDelta >= 0 ? `+${lastRatingDelta}` : lastRatingDelta}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="w-20 h-1.5 rounded-full bg-black/40 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#00E5FF] to-[#FFB703]"
                    style={{ width: `${game.ultEnergy.w}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono-clock text-[#00E5FF]">
                  {game.ultEnergy.w}% Ult {game.ultEnergy.w >= ULT_MAX && !isGameOver ? '• READY' : ''}
                </span>
              </div>
            </div>
          </div>

          <div
            className={`w-[120px] sm:w-[140px] h-[40px] rounded-[3px] bg-white text-[#262421] font-mono-clock text-[22px] font-bold flex items-center justify-end px-3 ${
              game.turn === 'w' ? 'opacity-100' : 'opacity-50'
            }`}
          >
            10:00
          </div>
        </div>
      </div>

      {/* 1:1 Chess.com Right Sidebar Panel (320px-360px, rgba(0,0,0,0.2), 5px radius) */}
      <aside className="w-full lg:w-[340px] shrink-0 bg-[#262421] rounded-[5px] shadow-md flex flex-col overflow-hidden lg:h-[710px]">
        {/* Chess.com Tabs Header */}
        <div className="grid grid-cols-2 h-[52px]">
          <button
            onClick={() => setTab('play')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[12px] font-bold cursor-pointer ${
              tab === 'play' ? 'bg-[#262421] text-white' : 'bg-black/20 text-white/60 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Abilities
          </button>
          <button
            onClick={() => setTab('moves')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[12px] font-bold cursor-pointer ${
              tab === 'moves' ? 'bg-[#262421] text-white' : 'bg-black/20 text-white/60 hover:text-white'
            }`}
          >
            <List className="w-4 h-4" />
            Moves ({game.moveHistory.length})
          </button>
        </div>

        {/* Status Bar */}
        <div className="px-4 py-2.5 bg-black/20 border-y border-white/[0.06] text-[13px] font-semibold text-white/90">
          {aiThinking
            ? `${opponent.name} is thinking...`
            : game.doubleHopPieceId
              ? 'Double Hop! Pick your second landing square.'
              : game.status === 'check'
                ? `${game.turn === 'w' ? 'White' : 'Black'} is in Check!`
                : game.status === 'checkmate'
                  ? `Checkmate! ${game.winner === 'w' ? user.username : opponent.name} wins.`
                  : game.status === 'stalemate'
                    ? 'Stalemate — Draw.'
                    : `${game.turn === 'w' ? 'White' : 'Black'} to move`}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {tab === 'play' ? (
            <div className="p-4 space-y-4">
              {!selectedPiece || !selectedKit ? (
                <div className="py-6 text-center text-[13px] text-white/60">
                  Click any of your pieces to use <strong className="text-white">Move (1)</strong>,{' '}
                  <strong className="text-[#00E5FF]">Active (2)</strong>, or{' '}
                  <strong className="text-[#FFB703]">Ult (3)</strong>.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[15px] font-extrabold text-white">{selectedKit.title}</span>
                    <span className="text-xs font-mono-clock text-white/60 uppercase">
                      {selectedPiece.square}
                    </span>
                  </div>

                  {/* Passive */}
                  <div className="p-3 rounded-[5px] bg-black/25 text-xs space-y-1">
                    <div className="font-bold text-white/90 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-white/60" /> {selectedKit.passive.name} (Passive)
                    </div>
                    <p className="text-white/65 leading-relaxed">{selectedKit.passive.description}</p>
                  </div>

                  {/* 1 / 2 / 3 Tactical Buttons */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setActionMode('move')}
                      className={`py-2.5 rounded-[5px] text-xs font-bold flex flex-col items-center gap-1 cursor-pointer ${
                        actionMode === 'move' ? 'cc-btn-green' : 'cc-btn-secondary'
                      }`}
                    >
                      <Swords className="w-4 h-4" />
                      Move (1)
                    </button>

                    <button
                      disabled={activeTargets.length === 0}
                      onClick={() => setActionMode('active')}
                      className={`py-2.5 rounded-[5px] text-xs font-bold flex flex-col items-center gap-1 ${
                        activeTargets.length === 0
                          ? 'bg-black/25 text-white/30 cursor-not-allowed'
                          : actionMode === 'active'
                            ? 'bg-[#00E5FF] text-[#262421] cursor-pointer'
                            : 'bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/40 cursor-pointer'
                      }`}
                    >
                      <Zap className="w-4 h-4" />
                      {selectedPiece.activeCooldown > 0 ? `CD ${selectedPiece.activeCooldown}` : 'Active (2)'}
                    </button>

                    <button
                      disabled={ultTargets.length === 0}
                      onClick={() => setActionMode('ult')}
                      className={`py-2.5 rounded-[5px] text-xs font-bold flex flex-col items-center gap-1 ${
                        ultTargets.length === 0
                          ? 'bg-black/25 text-white/30 cursor-not-allowed'
                          : actionMode === 'ult'
                            ? 'bg-[#FFB703] text-[#262421] cursor-pointer'
                            : 'bg-[#FFB703]/15 text-[#FFB703] border border-[#FFB703]/40 cursor-pointer'
                      }`}
                    >
                      <Flame className="w-4 h-4" />
                      Ult (3)
                    </button>
                  </div>

                  {actionMode === 'active' && (
                    <div className="p-3 rounded-[5px] bg-[#00E5FF]/10 border border-[#00E5FF]/35 text-xs text-[#00E5FF]">
                      <strong>{selectedKit.active.name}:</strong> {selectedKit.active.description}
                    </div>
                  )}
                  {actionMode === 'ult' && (
                    <div className="p-3 rounded-[5px] bg-[#FFB703]/15 border border-[#FFB703]/40 text-xs text-[#FFB703]">
                      <strong>{selectedKit.ult.name}:</strong> {selectedKit.ult.description}
                    </div>
                  )}
                </div>
              )}

              {/* Compact Move Preview inside Play tab */}
              {moveRows.length > 0 && (
                <div className="pt-2 border-t border-white/10">
                  <div className="text-[11px] font-bold text-white/50 uppercase mb-1.5">Recent Moves</div>
                  <div className="max-h-[210px] overflow-y-auto rounded-[4px] overflow-hidden">
                    {moveRows.map((row, idx) => (
                      <div
                        key={row.num}
                        className={`grid grid-cols-[36px_1fr_1fr] h-[28px] items-center px-3 text-[13px] font-semibold ${
                          idx % 2 === 1 ? 'bg-white/[0.03]' : ''
                        }`}
                      >
                        <span className="text-white/45 font-mono-clock">{row.num}.</span>
                        <span className="text-white truncate">{row.white ?? ''}</span>
                        <span className="text-white/80 truncate">{row.black ?? ''}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-1">
              {moveRows.length === 0 ? (
                <div className="p-6 text-center text-xs text-white/50">No moves played yet.</div>
              ) : (
                moveRows.map((row, idx) => (
                  <div
                    key={row.num}
                    className={`grid grid-cols-[40px_1fr_1fr] h-[30px] items-center px-4 text-[13px] font-semibold ${
                      idx % 2 === 1 ? 'bg-white/[0.03]' : ''
                    }`}
                  >
                    <span className="text-white/45 font-mono-clock">{row.num}.</span>
                    <span className="text-white truncate">{row.white ?? ''}</span>
                    <span className="text-white/80 truncate">{row.black ?? ''}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* 1:1 Chess.com Bottom 3-Button Action Footer */}
        <div className="p-3 bg-black/20 border-t border-white/[0.06] grid grid-cols-3 gap-2">
          <button
            onClick={() => setScreen('hub')}
            className="h-[44px] cc-btn-secondary flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" /> Resign
          </button>
          <button
            onClick={launchDraftedMatch}
            className="h-[44px] cc-btn-secondary flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Rematch
          </button>
          <button
            onClick={() => setScreen('draft')}
            className="h-[44px] cc-btn-secondary flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FFB703]" /> Draft
          </button>
        </div>
      </aside>
    </div>
  );
}
