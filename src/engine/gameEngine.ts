import { PIECE_KITS, ULT_MAX } from './abilities';
import {
  clonePieces,
  coordsToSquare,
  FILES,
  getPieceAt,
  isAdjacent,
  isValidCoord,
  oppositeColor,
  squareToCoords,
} from './boardUtils';
import { DEFAULT_LOADOUT, getHeroById, type LoadoutSelection } from './loadouts';
import type {
  Color,
  EngineAction,
  GameEvent,
  GameState,
  PieceEntity,
  PieceType,
  Square,
} from './types';

const KNIGHT_OFFSETS = [
  [-2, -1], [-2, 1], [-1, -2], [-1, 2],
  [1, -2], [1, 2], [2, -1], [2, 1],
] as const;

const KING_DIRS = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0],           [1, 0],
  [-1, 1],  [0, 1],  [1, 1],
] as const;

const DIAG_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const;
const ORTHO_DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]] as const;

export function createInitialState(
  whiteLoadout: LoadoutSelection = DEFAULT_LOADOUT,
  blackLoadout: LoadoutSelection = DEFAULT_LOADOUT,
): GameState {
  const pieces: PieceEntity[] = [];
  const backRank: PieceType[] = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];

  backRank.forEach((type, fileIdx) => {
    const f = FILES[fileIdx];
    const wHero = getHeroById(whiteLoadout[type]);
    const wPawnHero = getHeroById(whiteLoadout.p);
    const bHero = getHeroById(blackLoadout[type]);
    const bPawnHero = getHeroById(blackLoadout.p);

    pieces.push({
      id: `w-${type}-${fileIdx}`,
      type,
      heroId: whiteLoadout[type],
      color: 'w',
      square: `${f}1`,
      activeCooldown: 0,
      stunnedTurns: 0,
      shielded: Boolean(wHero?.startsShielded),
      hasMoved: false,
    });
    pieces.push({
      id: `w-p-${fileIdx}`,
      type: 'p',
      heroId: whiteLoadout.p,
      color: 'w',
      square: `${f}2`,
      activeCooldown: 0,
      stunnedTurns: 0,
      shielded: Boolean(wPawnHero?.startsShielded),
      hasMoved: false,
    });
    pieces.push({
      id: `b-p-${fileIdx}`,
      type: 'p',
      heroId: blackLoadout.p,
      color: 'b',
      square: `${f}7`,
      activeCooldown: 0,
      stunnedTurns: 0,
      shielded: Boolean(bPawnHero?.startsShielded),
      hasMoved: false,
    });
    pieces.push({
      id: `b-${type}-${fileIdx}`,
      type,
      heroId: blackLoadout[type],
      color: 'b',
      square: `${f}8`,
      activeCooldown: 0,
      stunnedTurns: 0,
      shielded: Boolean(bHero?.startsShielded),
      hasMoved: false,
    });
  });

  return {
    pieces,
    turn: 'w',
    ultEnergy: { w: 0, b: 0 },
    doubleHopPieceId: null,
    turnNumber: 1,
    status: 'playing',
    winner: null,
    moveHistory: [],
    lastEvents: [],
  };
}

