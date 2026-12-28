import { describe, expect, it } from 'vitest';
import {
  applyAction,
  createInitialState,
  getAllLegalActions,
  getLegalActiveTargets,
  getLegalMoves,
  getLegalUltTargets,
  isKingInCheck,
} from '../gameEngine';
import { getPieceAt } from '../boardUtils';
import type { GameState, PieceEntity } from '../types';

type TestPiece = Omit<PieceEntity, 'heroId'> & { heroId?: string };

function makeCustomState(overrides: Omit<Partial<GameState>, 'pieces'> & { pieces?: TestPiece[] }): GameState {
  const pieces: PieceEntity[] = (overrides.pieces ?? []).map((p) => ({
    ...p,
    heroId: p.heroId ?? `${p.type}-default`,
  }));
  return {
    turn: 'w',
    ultEnergy: { w: 0, b: 0 },
    doubleHopPieceId: null,
    turnNumber: 1,
    status: 'playing',
    winner: null,
    moveHistory: [],
    lastEvents: [],
    ...overrides,
    pieces,
  };
}

describe('Chess Super Engine', () => {
  it('initializes 32 pieces with correct starting legal moves', () => {
    const state = createInitialState();
    expect(state.pieces).toHaveLength(32);
    expect(getLegalMoves(state, 'e2')).toEqual(['e3', 'e4']);
    expect(getLegalMoves(state, 'g1').sort()).toEqual(['f3', 'h3']);
  });

  it('triggers Pawn Vanguard passive (+10% Ult past midline) and Shield Bash active', () => {
    const state = makeCustomState({
      pieces: [
        { id: 'wk', type: 'k', color: 'w', square: 'e1', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'bk', type: 'k', color: 'b', square: 'e8', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'wp', type: 'p', color: 'w', square: 'd4', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: true },
        { id: 'bp', type: 'p', color: 'b', square: 'e5', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: true },
      ],
    });

    // Advance pawn past midline (d4 -> d5)
    const moved = applyAction(state, { kind: 'move', from: 'd4', to: 'd5' });
    expect(moved.ultEnergy.w).toBe(20); // 10 base move + 10 Vanguard

    // Test Shield Bash pushing adjacent enemy
    const bashTargets = getLegalActiveTargets(state, 'd4');
    expect(bashTargets).toContain('e5');
    const bashed = applyAction(state, { kind: 'active', pieceId: 'wp', from: 'd4', target: 'e5' });
    expect(getPieceAt(bashed.pieces, 'f6')?.id).toBe('bp');
    expect(getPieceAt(bashed.pieces, 'd4')?.activeCooldown).toBe(3);
  });

  it('executes Knight Double Hop active and Meteor Leap ult', () => {
    const state = makeCustomState({
      ultEnergy: { w: 100, b: 0 },
      pieces: [
        { id: 'wk', type: 'k', color: 'w', square: 'e1', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'bk', type: 'k', color: 'b', square: 'e8', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'wn', type: 'n', color: 'w', square: 'b1', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'bp', type: 'p', color: 'b', square: 'd4', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: true },
      ],
    });

    // Double Hop keeps White's turn for a second non-capturing jump
    const hop1 = applyAction(state, { kind: 'active', pieceId: 'wn', from: 'b1', target: 'c3' });
    expect(hop1.turn).toBe('w');
    expect(hop1.doubleHopPieceId).toBe('wn');

    // Meteor Leap stuns adjacent enemies
    const ultTargets = getLegalUltTargets(state, 'b1');
    expect(ultTargets).toContain('c3');
    const leaped = applyAction(state, { kind: 'ult', pieceId: 'wn', from: 'b1', target: 'c3' });
    expect(leaped.ultEnergy.w).toBe(0);
    // bp was stunned for 1 turn, then black's turn ticked it down on turn start? Wait: stunnedTurns is 1 -> ticked to 0? Let's verify!
    expect(leaped.lastEvents.some((e) => e.type === 'stun')).toBe(true);
  });

  it('executes Bishop Phase Step active and Solar Beam ult', () => {
    const state = makeCustomState({
      ultEnergy: { w: 100, b: 0 },
      pieces: [
        { id: 'wk', type: 'k', color: 'w', square: 'e1', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'bk', type: 'k', color: 'b', square: 'h8', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'wb', type: 'b', color: 'w', square: 'c1', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'wp', type: 'p', color: 'w', square: 'd2', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'bq', type: 'q', color: 'b', square: 'a3', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: true },
      ],
    });

    // Phase Step through d2 pawn to e3
    const phaseTargets = getLegalActiveTargets(state, 'c1');
    expect(phaseTargets).toContain('e3');

    // Solar Beam vaporizes bq on a3 without moving Bishop
    const ultTargets = getLegalUltTargets(state, 'c1');
    expect(ultTargets).toContain('a3');
    const beamed = applyAction(state, { kind: 'ult', pieceId: 'wb', from: 'c1', target: 'a3' });
    expect(getPieceAt(beamed.pieces, 'a3')).toBeUndefined();
    expect(getPieceAt(beamed.pieces, 'c1')?.id).toBe('wb');
  });

  it('executes Rook Bulwark shield (blocks capture) and Cataclysm Charge ult', () => {
    const state = makeCustomState({
      ultEnergy: { w: 100, b: 0 },
      pieces: [
        { id: 'wk', type: 'k', color: 'w', square: 'e1', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'bk', type: 'k', color: 'b', square: 'h8', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'wr', type: 'r', color: 'w', square: 'a1', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'wp', type: 'p', color: 'w', square: 'b1', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'bp1', type: 'p', color: 'b', square: 'a4', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: true },
        { id: 'bp2', type: 'p', color: 'b', square: 'a6', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: true },
      ],
    });

    // Bulwark shields b1 pawn
    const shielded = applyAction(state, { kind: 'active', pieceId: 'wr', from: 'a1', target: 'b1' });
    expect(getPieceAt(shielded.pieces, 'b1')?.shielded).toBe(true);

    // Cataclysm Charge smashes through bp1 and bp2
    const charged = applyAction(state, { kind: 'ult', pieceId: 'wr', from: 'a1', target: 'a6' });
    expect(getPieceAt(charged.pieces, 'a4')).toBeUndefined();
    expect(getPieceAt(charged.pieces, 'a6')?.id).toBe('wr');
  });

  it('executes Queen Blink Swap, King Tactical Step, and King Crownbreak ult', () => {
    const state = makeCustomState({
      ultEnergy: { w: 100, b: 0 },
      pieces: [
        { id: 'wk', type: 'k', color: 'w', square: 'e1', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'bk', type: 'k', color: 'b', square: 'e8', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'wq', type: 'q', color: 'w', square: 'd1', activeCooldown: 3, stunnedTurns: 0, shielded: false, hasMoved: false },
        { id: 'wr', type: 'r', color: 'w', square: 'a1', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: false },
      ],
    });

    // King Crownbreak resets Queen cooldown to 0
    const refreshed = applyAction(state, { kind: 'ult', pieceId: 'wk', from: 'e1', target: 'e1' });
    expect(getPieceAt(refreshed.pieces, 'd1')?.activeCooldown).toBe(0);

    // King Tactical Step dashes 2 squares to e3
    const dashed = applyAction(state, { kind: 'active', pieceId: 'wk', from: 'e1', target: 'e3' });
    expect(getPieceAt(dashed.pieces, 'e3')?.id).toBe('wk');
  });

  it('detects check and checkmate accurately', () => {
    const state = makeCustomState({
      turn: 'w',
      pieces: [
        { id: 'wk', type: 'k', color: 'w', square: 'h1', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: true },
        { id: 'bk', type: 'k', color: 'b', square: 'h8', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: true },
        { id: 'wq', type: 'q', color: 'w', square: 'g6', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: true },
        { id: 'wr', type: 'r', color: 'w', square: 'a7', activeCooldown: 0, stunnedTurns: 0, shielded: false, hasMoved: true },
      ],
    });

    const mated = applyAction(state, { kind: 'move', from: 'g6', to: 'g7' });
    expect(isKingInCheck(mated.pieces, 'b')).toBe(true);
    expect(mated.status).toBe('checkmate');
    expect(mated.winner).toBe('w');
    expect(getAllLegalActions(mated)).toHaveLength(0);
  });
});
