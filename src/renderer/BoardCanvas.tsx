import { useEffect, useRef } from 'react';
import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import { FILES, RANKS, squareToCoords } from '../engine/boardUtils';
import type { PieceType, Square } from '../engine/types';
import { useGameStore } from '../store/gameStore';

const PIECE_GLYPHS: Record<'w' | 'b', Record<PieceType, string>> = {
  w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
  b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' },
};

const BOARD_SIZE = 576;
const TILE_SIZE = BOARD_SIZE / 8;

export function BoardCanvas() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const appRef = useRef<Application | null>(null);
  const boardLayerRef = useRef<Container | null>(null);
  const overlayLayerRef = useRef<Container | null>(null);
  const pieceLayerRef = useRef<Container | null>(null);
  const vfxLayerRef = useRef<Container | null>(null);

  const game = useGameStore((s) => s.game);
  const selectedSquare = useGameStore((s) => s.selectedSquare);
  const actionMode = useGameStore((s) => s.actionMode);
  const legalTargets = useGameStore((s) => s.legalTargets);
  const selectSquare = useGameStore((s) => s.selectSquare);

  // Initialize PixiJS v8 Application once
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let destroyed = false;

    const app = new Application();
    void app
      .init({
        width: BOARD_SIZE + 48,
        height: Math.round(BOARD_SIZE * 0.88) + 64,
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
        app.canvas.style.maxWidth = '620px';
        app.canvas.style.display = 'block';
        app.canvas.style.margin = '0 auto';
        host.appendChild(app.canvas);

        // 2.5D Tilted Board Root Container
        const root = new Container();
        root.position.set(24, 20);
        app.stage.addChild(root);

        // 2.5D Extruded Slab Thickness underneath the board
        const slab = new Graphics();
        slab.roundRect(-6, 14, BOARD_SIZE + 12, BOARD_SIZE * 0.86 + 18, 14);
        slab.fill(0x0b0e14);
        slab.stroke({ width: 2, color: 0xffb703, alpha: 0.45 });
        root.addChild(slab);

        const boardLayer = new Container();
        boardLayer.scale.set(1, 0.86); // Pure 2.5D angled foreshortening
        root.addChild(boardLayer);

        const overlayLayer = new Container();
        overlayLayer.scale.set(1, 0.86);
        root.addChild(overlayLayer);

        const pieceLayer = new Container();
        pieceLayer.sortableChildren = true;
        root.addChild(pieceLayer);

        const vfxLayer = new Container();
        root.addChild(vfxLayer);

        // Static 8x8 tiles
        for (let rank = 7; rank >= 0; rank--) {
          for (let file = 0; file < 8; file++) {
            const sq = `${FILES[file]}${RANKS[rank]}` as Square;
            const isLight = (file + rank) % 2 === 1;
            const x = file * TILE_SIZE;
            const y = (7 - rank) * TILE_SIZE;

            const tile = new Graphics();
            tile.rect(x, y, TILE_SIZE, TILE_SIZE);
            tile.fill(isLight ? 0xd8dee9 : 0x232a38);
            tile.eventMode = 'static';
            tile.cursor = 'pointer';
            tile.on('pointerdown', () => {
              useGameStore.getState().selectSquare(sq);
            });
            boardLayer.addChild(tile);

            // Coordinate labels on edges
            if (file === 0) {
              const rankText = new Text({
                text: RANKS[rank],
                style: new TextStyle({
                  fontSize: 12,
                  fontWeight: '700',
                  fill: isLight ? 0x232a38 : 0x94a3b8,
                }),
              });
              rankText.position.set(x + 4, y + 3);
              boardLayer.addChild(rankText);
            }
            if (rank === 0) {
              const fileText = new Text({
                text: FILES[file],
                style: new TextStyle({
                  fontSize: 12,
                  fontWeight: '700',
                  fill: isLight ? 0x232a38 : 0x94a3b8,
                }),
              });
              fileText.position.set(x + TILE_SIZE - 13, y + TILE_SIZE - 16);
              boardLayer.addChild(fileText);
            }
          }
        }

        appRef.current = app;
        boardLayerRef.current = boardLayer;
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
  }, [selectSquare]);

  // Sync pieces, telegraphs, and VFX whenever game state changes
  useEffect(() => {
    const overlayLayer = overlayLayerRef.current;
    const pieceLayer = pieceLayerRef.current;
    const vfxLayer = vfxLayerRef.current;
    if (!overlayLayer || !pieceLayer || !vfxLayer) return;

    overlayLayer.removeChildren();
    pieceLayer.removeChildren();
    vfxLayer.removeChildren();

    // 0. Last move highlight
    const lastRecord = game.moveHistory[game.moveHistory.length - 1];
    if (lastRecord) {
      const fromSq = lastRecord.action.from;
      const toSq = lastRecord.action.kind === 'move' ? lastRecord.action.to : lastRecord.action.target;
      [fromSq, toSq].forEach((sq) => {
        const { file, rank } = squareToCoords(sq);
        const hl = new Graphics();
        hl.rect(file * TILE_SIZE, (7 - rank) * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        hl.fill({ color: 0xffb703, alpha: 0.18 });
        overlayLayer.addChild(hl);
      });
    }

    // 1. Selected square highlight
    if (selectedSquare) {
      const { file, rank } = squareToCoords(selectedSquare);
      const sel = new Graphics();
      sel.rect(file * TILE_SIZE, (7 - rank) * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      sel.fill({ color: 0xffb703, alpha: 0.35 });
      sel.stroke({ width: 3, color: 0xffb703 });
      overlayLayer.addChild(sel);
    }

    // 2. Legal move / Active / Ult telegraphs
    for (const sq of legalTargets) {
      const { file, rank } = squareToCoords(sq);
      const x = file * TILE_SIZE;
      const y = (7 - rank) * TILE_SIZE;
      const g = new Graphics();

      if (actionMode === 'active') {
        g.rect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        g.fill({ color: 0x00e5ff, alpha: 0.28 });
        g.stroke({ width: 3, color: 0x00e5ff });
      } else if (actionMode === 'ult') {
        g.rect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        g.fill({ color: 0xff3b5c, alpha: 0.34 });
        g.stroke({ width: 3, color: 0xffb703 });
      } else {
        g.circle(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 11);
        g.fill({ color: 0xffb703, alpha: 0.72 });
      }
      overlayLayer.addChild(g);
    }

    // 3. Render 2.5D Pieces with row-based depth sorting
    for (const p of game.pieces) {
      const { file, rank } = squareToCoords(p.square);
      const cx = file * TILE_SIZE + TILE_SIZE / 2;
      const cy = (7 - rank) * TILE_SIZE * 0.86 + (TILE_SIZE * 0.86) / 2;

      const container = new Container();
      container.position.set(cx, cy);
      container.zIndex = 8 - rank; // Front pieces render over back pieces
      container.eventMode = 'none';

      // Ground drop shadow
      const shadow = new Graphics();
      shadow.ellipse(0, 14, 24, 10);
      shadow.fill({ color: 0x000000, alpha: 0.45 });
      container.addChild(shadow);

      // 2.5D Pedestal Base
      const base = new Graphics();
      base.ellipse(0, 8, 22, 12);
      base.fill(p.color === 'w' ? 0xf8fafc : 0x1e293b);
      base.stroke({
        width: 2.5,
        color: p.shielded ? 0x00e5ff : p.stunnedTurns > 0 ? 0xff3b5c : p.color === 'w' ? 0x475569 : 0xffb703,
      });
      container.addChild(base);

      // Piece Glyph elevated above pedestal
      const glyph = new Text({
        text: PIECE_GLYPHS[p.color][p.type],
        style: new TextStyle({
          fontSize: 42,
          fill: p.color === 'w' ? 0xffffff : 0x0f172a,
          stroke: { color: p.color === 'w' ? 0x0f172a : 0xffb703, width: 3 },
          dropShadow: { color: 0x000000, alpha: 0.5, blur: 4, distance: 3 },
        }),
      });
      glyph.anchor.set(0.5, 0.65);
      glyph.position.set(0, 2);
      container.addChild(glyph);

      // Shield Aura Ring
      if (p.shielded) {
        const ring = new Graphics();
        ring.circle(0, -4, 28);
        ring.stroke({ width: 3, color: 0x00e5ff, alpha: 0.85 });
        container.addChild(ring);
      }

      // Stun Indicator
      if (p.stunnedTurns > 0) {
        const stunBadge = new Text({
          text: '⚡',
          style: new TextStyle({ fontSize: 18 }),
        });
        stunBadge.anchor.set(0.5);
        stunBadge.position.set(18, -22);
        container.addChild(stunBadge);
      }

      // Active Cooldown Pip
      if (p.activeCooldown > 0) {
        const cdBg = new Graphics();
        cdBg.circle(-18, -18, 9);
        cdBg.fill(0x12151c);
        cdBg.stroke({ width: 1.5, color: 0x00e5ff });
        container.addChild(cdBg);

        const cdText = new Text({
          text: String(p.activeCooldown),
          style: new TextStyle({ fontSize: 11, fontWeight: '700', fill: 0x00e5ff }),
        });
        cdText.anchor.set(0.5);
        cdText.position.set(-18, -18);
        container.addChild(cdText);
      }

      pieceLayer.addChild(container);
    }

    // 4. VFX Ring on Ult or Capture
    for (const ev of game.lastEvents) {
      if ((ev.type === 'ult' || ev.type === 'capture') && ev.to) {
        const { file, rank } = squareToCoords(ev.to);
        const cx = file * TILE_SIZE + TILE_SIZE / 2;
        const cy = (7 - rank) * TILE_SIZE * 0.86 + (TILE_SIZE * 0.86) / 2;
        const burst = new Graphics();
        burst.circle(cx, cy, ev.type === 'ult' ? 42 : 26);
        burst.stroke({ width: ev.type === 'ult' ? 5 : 3, color: ev.type === 'ult' ? 0xffb703 : 0xff3b5c, alpha: 0.9 });
        vfxLayer.addChild(burst);
      }
    }
  }, [game, selectedSquare, actionMode, legalTargets]);

  return (
    <div className="relative w-full flex items-center justify-center select-none">
      <div ref={hostRef} className="w-full max-w-[620px] rounded-2xl overflow-hidden" />
    </div>
  );
}