function getPseudoMovesForPiece(pieces: PieceEntity[], piece: PieceEntity): Square[] {
  const { file, rank } = squareToCoords(piece.square);
  const targets: Square[] = [];

  if (piece.type === 'p') {
    const dir = piece.color === 'w' ? 1 : -1;
    const startRank = piece.color === 'w' ? 1 : 6;
    const oneStep = coordsToSquare(file, rank + dir);
    if (oneStep && !getPieceAt(pieces, oneStep)) {
      targets.push(oneStep);
      const twoStep = coordsToSquare(file, rank + dir * 2);
      if (rank === startRank && twoStep && !getPieceAt(pieces, twoStep)) {
        targets.push(twoStep);
      }
    }
    for (const df of [-1, 1]) {
      const capSq = coordsToSquare(file + df, rank + dir);
      if (capSq) {
        const occ = getPieceAt(pieces, capSq);
        if (occ && occ.color !== piece.color) {
          targets.push(capSq);
        }
      }
    }
  } else if (piece.type === 'n') {
    for (const [df, dr] of KNIGHT_OFFSETS) {
      const sq = coordsToSquare(file + df, rank + dr);
      if (!sq) continue;
      const occ = getPieceAt(pieces, sq);
      if (!occ || occ.color !== piece.color) targets.push(sq);
    }
  } else if (piece.type === 'k') {
    for (const [df, dr] of KING_DIRS) {
      const sq = coordsToSquare(file + df, rank + dr);
      if (!sq) continue;
      const occ = getPieceAt(pieces, sq);
      if (!occ || occ.color !== piece.color) targets.push(sq);
    }
  } else {
    const dirs =
      piece.type === 'b'
        ? DIAG_DIRS
        : piece.type === 'r'
          ? ORTHO_DIRS
          : [...DIAG_DIRS, ...ORTHO_DIRS];
    for (const [df, dr] of dirs) {
      let cf = file + df;
      let cr = rank + dr;
      while (isValidCoord(cf, cr)) {
        const sq = coordsToSquare(cf, cr)!;
        const occ = getPieceAt(pieces, sq);
        if (!occ) {
          targets.push(sq);
        } else {
          if (occ.color !== piece.color) targets.push(sq);
          break;
        }
        cf += df;
        cr += dr;
      }
    }
  }

  return targets;
}

export function isSquareAttacked(pieces: PieceEntity[], square: Square, byColor: Color): boolean {
  for (const p of pieces) {
    if (p.color !== byColor || p.stunnedTurns > 0) continue;
    if (p.type === 'p') {
      const { file, rank } = squareToCoords(p.square);
      const dir = p.color === 'w' ? 1 : -1;
      for (const df of [-1, 1]) {
        if (coordsToSquare(file + df, rank + dir) === square) return true;
      }
    } else {
      const moves = getPseudoMovesForPiece(pieces, p);
      if (moves.includes(square)) return true;
    }
  }
  return false;
}

export function isKingInCheck(pieces: PieceEntity[], color: Color): boolean {
  const king = pieces.find((p) => p.type === 'k' && p.color === color);
  if (!king) return true;
  return isSquareAttacked(pieces, king.square, oppositeColor(color));
}

function simulateMovePieces(pieces: PieceEntity[], from: Square, to: Square): PieceEntity[] {
  const next = clonePieces(pieces);
  const mover = getPieceAt(next, from);
  if (!mover) return next;
  const target = getPieceAt(next, to);
  if (target && target.color !== mover.color) {
    if (target.shielded) {
      target.shielded = false;
      return next; // Shield blocks capture; mover stays put
    }
    const idx = next.findIndex((p) => p.id === target.id);
    if (idx !== -1) next.splice(idx, 1);
  }
  mover.square = to;
  return next;
}

export function getLegalMoves(state: GameState, from: Square): Square[] {
  if (state.status === 'checkmate' || state.status === 'stalemate') return [];
  const piece = getPieceAt(state.pieces, from);
  if (!piece || piece.color !== state.turn || piece.stunnedTurns > 0) return [];
  const hero = getHeroById(piece.heroId);
  if (hero && !hero.hasUlt) return [];

  // If in Knight Double Hop follow-up, only that Knight can make a non-capturing L-jump
  if (state.doubleHopPieceId) {
    if (piece.id !== state.doubleHopPieceId) return [];
    const pseudo = getPseudoMovesForPiece(state.pieces, piece);
    return pseudo.filter((sq) => {
      if (getPieceAt(state.pieces, sq)) return false;
      const sim = simulateMovePieces(state.pieces, from, sq);
      return !isKingInCheck(sim, state.turn);
    });
  }

  const pseudo = getPseudoMovesForPiece(state.pieces, piece);
  return pseudo.filter((sq) => {
    const sim = simulateMovePieces(state.pieces, from, sq);
    return !isKingInCheck(sim, state.turn);
  });
}

