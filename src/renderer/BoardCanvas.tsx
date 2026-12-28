import { useEffect, useRef } from 'react';
import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import { FILES, RANKS, squareToCoords } from '../engine/boardUtils';
import type { PieceType, Square } from '../engine/types';
import { useGameStore } from '../store/gameStore';

const PIECE_GLYPHS: Record<'w' | 'b', Record<PieceType, string>> = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};

// 1:1 Chess.com Classic Green Theme + Improved 2.5D depth
const LIGHT_TILE = 0xebecd0;
const DARK_TILE = 0x739552;
const HIGHLIGHT_YELLOW = 0xffff33;

const BOARD_SIZE = 640;
const TILE_SIZE = BOARD_SIZE / 8;
const PERSPECTIVE_Y = 0.94; // Subtle 2.5D depth while preserving 1:1 Chess.com clarity

export function BoardCanvas({ interactive = true }: { interactive?: boolean }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const appRef = useRef<Application | null>(null);
  const overlayLayerRef = useRef<Container | null>(null);
  const pieceLayerRef = useRef<Container | null>(null);
  const vfxLayerRef = useRef<Container | null>(null);

  const game = useGameStore((s) => s.game);
  const selectedSquare = useGameStore((s) => s.selectedSquare);
  const actionMode = useGameStore((s) => s.actionMode);
  const legalTargets = useGameStore((s) => s.legalTargets);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let destroyed = false;

    const canvasW = BOARD_SIZE;
    const canvasH = Math.round(BOARD_SIZE * PERSPECTIVE_Y) + 14;

    const app = new Application();
    void app
      .init({
        width: canvasW,
        height: canvasH,
        backgroundAlpha: 0,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
      })
      .then(() => {
        if (destroyed) {
          app.destroy(true);
          return;
        }
        host.innerHTML = '';
        app.canvas.style.width = '100%';
        app.canvas.style.height = 'auto';
        app.canvas.style.display = 'block';
        app.canvas.style.borderRadius = '4px';
        host.appendChild(app.canvas);

        const root = new Container();
        app.stage.addChild(root);

        // 2.5D Extruded Board Base Lip
        const lip = new Graphics();
        lip.roundRect(0, 8, BOARD_SIZE, BOARD_SIZE * PERSPECTIVE_Y + 6, 4);
        lip.fill(0x1e1c1a);
        root.addChild(lip);

        const boardLayer = new Container();
        boardLayer.scale.set(1, PERSPECTIVE_Y);
        root.addChild(boardLayer);

        const overlayLayer = new Container();
        overlayLayer.scale.set(1, PERSPECTIVE_Y);
        root.addChild(overlayLayer);

        const pieceLayer = new Container();
        pieceLayer.sortableChildren = true;
        root.addChild(pieceLayer);

        const vfxLayer = new Container();
        root.addChild(vfxLayer);

        // 64 Classic Chess.com Green/Cream Tiles + Exact Inset Coordinates
        for (let rank = 7; rank >= 0; rank--) {
          for (let file = 0; file < 8; file++) {
            const sq = `${FILES[file]}${RANKS[rank]}` as Square;
            const isLight = (file + rank) % 2 === 1;
            const x = file * TILE_SIZE;
            const y = (7 - rank) * TILE_SIZE;

            const tile = new Graphics();
            tile.rect(x, y, TILE_SIZE, TILE_SIZE);
            tile.fill(isLight ? LIGHT_TILE : DARK_TILE);
            if (interactive) {
              tile.eventMode = 'static';
              tile.cursor = 'pointer';
              tile.on('pointerdown', () => {
                useGameStore.getState().selectSquare(sq);
              });
            }
            boardLayer.addChild(tile);

            // Chess.com inset rank coordinates (top-left of a-file)
            if (file === 0) {
              const rankText = new Text({
                text: RANKS[rank],
                style: new TextStyle({
                  fontSize: 13,
                  fontWeight: '700',
                  fill: isLight ? DARK_TILE : LIGHT_TILE,
                }),
              });
              rankText.position.set(x + 5, y + 4);
              boardLayer.addChild(rankText);
            }
            // Chess.com inset file coordinates (bottom-right of 1-rank)
            if (rank === 0) {
              const fileText = new Text({
                text: FILES[file],
                style: new TextStyle({
                  fontSize: 13,
                  fontWeight: '700',
                  fill: isLight ? DARK_TILE : LIGHT_TILE,
                }),
              });
              fileText.position.set(x + TILE_SIZE - 14, y + TILE_SIZE - 18);
              boardLayer.addChild(fileText);
            }
          }
        }

        appRef.current = app;
        overlayLayerRef.current = overlayLayer;
        pieceLayerRef.current = pieceLayer;
        vfxLayerRef.current = vfxLayer;
      });

    return () => {
      destroyed = true;
      if (appRef.current) {
        appRef.current.destroy(true);
        appRef.current = null;
      }
    };
  }, [interactive]);

  useEffect(() => {
    const overlayLayer = overlayLayerRef.current;
    const pieceLayer = pieceLayerRef.current;
    const vfxLayer = vfxLayerRef.current;
    if (!overlayLayer || !pieceLayer || !vfxLayer) return;

    overlayLayer.removeChildren();
    pieceLayer.removeChildren();
    vfxLayer.removeChildren();

    // 1. Chess.com Yellow Last-Move Highlight (#FFFF33)
    const lastRecord = game.moveHistory[game.moveHistory.length - 1];
    if (lastRecord) {
      const fromSq = lastRecord.action.from;
      const toSq = lastRecord.action.kind === 'move' ? lastRecord.action.to : lastRecord.action.target;
      [fromSq, toSq].forEach((sq) => {
        const { file, rank } = squareToCoords(sq);
        const hl = new Graphics();
        hl.rect(file * TILE_SIZE, (7 - rank) * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        hl.fill({ color: HIGHLIGHT_YELLOW, alpha: 0.42 });
        overlayLayer.addChild(hl);
      });
    }

    // 2. Selected Square Highlight
    if (selectedSquare && interactive) {
      const { file, rank } = squareToCoords(selectedSquare);
      const sel = new Graphics();
      sel.rect(file * TILE_SIZE, (7 - rank) * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      sel.fill({ color: HIGHLIGHT_YELLOW, alpha: 0.52 });
      overlayLayer.addChild(sel);
    }

    // 3. Legal Move Dots / Active (Cyan) / Ult (Crimson-Gold) Telegraphs
    if (interactive) {
      for (const sq of legalTargets) {
        const { file, rank } = squareToCoords(sq);
        const x = file * TILE_SIZE;
        const y = (7 - rank) * TILE_SIZE;
        const g = new Graphics();

        if (actionMode === 'active') {
          g.rect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          g.fill({ color: 0x00e5ff, alpha: 0.3 });
          g.stroke({ width: 3.5, color: 0x00e5ff });
        } else if (actionMode === 'ult') {
          g.rect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          g.fill({ color: 0xfa412d, alpha: 0.34 });
          g.stroke({ width: 3.5, color: 0xffb703 });
        } else {
          const occupied = game.pieces.some((p) => p.square === sq);
          if (occupied) {
            g.circle(x + TILE_SIZE / 2, y + TILE_SIZE / 2, TILE_SIZE * 0.42);
            g.stroke({ width: 6, color: 0x000000, alpha: 0.22 });
          } else {
            g.circle(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 12);
            g.fill({ color: 0x000000, alpha: 0.22 });
          }
        }
        overlayLayer.addChild(g);
      }
    }

    // 4. Crisp 2.5D Pieces with Ground Drop Shadows & Status Badges
    for (const p of game.pieces) {
      const { file, rank } = squareToCoords(p.square);
      const cx = file * TILE_SIZE + TILE_SIZE / 2;
      const cy = (7 - rank) * TILE_SIZE * PERSPECTIVE_Y + (TILE_SIZE * PERSPECTIVE_Y) / 2;

      const container = new Container();
      container.position.set(cx, cy);
      container.zIndex = 8 - rank;
      container.eventMode = 'none';

      // Soft 2.5D contact shadow
      const shadow = new Graphics();
      shadow.ellipse(0, 18, 24, 9);
      shadow.fill({ color: 0x000000, alpha: 0.32 });
      container.addChild(shadow);

      // Raised 2.5D piece pedestal disc
      const base = new Graphics();
      base.ellipse(0, 12, 21, 9);
      base.fill(p.color === 'w' ? 0xffffff : 0x262421);
      base.stroke({
        width: 2,
        color: p.shielded ? 0x00e5ff : p.stunnedTurns > 0 ? 0xfa412d : p.color === 'w' ? 0x333333 : 0x111111,
      });
      container.addChild(base);

      // High-contrast piece glyph
      const glyph = new Text({
        text: PIECE_GLYPHS[p.color][p.type],
        style: new TextStyle({
          fontSize: 52,
          fill: p.color === 'w' ? 0xffffff : 0x1f1d1a,
          stroke: { color: p.color === 'w' ? 0x1f1d1a : 0xffffff, width: 2.5 },
          dropShadow: { color: 0x000000, alpha: 0.35, blur: 3, distance: 2 },
        }),
      });
      glyph.anchor.set(0.5, 0.62);
      glyph.position.set(0, 4);
      container.addChild(glyph);

      if (p.shielded) {
        const ring = new Graphics();
        ring.circle(0, -2, 31);
        ring.stroke({ width: 3, color: 0x00e5ff, alpha: 0.9 });
        container.addChild(ring);
      }

      if (p.stunnedTurns > 0) {
        const stunDot = new Graphics();
        stunDot.circle(20, -22, 8);
        stunDot.fill(0xfa412d);
        container.addChild(stunDot);
      }

      if (p.activeCooldown > 0) {
        const cdBg = new Graphics();
        cdBg.circle(-20, -20, 10);
        cdBg.fill(0x262421);
        cdBg.stroke({ width: 1.5, color: 0x00e5ff });
        container.addChild(cdBg);

        const cdText = new Text({
          text: String(p.activeCooldown),
          style: new TextStyle({ fontSize: 11, fontWeight: '700', fill: 0x00e5ff }),
        });
        cdText.anchor.set(0.5);
        cdText.position.set(-20, -20);
        container.addChild(cdText);
      }

      pieceLayer.addChild(container);
    }

    // 5. Crisp VFX Shockwave Ring on Capture / Active / Ult
    for (const ev of game.lastEvents) {
      if ((ev.type === 'ult' || ev.type === 'capture' || ev.type === 'active') && ev.to) {
        const { file, rank } = squareToCoords(ev.to);
        const cx = file * TILE_SIZE + TILE_SIZE / 2;
        const cy = (7 - rank) * TILE_SIZE * PERSPECTIVE_Y + (TILE_SIZE * PERSPECTIVE_Y) / 2;
        const burst = new Graphics();
        burst.circle(cx, cy, ev.type === 'ult' ? 46 : 30);
        burst.stroke({
          width: ev.type === 'ult' ? 5 : 3.5,
          color: ev.type === 'ult' ? 0xffb703 : ev.type === 'active' ? 0x00e5ff : 0xfa412d,
          alpha: 0.9,
        });
        vfxLayer.addChild(burst);
      }
    }
  }, [game, selectedSquare, actionMode, legalTargets, interactive]);

  return (
    <div className="w-full select-none">
      <div ref={hostRef} className="w-full" />
    </div>
  );
}
