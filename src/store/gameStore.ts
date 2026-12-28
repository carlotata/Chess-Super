import { create } from 'zustand';
import {
  applyAction,
  createInitialState,
  getLegalActiveTargets,
  getLegalMoves,
  getLegalUltTargets,
} from '../engine/gameEngine';
import { getPieceAt } from '../engine/boardUtils';
import { DEFAULT_LOADOUT, type LoadoutSelection } from '../engine/loadouts';
import type { AIDifficulty } from '../engine/ai';
import type { EngineAction, GameState, PieceType, Square } from '../engine/types';
import { playEventsFeedback } from '../audio/sfx';
import { loadLocalStats, saveLocalStats, type LocalStats } from '../storage/db';
import { useAuthStore } from './authStore';

export type GameMode = 'bot' | 'online' | 'ranked' | 'local';
export type ViewMode = '2.5d' | '3d';
export type ActionMode = 'move' | 'active' | 'ult';
export type AppScreen = 'hub' | 'draft' | 'play' | 'online' | 'ranked' | 'codex';
export type RookieAnimState = 'idle' | 'charge' | 'slam' | 'taunt';

export const SCREEN_SLUGS: Record<AppScreen, string> = {
  hub: '/',
  draft: '/draft',
  play: '/play',
  online: '/online',
  ranked: '/ranked',
  codex: '/codex',
};

export function screenFromPath(pathname: string): AppScreen {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/draft')) return 'draft';
  if (clean.startsWith('/play')) return 'play';
  if (clean.startsWith('/online')) return 'online';
  if (clean.startsWith('/ranked')) return 'ranked';
  if (clean.startsWith('/codex')) return 'codex';
  return 'hub';
}

function pushSlug(screen: AppScreen, customPath?: string) {
  if (typeof window === 'undefined') return;
  const target = customPath ?? SCREEN_SLUGS[screen];
  if (window.location.pathname + window.location.search !== target) {
    window.history.pushState({ screen }, '', target);
  }
}

export interface OpponentInfo {
  name: string;
  rating: number;
  badge: string;
  isBot: boolean;
}

interface GameStore {
  screen: AppScreen;
  mode: GameMode;
  viewMode: ViewMode;
  difficulty: AIDifficulty;
  opponent: OpponentInfo;
  loadout: LoadoutSelection;
  game: GameState;
  selectedSquare: Square | null;
  actionMode: ActionMode;
  legalTargets: Square[];
  aiThinking: boolean;
  muted: boolean;
  rookieState: RookieAnimState;
  stats: LocalStats;
  lastRatingDelta: number | null;

  setScreen: (screen: AppScreen) => void;
  setViewMode: (viewMode: ViewMode) => void;
  setLoadoutChoice: (pieceType: PieceType, archetypeId: string) => void;
  openDraftForMatch: (mode: GameMode, difficulty?: AIDifficulty, opponent?: OpponentInfo) => void;
  launchDraftedMatch: () => void;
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
  screen: typeof window !== 'undefined' ? screenFromPath(window.location.pathname) : 'hub',
  mode: 'bot',
  viewMode: '3d',
  difficulty: 'tactical',
  opponent: { name: 'Rookie Bot (Tactical)', rating: 1450, badge: 'BOT', isBot: true },
  loadout: { ...DEFAULT_LOADOUT },
  game: createInitialState(),
  selectedSquare: null,
  actionMode: 'move',
  legalTargets: [],
  aiThinking: false,
  muted: false,
  rookieState: 'idle',
  lastRatingDelta: null,
  stats: {
    id: 'profile',
    rating: 1200,
    wins: 0,
    losses: 0,
    draws: 0,
    streak: 0,
    ultsCast: 0,
  },

  setScreen: (screen) => {
    pushSlug(screen);
    set({ screen });
  },

  setViewMode: (viewMode) => set({ viewMode }),

  setLoadoutChoice: (pieceType, archetypeId) =>
    set((s) => ({
      loadout: { ...s.loadout, [pieceType]: archetypeId },
    })),

  initStats: async () => {
    const stats = await loadLocalStats();
    set({ stats });
  },

  openDraftForMatch: (mode, difficulty, opponent) => {
    const diff = difficulty ?? get().difficulty;
    const defaultOpp: OpponentInfo =
      opponent ??
      (mode === 'local'
        ? { name: 'Player 2 (Local)', rating: 1200, badge: '2P', isBot: false }
        : mode === 'ranked'
          ? { name: 'Kira_Vanguard', rating: 1380, badge: 'GOLD', isBot: true }
          : mode === 'online'
            ? { name: 'BlitzNova_99', rating: 1295, badge: 'ONLINE', isBot: true }
            : {
                name:
                  diff === 'casual'
                    ? 'Rookie Bot (Casual)'
                    : diff === 'tactical'
                      ? 'Rookie Bot (Tactical)'
                      : 'Rookie Bot (GM)',
                rating: diff === 'casual' ? 1050 : diff === 'tactical' ? 1450 : 2100,
                badge: 'BOT',
                isBot: true,
              });

    pushSlug('draft');
    set({
      mode,
      difficulty: diff,
      opponent: defaultOpp,
      screen: 'draft',
      lastRatingDelta: null,
    });
  },

  launchDraftedMatch: () => {
    pushSlug('play');
    set({
      screen: 'play',
      game: createInitialState(get().loadout),
      selectedSquare: null,
      actionMode: 'move',
      legalTargets: [],
      aiThinking: false,
      rookieState: 'idle',
      lastRatingDelta: null,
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

    const updatedStats = { ...stats };
    let ratingDelta: number | null = null;

    if (action.kind === 'ult' && game.turn === 'w') {
      updatedStats.ultsCast += 1;
    }
    if (nextGame.status === 'checkmate') {
      const whiteWon = nextGame.winner === 'w';
      if (whiteWon) {
        updatedStats.wins += 1;
        updatedStats.streak += 1;
        updatedStats.rating += 18;
      } else {
        updatedStats.losses += 1;
        updatedStats.streak = 0;
        updatedStats.rating = Math.max(800, updatedStats.rating - 14);
      }
      if (mode === 'ranked' || mode === 'bot' || mode === 'online') {
        ratingDelta = useAuthStore.getState().recordMatch(
          {
            opponent: get().opponent.name,
            mode,
            result: whiteWon ? 'win' : 'loss',
            turns: nextGame.turnNumber,
          },
          mode === 'ranked',
        );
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
      lastRatingDelta: ratingDelta,
    });

    // AI responds for bot, ranked, and online quick-match opponents
    if (
      mode !== 'local' &&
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
            setTimeout(() => get().executeAction(e.data.action!), 320);
          }
        };
        const aiDiff: AIDifficulty =
          mode === 'ranked' ? 'tactical' : mode === 'online' ? 'tactical' : difficulty;
        worker.postMessage({ state: nextGame, difficulty: aiDiff });
      }
    }
  },
}));
