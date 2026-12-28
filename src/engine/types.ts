export type Color = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type Square = string; // e.g., 'e4'

export interface PieceEntity {
  id: string;
  type: PieceType;
  heroId: string;
  color: Color;
  square: Square;
  activeCooldown: number;
  stunnedTurns: number;
  shielded: boolean;
  hasMoved: boolean;
}

export interface AbilitySpec {
  name: string;
  description: string;
  cooldown?: number;
  ultCost?: number;
}

export interface PieceKit {
  type: PieceType;
  title: string;
  role: string;
  passive: AbilitySpec;
  active: AbilitySpec;
  ult: AbilitySpec;
}

export type EngineAction =
  | { kind: 'move'; from: Square; to: Square; promotion?: PieceType }
  | { kind: 'active'; pieceId: string; from: Square; target: Square }
  | { kind: 'ult'; pieceId: string; from: Square; target: Square; promotion?: 'n' | 'r' };

export type GameEventType =
  | 'move'
  | 'capture'
  | 'active'
  | 'ult'
  | 'shield-break'
  | 'stun'
  | 'push'
  | 'check'
  | 'checkmate'
  | 'stalemate';

export interface GameEvent {
  type: GameEventType;
  from?: Square;
  to?: Square;
  pieceType?: PieceType;
  color?: Color;
  label?: string;
}

export interface MoveRecord {
  turnNumber: number;
  color: Color;
  notation: string;
  action: EngineAction;
}

export type GameStatus = 'playing' | 'check' | 'checkmate' | 'stalemate';

export interface GameState {
  pieces: PieceEntity[];
  turn: Color;
  ultEnergy: Record<Color, number>;
  doubleHopPieceId: string | null;
  turnNumber: number;
  status: GameStatus;
  winner: Color | null;
  moveHistory: MoveRecord[];
  lastEvents: GameEvent[];
}