export function getLegalActiveTargets(state: GameState, from: Square): Square[] {
  if (state.status === 'checkmate' || state.status === 'stalemate' || state.doubleHopPieceId) {
    return [];
  }
  const piece = getPieceAt(state.pieces, from);
  if (!piece || piece.color !== state.turn || piece.stunnedTurns > 0 || piece.activeCooldown > 0) {
    return [];
  }
  const hero = getHeroById(piece.heroId);
  if (hero && !hero.hasActive) return [];

  const { file, rank } = squareToCoords(from);
  const targets: Square[] = [];

  switch (piece.type) {
    case 'p': {
      // Shield Bash: adjacent enemy
      for (const p of state.pieces) {
        if (p.color !== piece.color && isAdjacent(from, p.square)) {
          targets.push(p.square);
        }
      }
      break;
    }
    case 'n': {
      // Double Hop: any empty L-jump square
      for (const [df, dr] of KNIGHT_OFFSETS) {
        const sq = coordsToSquare(file + df, rank + dr);
        if (sq && !getPieceAt(state.pieces, sq)) {
          const sim = simulateMovePieces(state.pieces, from, sq);
          if (!isKingInCheck(sim, state.turn)) targets.push(sq);
        }
      }
      break;
    }
    case 'b': {
      // Phase Step: diagonal passing through 1 blocking piece
      for (const [df, dr] of DIAG_DIRS) {
        let cf = file + df;
        let cr = rank + dr;
        let blockers = 0;
        while (isValidCoord(cf, cr)) {
          const sq = coordsToSquare(cf, cr)!;
          const occ = getPieceAt(state.pieces, sq);
          if (!occ) {
            if (blockers === 1) {
              const sim = simulateMovePieces(state.pieces, from, sq);
              if (!isKingInCheck(sim, state.turn)) targets.push(sq);
            }
          } else {
            if (blockers === 1 && occ.color !== piece.color) {
              const sim = simulateMovePieces(state.pieces, from, sq);
              if (!isKingInCheck(sim, state.turn)) targets.push(sq);
              break;
            }
            blockers++;
            if (blockers > 1) break;
          }
          cf += df;
          cr += dr;
        }
      }
      break;
    }
    case 'r': {
      // Bulwark: adjacent ally without shield
      for (const p of state.pieces) {
        if (p.color === piece.color && p.id !== piece.id && !p.shielded && isAdjacent(from, p.square)) {
          targets.push(p.square);
        }
      }
      break;
    }
    case 'q': {
      // Blink Swap: any allied piece (keep King safe)
      for (const p of state.pieces) {
        if (p.color === piece.color && p.id !== piece.id) {
          const sim = clonePieces(state.pieces);
          const qSim = sim.find((x) => x.id === piece.id)!;
          const aSim = sim.find((x) => x.id === p.id)!;
          const tmp = qSim.square;
          qSim.square = aSim.square;
          aSim.square = tmp;
          if (!isKingInCheck(sim, state.turn)) targets.push(p.square);
        }
      }
      break;
    }
    case 'k': {
      // Tactical Step: 2 squares in any direction if not in check
      if (!isKingInCheck(state.pieces, state.turn)) {
        for (const [df, dr] of KING_DIRS) {
          const mid = coordsToSquare(file + df, rank + dr);
          const dest = coordsToSquare(file + df * 2, rank + dr * 2);
          if (mid && dest && !getPieceAt(state.pieces, mid) && !getPieceAt(state.pieces, dest)) {
            const sim = simulateMovePieces(state.pieces, from, dest);
            if (!isKingInCheck(sim, state.turn)) targets.push(dest);
          }
        }
      }
      break;
    }
  }

  return targets;
}

