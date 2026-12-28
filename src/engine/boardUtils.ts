import type { Color, PieceEntity, Square } from './types';

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
export const RANKS = ['1', '2', '3', '4', '5', '6', '7', '8'] as const;

export interface Coords {
  file: number; // 0..7
  rank: number; // 0..7 (0 = rank 1, 7 = rank 8)
}

export function squareToCoords(square: Square): Coords {
  const file = FILES.indexOf(square[0] as (typeof FILES)[number]);
  const rank = RANKS.indexOf(square[1] as (typeof RANKS)[number]);
  return { file, rank };
}

export function coordsToSquare(file: number, rank: number): Square | null {
  if (file < 0 || file > 7 || rank < 0 || rank > 7) return null;
  return `${FILES[file]}${RANKS[rank]}`;
}

export function isValidCoord(file: number, rank: number): boolean {
  return file >= 0 && file <= 7 && rank >= 0 && rank <= 7;
}

export function isAdjacent(a: Square, b: Square): boolean {
  const ca = squareToCoords(a);
  const cb = squareToCoords(b);
  const df = Math.abs(ca.file - cb.file);
  const dr = Math.abs(ca.rank - cb.rank);
  return df <= 1 && dr <= 1 && (df > 0 || dr > 0);
}

export function getPieceAt(pieces: PieceEntity[], square: Square): PieceEntity | undefined {
  return pieces.find((p) => p.square === square);
}

export function oppositeColor(color: Color): Color {
  return color === 'w' ? 'b' : 'w';
}

export function clonePieces(pieces: PieceEntity[]): PieceEntity[] {
  return pieces.map((p) => ({ ...p }));
}
