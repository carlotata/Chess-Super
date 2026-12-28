import { create } from 'zustand';
import {
  applyAction,
  createInitialState,
  getLegalActiveTargets,
  getLegalMoves,
  getLegalUltTargets,
} from '../engine/gameEngine';
import { getPieceAt } from '../engine/boardUtils';
import type { AIDifficulty } from '../engine/ai';
import type { EngineAction, GameState, Square } from '../engine/types';
import { playEventsFeedback } from '../audio/sfx';
import { loadLocalStats, saveLocalStats, type LocalStats } from '../storage/db';

export type GameMode = 'ai' | 'local';
export type ActionMode = 'move' | 'active' | 'ult';
export type AppScreen = 'hub' | 'play' | 'codex';
export type RookieAnimState = 'idle' | 'charge' | 'slam' | 'taunt';

interface GameStore {
  screen: AppScreen;
  mode: GameMode;
  difficulty: AIDifficulty;
  game: GameState;
  selectedSquare: Square | null;
  actionMode: ActionMode;
  legalTargets: Square[];
  aiThinking: boolean;
  muted: boolean;
  rookieState: RookieAnimState;
  stats: LocalStats;

  setScreen: (screen: AppScreen) => void;
  startMatch: (mode: GameMode, difficulty?: AIDifficulty) => void;
  selectSquare: (square: Square) => void;
  setActionMode: (mode: ActionMode) => void;
  executeAction: (action: EngineAction) => void;
  toggleMute: () => void;
  initStats: () => Promise<void>;
}

let aiWorker: Worker | null = null;

function getAIWorker(): Worker | null {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') return null;
  if (!aiWorker) {
    aiWorker = new Worker(new URL('../workers/ai.worker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return aiWorker;
}

export const useGameStore = create<GameStore>((set, get) => ({
  screen: 'hub',
  mode: 'ai',
  difficulty: 'tactical',
  game: createInitialState(),
  selectedSquare: null,
  actionMode: 'move',
  legalTargets: [],
  aiThinking: false,
  muted: false,
  rookieState: 'idle',
  stats: {
    id: 'profile',
    rating: 1200,
    wins: 0,
    losses: 0,
    draws: 0,
    streak: 0,
    ultsCast: 0,
  },

  setScreen: (screen) => set({ screen }),

  initStats: async () => {
    const stats = await loadLocalStats();
    set({ stats });
  },

  startMatch: (mode, difficulty) => {
    const diff = difficulty ?? get().difficulty;
    set({
      screen: 'play',
      mode,
      difficulty: diff,
      game: createInitialState(),
      selectedSquare: null,
      actionMode: 'move',
      legalTargets: [],
      aiThinking: false,
      rookieState: 'idle',
    });
  },

  toggleMute: () => set((s) => ({ muted: !s.muted })),

  setActionMode: (actionMode) => {
    const { game, selectedSquare } = get();
    if (!selectedSquare) {
      set({ actionMode: 'move', legalTargets: [] });
      return;
    }
    const legalTargets =
      actionMode === 'move'
        ? getLegalMoves(game, selectedSquare)
        : actionMode === 'active'
          ? getLegalActiveTargets(game, selectedSquare)
          : getLegalUltTargets(game, selectedSquare);
    set({
      actionMode,
      legalTargets,
      rookieState: actionMode === 'ult' || actionMode === 'active' ? 'charge' : 'idle',
    });
  },

  selectSquare: (square) => {
    const { game, selectedSquare, actionMode, legalTargets, aiThinking, executeAction } = get();
    if (aiThinking || game.status === 'checkmate' || game.status === 'stalemate') return;

    // If clicking a valid target square for current selection & mode, execute!
    if (selectedSquare && legalTargets.includes(square)) {
      const piece = getPieceAt(game.pieces, selectedSquare);
      if (!piece) return;
      if (actionMode === 'move') {
        executeAction({ kind: 'move', from: selectedSquare, to: square });
      } else if (actionMode === 'active') {
        executeAction({ kind: 'active', pieceId: piece.id, from: selectedSquare, target: square });
      } else if (actionMode === 'ult') {
        executeAction({
          kind: 'ult',
          pieceId: piece.id,
          from: selectedSquare,
          target: square,
          promotion: piece.type === 'p' ? 'r' : undefined,
        });
      }
      return;
    }

    // Otherwise select own piece
    const clicked = getPieceAt(game.pieces, square);
    if (clicked && clicked.color === game.turn && clicked.stunnedTurns === 0) {
      const moves = getLegalMoves(game, square);
      set({
        selectedSquare: square,
        actionMode: 'move',
        legalTargets: moves,
        rookieState: 'idle',
      });
    } else {
      set({
        selectedSquare: null,
        actionMode: 'move',
        legalTargets: [],
        rookieState: 'idle',
      });
    }
  },

  executeAction: (action) => {
    const { game, mode, difficulty, muted, stats } = get();
    const nextGame = applyAction(game, action);
    playEventsFeedback(nextGame.lastEvents, muted);

    let nextRookie: RookieAnimState = 'idle';
    if (nextGame.status === 'checkmate') nextRookie = 'taunt';
    else if (action.kind === 'ult') nextRookie = 'slam';

    // Update local stats on match end or Ult cast
    const updatedStats = { ...stats };
    if (action.kind === 'ult' && game.turn === 'w') {
      updatedStats.ultsCast += 1;
    }
    if (nextGame.status === 'checkmate') {
      if (nextGame.winner === 'w') {
        updatedStats.wins += 1;
        updatedStats.streak += 1;
        updatedStats.rating += 18;
      } else {
        updatedStats.losses += 1;
        updatedStats.streak = 0;
        updatedStats.rating = Math.max(800, updatedStats.rating - 14);
      }
      void saveLocalStats(updatedStats);
    } else if (nextGame.status === 'stalemate') {
      updatedStats.draws += 1;
      void saveLocalStats(updatedStats);
    }

    set({
      game: nextGame,
      selectedSquare: nextGame.doubleHopPieceId
        ? nextGame.pieces.find((p) => p.id === nextGame.doubleHopPieceId)?.square ?? null
        : null,
      actionMode: 'move',
      legalTargets: nextGame.doubleHopPieceId
        ? getLegalMoves(
            nextGame,
            nextGame.pieces.find((p) => p.id === nextGame.doubleHopPieceId)?.square ?? '',
          )
        : [],
      rookieState: nextRookie,
      stats: updatedStats,
    });

    // Trigger AI if playing vs AI and it's Black's turn
    if (
      mode === 'ai' &&
      nextGame.turn === 'b' &&
      nextGame.status !== 'checkmate' &&
      nextGame.status !== 'stalemate'
    ) {
      set({ aiThinking: true });
      const worker = getAIWorker();
      if (worker) {
        worker.onmessage = (e: MessageEvent<{ action: EngineAction | null }>) => {
          set({ aiThinking: false });
          if (e.data.action) {
            setTimeout(() => get().executeAction(e.data.action!), 260);
          }
        };
        worker.postMessage({ state: nextGame, difficulty });
      }
    }
  },
}));