export function getLegalUltTargets(state: GameState, from: Square): Square[] {
  if (
    state.status === 'checkmate' ||
    state.status === 'stalemate' ||
    state.doubleHopPieceId ||
    state.ultEnergy[state.turn] < ULT_MAX
  ) {
    return [];
  }
  const piece = getPieceAt(state.pieces, from);
  if (!piece || piece.color !== state.turn || piece.stunnedTurns > 0) return [];
  const hero = getHeroById(piece.heroId);
  if (hero && !hero.hasUlt) return [];

  const { file, rank } = squareToCoords(from);
  const targets: Square[] = [];

  switch (piece.type) {
    case 'p':
      // Instant Promotion on own square
      targets.push(from);
      break;
    case 'n':
      // Meteor Leap: any valid L-square
      for (const [df, dr] of KNIGHT_OFFSETS) {
        const sq = coordsToSquare(file + df, rank + dr);
        if (!sq) continue;
        const occ = getPieceAt(state.pieces, sq);
        if (!occ || occ.color !== piece.color) {
          const sim = simulateMovePieces(state.pieces, from, sq);
          if (!isKingInCheck(sim, state.turn)) targets.push(sq);
        }
      }
      break;
    case 'b':
      // Solar Beam: first enemy along any unobstructed diagonal (cannot snipe King directly if checkmate logic? Actually sniping non-king or king)
      for (const [df, dr] of DIAG_DIRS) {
        let cf = file + df;
        let cr = rank + dr;
        while (isValidCoord(cf, cr)) {
          const sq = coordsToSquare(cf, cr)!;
          const occ = getPieceAt(state.pieces, sq);
          if (occ) {
            if (occ.color !== piece.color && occ.type !== 'k') {
              targets.push(sq);
            }
            break;
          }
          cf += df;
          cr += dr;
        }
      }
      break;
    case 'r':
      // Cataclysm Charge: any square along ortho lines up to 2 enemy pieces (cannot pass through own pieces or enemy king)
      for (const [df, dr] of ORTHO_DIRS) {
        let cf = file + df;
        let cr = rank + dr;
        let enemiesHit = 0;
        while (isValidCoord(cf, cr)) {
          const sq = coordsToSquare(cf, cr)!;
          const occ = getPieceAt(state.pieces, sq);
          if (!occ) {
            if (enemiesHit > 0) targets.push(sq);
          } else if (occ.color === piece.color || occ.type === 'k') {
            break;
          } else {
            enemiesHit++;
            targets.push(sq);
            if (enemiesHit >= 2) break;
          }
          cf += df;
          cr += dr;
        }
      }
      break;
    case 'q':
      // Nova Crown: self-cast if at least 1 adjacent enemy
      if (state.pieces.some((p) => p.color !== piece.color && isAdjacent(from, p.square))) {
        targets.push(from);
      }
      break;
    case 'k':
      // Crownbreak: self-cast if any ally has activeCooldown > 0
      if (state.pieces.some((p) => p.color === piece.color && p.activeCooldown > 0)) {
        targets.push(from);
      }
      break;
  }

  return targets;
}

function addUltEnergy(
  pieces: PieceEntity[],
  ultEnergy: Record<Color, number>,
  color: Color,
  amount: number,
  sourceSquare?: Square,
): void {
  let total = amount;
  // Queen Passive: Sovereign (+10% bonus when adjacent ally gains Ult)
  if (sourceSquare) {
    const hasAdjacentQueen = pieces.some(
      (p) => p.color === color && p.type === 'q' && p.square !== sourceSquare && isAdjacent(p.square, sourceSquare),
    );
    if (hasAdjacentQueen) total += 10;
  }
  ultEnergy[color] = Math.min(ULT_MAX, ultEnergy[color] + total);
}

function tickTurnStart(pieces: PieceEntity[], nextTurn: Color): void {
  const king = pieces.find((p) => p.color === nextTurn && p.type === 'k');
  for (const p of pieces) {
    if (p.color === nextTurn) {
      if (p.stunnedTurns > 0) p.stunnedTurns--;
      if (p.activeCooldown > 0) {
        p.activeCooldown--;
        // King Passive: Royal Aura (allies within 1 square reduce Active CD by 1 extra)
        if (king && p.id !== king.id && isAdjacent(king.square, p.square) && p.activeCooldown > 0) {
          p.activeCooldown--;
        }
      }
    }
  }
}

export function getAllLegalActions(state: GameState): EngineAction[] {
  const actions: EngineAction[] = [];
  for (const p of state.pieces) {
    if (p.color !== state.turn || p.stunnedTurns > 0) continue;
    for (const to of getLegalMoves(state, p.square)) {
      const rank = squareToCoords(to).rank;
      const isPromo = p.type === 'p' && (rank === 0 || rank === 7);
      actions.push({ kind: 'move', from: p.square, to, promotion: isPromo ? 'q' : undefined });
    }
    for (const target of getLegalActiveTargets(state, p.square)) {
      actions.push({ kind: 'active', pieceId: p.id, from: p.square, target });
    }
    for (const target of getLegalUltTargets(state, p.square)) {
      actions.push({
        kind: 'ult',
        pieceId: p.id,
        from: p.square,
        target,
        promotion: p.type === 'p' ? 'r' : undefined,
      });
    }
  }
  return actions;
}

