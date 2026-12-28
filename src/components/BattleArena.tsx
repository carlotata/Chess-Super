import { useEffect, useState } from 'react';
import { Flag, List, RotateCcw, Sparkles } from 'lucide-react';
import { ULT_MAX } from '../engine/abilities';
import { getPieceAt } from '../engine/boardUtils';
import { getLegalActiveTargets, getLegalUltTargets } from '../engine/gameEngine';
import { BoardCanvas } from '../renderer/BoardCanvas';
import { RookieSprite } from '../renderer/RookieSprite';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';
import { HeroTriggerPanel } from './HeroTriggerPanel';

type SidebarTab = 'hero' | 'moves';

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

  const [tab, setTab] = useState<SidebarTab>('hero');

  const selectedPiece = selectedSquare ? getPieceAt(game.pieces, selectedSquare) : undefined;
  const activeTargets = selectedSquare ? getLegalActiveTargets(game, selectedSquare) : [];
  const ultTargets = selectedSquare ? getLegalUltTargets(game, selectedSquare) : [];
  const isGameOver = game.status === 'checkmate' || game.status === 'stalemate';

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
    <div className="max-w-[1140px] mx-auto px-3 sm:px-5 py-4 flex flex-col lg:flex-row items-start justify-center gap-5">
      {/* Board Column */}
      <div className="w-full max-w-[640px] mx-auto lg:mx-0 flex flex-col gap-2.5">
        {/* Opponent Plate */}
        <div className="h-[46px] px-3 rounded-xl bg-[#171B24] border border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#0F1218] flex items-center justify-center shrink-0">
              <RookieSprite state={rookieState} size={28} />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white leading-tight truncate flex items-center gap-1.5">
                {opponent.name}
                <span className="text-xs font-mono-clock text-slate-400">({opponent.rating})</span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="w-20 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                  <div className="h-full bg-[#F5A623]" style={{ width: `${game.ultEnergy.b}%` }} />
                </div>
                <span className="text-[11px] font-mono-clock text-[#F5A623]">{game.ultEnergy.b}%</span>
              </div>
            </div>
          </div>

          <div
            className={`px-3 py-1 rounded-lg bg-[#0F1218] font-mono-clock text-base font-bold ${
              game.turn === 'b' ? 'text-white border border-[#F5A623]/50' : 'text-slate-500'
            }`}
          >
            {game.turn === 'b' ? 'TURN' : 'WAIT'}
          </div>
        </div>

        {/* 2.5D-Locked Three.js Board */}
        <div className="rounded-xl overflow-hidden border border-white/[0.08] bg-[#141820]">
          <BoardCanvas interactive />
        </div>

        {/* Player Plate */}
        <div className="h-[46px] px-3 rounded-xl bg-[#171B24] border border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-[#0F1218] text-xs shrink-0"
              style={{ backgroundColor: user.avatarColor }}
            >
              {user.username.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white leading-tight truncate flex items-center gap-1.5">
                {user.username}
                <span className="text-xs font-mono-clock text-slate-400">({user.rating})</span>
                {lastRatingDelta !== null && lastRatingDelta !== 0 && (
                  <span
                    className={`text-xs font-mono-clock font-bold ${
                      lastRatingDelta > 0 ? 'text-emerald-400' : 'text-[#F43F5E]'
                    }`}
                  >
                    {lastRatingDelta > 0 ? `+${lastRatingDelta}` : lastRatingDelta}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="w-20 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#22D3EE] to-[#F5A623]"
                    style={{ width: `${game.ultEnergy.w}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono-clock text-[#22D3EE]">
                  {game.ultEnergy.w}% {game.ultEnergy.w >= ULT_MAX && !isGameOver ? '• ULT READY' : ''}
                </span>
              </div>
            </div>
          </div>

          <div
            className={`px-3 py-1 rounded-lg font-mono-clock text-base font-bold ${
              game.turn === 'w' ? 'bg-[#F5A623] text-[#0F1218]' : 'bg-[#0F1218] text-slate-500'
            }`}
          >
            {game.turn === 'w' ? 'YOUR TURN' : 'WAIT'}
          </div>
        </div>
      </div>

      {/* Right Tactical Command Sidebar */}
      <aside className="w-full lg:w-[350px] shrink-0 bg-[#171B24] border border-white/[0.08] rounded-xl flex flex-col overflow-hidden lg:h-[710px]">
        <div className="grid grid-cols-2 border-b border-white/[0.08]">
          <button
            onClick={() => setTab('hero')}
            className={`h-12 flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition ${
              tab === 'hero'
                ? 'bg-[#1F2533] text-white border-b-2 border-[#F5A623]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" /> Hero Controls
          </button>
          <button
            onClick={() => setTab('moves')}
            className={`h-12 flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition ${
              tab === 'moves'
                ? 'bg-[#1F2533] text-white border-b-2 border-[#F5A623]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <List className="w-4 h-4" /> Moves ({game.moveHistory.length})
          </button>
        </div>

        {/* Live Match Status */}
        <div className="px-4 py-2.5 bg-[#0F1218]/60 border-b border-white/[0.06] text-xs font-semibold text-slate-200">
          {aiThinking
            ? `${opponent.name} is calculating...`
            : game.doubleHopPieceId
              ? 'Double Hop active — select your second landing square.'
              : game.status === 'check'
                ? `${game.turn === 'w' ? 'White' : 'Black'} king is in check.`
                : game.status === 'checkmate'
                  ? `Checkmate — ${game.winner === 'w' ? user.username : opponent.name} wins.`
                  : game.status === 'stalemate'
                    ? 'Stalemate — Draw.'
                    : `Turn ${game.turnNumber} • ${game.turn === 'w' ? 'White' : 'Black'} to move`}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {tab === 'hero' ? (
            selectedPiece ? (
              <HeroTriggerPanel
                piece={selectedPiece}
                game={game}
                actionMode={actionMode}
                activeCount={activeTargets.length}
                ultCount={ultTargets.length}
                onSelectMode={setActionMode}
              />
            ) : (
              <div className="py-10 text-center space-y-2">
                <div className="text-sm font-bold text-white">Select a Piece Hero</div>
                <p className="text-xs text-slate-400 max-w-[240px] mx-auto leading-relaxed">
                  Each piece has its own Hero HUD and tactical trigger. Click any of your pieces on the
                  board to inspect its Passive, Active (2), and Ultimate (3).
                </p>
              </div>
            )
          ) : moveRows.length === 0 ? (
            <div className="p-5 rounded-xl bg-[#0F1218]/60 border border-white/[0.08] text-center space-y-1.5">
              <div className="text-sm font-bold text-white">No moves yet</div>
              <p className="text-xs text-slate-400">
                Make your opening move or trigger a Hero ability to populate the battle log.
              </p>
            </div>
          ) : (
            <div className="rounded-xl bg-[#0F1218]/60 border border-white/[0.08] overflow-hidden">
              <div className="grid grid-cols-[40px_1fr_1fr] px-3 py-2 border-b border-white/[0.08] text-[11px] font-bold text-slate-400">
                <span>#</span>
                <span>White</span>
                <span>Black</span>
              </div>
              <div className="divide-y divide-white/[0.04]">
                {moveRows.map((row, idx) => (
                  <div
                    key={row.num}
                    className={`grid grid-cols-[40px_1fr_1fr] h-9 items-center px-3 text-xs font-mono-clock ${
                      idx % 2 === 1 ? 'bg-white/[0.02]' : ''
                    }`}
                  >
                    <span className="text-slate-500">{row.num}.</span>
                    <span className="text-white font-semibold truncate">{row.white ?? ''}</span>
                    <span className="text-slate-300 truncate">{row.black ?? ''}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-3 bg-[#0F1218]/60 border-t border-white/[0.08] grid grid-cols-3 gap-2">
          <button
            onClick={() => setScreen('hub')}
            className="h-11 cs-btn-secondary flex items-center justify-center gap-1.5 text-xs cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" /> Exit
          </button>
          <button
            onClick={launchDraftedMatch}
            className="h-11 cs-btn-secondary flex items-center justify-center gap-1.5 text-xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Rematch
          </button>
          <button
            onClick={() => setScreen('draft')}
            className="h-11 cs-btn-secondary flex items-center justify-center gap-1.5 text-xs cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#F5A623]" /> Draft
          </button>
        </div>
      </aside>
    </div>
  );
}
