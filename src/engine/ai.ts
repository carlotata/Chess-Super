import { applyAction, getAllLegalActions, isKingInCheck } from './gameEngine';
import { squareToCoords } from './boardUtils';
import type { Color, EngineAction, GameState, PieceType } from './types';

export type AIDifficulty = 'casual' | 'tactical' | 'grandmaster';

const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

export function evaluateState(state: GameState, perspective: Color): number {
  if (state.status === 'checkmate') {
    return state.winner === perspective ? 100000 : -100000;
  }
  if (state.status === 'stalemate') return 0;

  let score = 0;
  for (const p of state.pieces) {
    const sign = p.color === perspective ? 1 : -1;
    let val = PIECE_VALUES[p.type];

    // Center control bonus
    const { file, rank } = squareToCoords(p.square);
    const centerDist = Math.abs(3.5 - file) + Math.abs(3.5 - rank);
    val += (7 - centerDist) * 6;

    // Status modifiers
    if (p.shielded) val += 75;
    if (p.stunnedTurns > 0) val -= 60;
    if (p.activeCooldown === 0) val += 15;

    score += sign * val;
  }

  // Ult energy advantage
  const opp: Color = perspective === 'w' ? 'b' : 'w';
  score += (state.ultEnergy[perspective] - state.ultEnergy[opp]) * 1.5;

  if (isKingInCheck(state.pieces, opp)) score += 45;
  if (isKingInCheck(state.pieces, perspective)) score -= 45;

  return score;
}

function orderActions(actions: EngineAction[]): EngineAction[] {
  return [...actions].sort((a, b) => {
    const priority = (act: EngineAction) =>
      act.kind === 'ult' ? 3 : act.kind === 'active' ? 2 : 1;
    return priority(b) - priority(a);
  });
}

function minimax(
  state: GameState,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  perspective: Color,
): number {
  if (depth === 0 || state.status === 'checkmate' || state.status === 'stalemate') {
    return evaluateState(state, perspective);
  }

  const actions = orderActions(getAllLegalActions(state)).slice(0, 28);
  if (actions.length === 0) return evaluateState(state, perspective);

  if (maximizing) {
    let maxEval = -Infinity;
    for (const act of actions) {
      const next = applyAction(state, act);
      const val = minimax(next, depth - 1, alpha, beta, next.turn === perspective, perspective);
      if (val > maxEval) maxEval = val;
      if (val > alpha) alpha = val;
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const act of actions) {
      const next = applyAction(state, act);
      const val = minimax(next, depth - 1, alpha, beta, next.turn === perspective, perspective);
      if (val < minEval) minEval = val;
      if (val < beta) beta = val;
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export function chooseBestAction(state: GameState, difficulty: AIDifficulty): EngineAction | null {
  const actions = orderActions(getAllLegalActions(state));
  if (actions.length === 0) return null;

  if (difficulty === 'casual') {
    // Mix of top moves and occasional playful ability usage
    const scored = actions.map((action) => ({
      action,
      score: evaluateState(applyAction(state, action), state.turn) + (Math.random() * 140 - 70),
    }));
    scored.sort((a, b) => b.score - a.score);
    return scored[0].action;
  }

  const depth = difficulty === 'tactical' ? 2 : 3;
  let bestAction = actions[0];
  let bestScore = -Infinity;

  for (const action of actions.slice(0, 32)) {
    const next = applyAction(state, action);
    const score = minimax(next, depth - 1, -Infinity, Infinity, next.turn === state.turn, state.turn);
    if (score > bestScore) {
      bestScore = score;
      bestAction = action;
    }
  }

  return bestAction;
}