export function applyAction(state: GameState, action: EngineAction): GameState {
  const pieces = clonePieces(state.pieces);
  const ultEnergy = { ...state.ultEnergy };
  const events: GameEvent[] = [];
  let doubleHopPieceId: string | null = null;
  let notation = '';

  if (action.kind === 'move') {
    const mover = getPieceAt(pieces, action.from);
    if (!mover) return state;
    const target = getPieceAt(pieces, action.to);

    if (target && target.color !== mover.color) {
      if (target.shielded) {
        target.shielded = false;
        events.push({ type: 'shield-break', from: action.from, to: action.to, pieceType: target.type, color: target.color, label: 'Shield Broken!' });
        notation = `${mover.type.toUpperCase()}x${action.to}(shield)`;
      } else {
        const idx = pieces.findIndex((p) => p.id === target.id);
        pieces.splice(idx, 1);
        mover.square = action.to;
        mover.hasMoved = true;
        const baseGain = 25;
        const heroBonus =
          mover.heroId === 'p-berserker'
            ? 20
            : mover.heroId === 'n-deathknight' || mover.heroId === 'q-empress' || mover.type === 'b'
              ? 15
              : 0;
        addUltEnergy(pieces, ultEnergy, mover.color, baseGain + heroBonus, mover.square);
        events.push({ type: 'capture', from: action.from, to: action.to, pieceType: mover.type, color: mover.color });
        notation = `${mover.type.toUpperCase()}x${action.to}`;
      }
    } else {
      mover.square = action.to;
      mover.hasMoved = true;
      addUltEnergy(pieces, ultEnergy, mover.color, 10, mover.square);
      events.push({ type: 'move', from: action.from, to: action.to, pieceType: mover.type, color: mover.color });
      notation = `${mover.type.toUpperCase()}${action.to}`;
    }

    // Pawn Passive: Vanguard (+10% Ult past midline)
    if (mover.type === 'p') {
      const r = squareToCoords(mover.square).rank;
      if ((mover.color === 'w' && r >= 4) || (mover.color === 'b' && r <= 3)) {
        addUltEnergy(pieces, ultEnergy, mover.color, 10, mover.square);
      }
      if (r === 0 || r === 7) {
        mover.type = action.promotion ?? 'q';
      }
    }
  } else if (action.kind === 'active') {
    const actor = getPieceAt(pieces, action.from);
    if (!actor) return state;
    const actorHero = getHeroById(actor.heroId);
    actor.activeCooldown = actorHero?.activeCooldownOverride ?? PIECE_KITS[actor.type].active.cooldown ?? 3;
    events.push({
      type: 'active',
      from: action.from,
      to: action.target,
      pieceType: actor.type,
      color: actor.color,
      label: PIECE_KITS[actor.type].active.name,
    });

    if (actor.type === 'p') {
      // Shield Bash: push enemy 1 square back; stun if blocked
      const enemy = getPieceAt(pieces, action.target);
      if (enemy && enemy.type !== 'r') {
        const ca = squareToCoords(action.from);
        const ce = squareToCoords(action.target);
        const df = Math.sign(ce.file - ca.file);
        const dr = Math.sign(ce.rank - ca.rank);
        const pushSq = coordsToSquare(ce.file + df, ce.rank + dr);
        if (pushSq && !getPieceAt(pieces, pushSq)) {
          enemy.square = pushSq;
          events.push({ type: 'push', from: action.target, to: pushSq, color: enemy.color });
        } else if (enemy.type !== 'n') {
          enemy.stunnedTurns = 1;
          events.push({ type: 'stun', to: enemy.square, color: enemy.color });
        }
      }
      addUltEnergy(pieces, ultEnergy, actor.color, 15, actor.square);
      notation = `P:${PIECE_KITS.p.active.name}->${action.target}`;
    } else if (actor.type === 'n') {
      actor.square = action.target;
      actor.hasMoved = true;
      if (actor.heroId === 'n-deathknight') {
        // Death Knight Active: Frost Step (L-Jump + freeze/stun 1 adjacent enemy)
        const adjEnemy = pieces.find(
          (p) => p.color !== actor.color && p.type !== 'r' && isAdjacent(actor.square, p.square),
        );
        if (adjEnemy) {
          adjEnemy.stunnedTurns = 1;
          events.push({ type: 'stun', to: adjEnemy.square, color: adjEnemy.color, label: 'Frost Step!' });
          addUltEnergy(pieces, ultEnergy, actor.color, 15, actor.square); // Soul Harvest
        }
        notation = `N:FrostStep->${action.target}`;
      } else {
        // Templar Active: Double Hop
        doubleHopPieceId = actor.id;
        addUltEnergy(pieces, ultEnergy, actor.color, 10, actor.square);
        notation = `N:${PIECE_KITS.n.active.name}->${action.target}`;
      }
    } else if (actor.type === 'b') {
      // Phase Step
      const target = getPieceAt(pieces, action.target);
      if (target && target.color !== actor.color) {
        if (target.shielded) {
          target.shielded = false;
          events.push({ type: 'shield-break', to: action.target, color: target.color });
        } else {
          pieces.splice(pieces.findIndex((p) => p.id === target.id), 1);
          actor.square = action.target;
          addUltEnergy(pieces, ultEnergy, actor.color, 35, actor.square);
        }
      } else {
        actor.square = action.target;
        addUltEnergy(pieces, ultEnergy, actor.color, 15, actor.square);
      }
      notation = `B:${PIECE_KITS.b.active.name}->${action.target}`;
    } else if (actor.type === 'r') {
      // Bulwark: shield adjacent ally
      const ally = getPieceAt(pieces, action.target);
      if (ally) ally.shielded = true;
      addUltEnergy(pieces, ultEnergy, actor.color, 15, actor.square);
      notation = `R:${PIECE_KITS.r.active.name}->${action.target}`;
    } else if (actor.type === 'q') {
      // Blink Swap
      const ally = getPieceAt(pieces, action.target);
      if (ally) {
        const tmp = actor.square;
        actor.square = ally.square;
        ally.square = tmp;
      }
      addUltEnergy(pieces, ultEnergy, actor.color, 15, actor.square);
      notation = `Q:${PIECE_KITS.q.active.name}<->${action.target}`;
    } else if (actor.type === 'k') {
      // Tactical Step
      actor.square = action.target;
      actor.hasMoved = true;
      addUltEnergy(pieces, ultEnergy, actor.color, 15, actor.square);
      notation = `K:${PIECE_KITS.k.active.name}->${action.target}`;
    }
  } else if (action.kind === 'ult') {
    const actor = getPieceAt(pieces, action.from);
    if (!actor) return state;
    ultEnergy[actor.color] = 0;
    events.push({
      type: 'ult',
      from: action.from,
      to: action.target,
      pieceType: actor.type,
      color: actor.color,
      label: PIECE_KITS[actor.type].ult.name,
    });

    if (actor.type === 'p') {
      actor.type = action.promotion ?? 'r';
      if (actor.heroId === 'p-berserker') actor.shielded = true;
      notation = `ULT:Promote(${actor.type.toUpperCase()})`;
    } else if (actor.type === 'n') {
      const target = getPieceAt(pieces, action.target);
      if (target && target.color !== actor.color) {
        if (target.shielded) {
          target.shielded = false;
        } else {
          pieces.splice(pieces.findIndex((p) => p.id === target.id), 1);
          actor.square = action.target;
        }
      } else {
        actor.square = action.target;
      }
      if (actor.heroId === 'n-templar') {
        actor.shielded = true;
      } else {
        for (const p of pieces) {
          if (p.color !== actor.color && p.type !== 'r' && isAdjacent(actor.square, p.square)) {
            p.stunnedTurns = 1;
            events.push({ type: 'stun', to: p.square, color: p.color });
          }
        }
      }
      notation = actor.heroId === 'n-templar' ? `ULT:RadiantLeap->${action.target}` : `ULT:LichStampede->${action.target}`;
    } else if (actor.type === 'b') {
      const target = getPieceAt(pieces, action.target);
      if (target && target.color !== actor.color) {
        if (target.shielded) {
          target.shielded = false;
          events.push({ type: 'shield-break', to: action.target, color: target.color });
        } else {
          pieces.splice(pieces.findIndex((p) => p.id === target.id), 1);
          events.push({ type: 'capture', from: action.from, to: action.target, pieceType: 'b', color: actor.color });
        }
      }
      notation = `ULT:SolarBeam->${action.target}`;
    } else if (actor.type === 'r') {
      const ca = squareToCoords(action.from);
      const ct = squareToCoords(action.target);
      const df = Math.sign(ct.file - ca.file);
      const dr = Math.sign(ct.rank - ca.rank);
      let cf = ca.file + df;
      let cr = ca.rank + dr;
      let captured = 0;
      while (isValidCoord(cf, cr)) {
        const sq = coordsToSquare(cf, cr)!;
        const occ = getPieceAt(pieces, sq);
        if (occ && occ.color !== actor.color && occ.type !== 'k') {
          if (occ.shielded) {
            occ.shielded = false;
          } else {
            pieces.splice(pieces.findIndex((p) => p.id === occ.id), 1);
            events.push({ type: 'capture', from: action.from, to: sq, pieceType: 'r', color: actor.color });
            captured++;
          }
        }
        if (sq === action.target || captured >= 2) {
          actor.square = sq;
          break;
        }
        cf += df;
        cr += dr;
      }
      notation = `ULT:Cataclysm->${action.target}`;
    } else if (actor.type === 'q') {
      const ca = squareToCoords(actor.square);
      for (const p of pieces) {
        if (p.color !== actor.color && isAdjacent(actor.square, p.square)) {
          if (p.type !== 'r') {
            const cp = squareToCoords(p.square);
            const pushSq = coordsToSquare(cp.file + Math.sign(cp.file - ca.file), cp.rank + Math.sign(cp.rank - ca.rank));
            if (pushSq && !getPieceAt(pieces, pushSq)) {
              p.square = pushSq;
              events.push({ type: 'push', to: pushSq, color: p.color });
            }
            p.stunnedTurns = 1;
            events.push({ type: 'stun', to: p.square, color: p.color });
          }
        }
      }
      notation = `ULT:NovaCrown`;
    } else if (actor.type === 'k') {
      for (const p of pieces) {
        if (p.color === actor.color) p.activeCooldown = 0;
      }
      notation = `ULT:Crownbreak`;
    }
  }

  // If Double Hop is active, keep same player's turn if they have a valid follow-up hop
  const nextTurn = doubleHopPieceId ? state.turn : oppositeColor(state.turn);
  if (!doubleHopPieceId) {
    tickTurnStart(pieces, nextTurn);
  }

  const nextState: GameState = {
    pieces,
    turn: nextTurn,
    ultEnergy,
    doubleHopPieceId,
    turnNumber: doubleHopPieceId ? state.turnNumber : state.turnNumber + (nextTurn === 'w' ? 1 : 0),
    status: 'playing',
    winner: null,
    moveHistory: [
      ...state.moveHistory,
      { turnNumber: state.turnNumber, color: state.turn, notation, action },
    ],
    lastEvents: events,
  };

  // If double hop has no legal follow-ups, end turn immediately
  if (nextState.doubleHopPieceId) {
    const hopPiece = nextState.pieces.find((p) => p.id === nextState.doubleHopPieceId);
    if (!hopPiece || getLegalMoves(nextState, hopPiece.square).length === 0) {
      nextState.doubleHopPieceId = null;
      nextState.turn = oppositeColor(state.turn);
      tickTurnStart(nextState.pieces, nextState.turn);
    }
  }

  const inCheck = isKingInCheck(nextState.pieces, nextState.turn);
  const legalActions = getAllLegalActions(nextState);

  if (legalActions.length === 0) {
    if (inCheck) {
      nextState.status = 'checkmate';
      nextState.winner = oppositeColor(nextState.turn);
      nextState.lastEvents.push({ type: 'checkmate', color: nextState.winner });
    } else {
      nextState.status = 'stalemate';
      nextState.lastEvents.push({ type: 'stalemate' });
    }
  } else if (inCheck) {
    nextState.status = 'check';
    nextState.lastEvents.push({ type: 'check', color: nextState.turn });
  }

  return nextState;
}
