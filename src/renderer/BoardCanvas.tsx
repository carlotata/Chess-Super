import { useEffect, useRef, useState } from 'react';
import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js';
import { FILES, RANKS, squareToCoords } from '../engine/boardUtils';
import type { PieceEntity, Square } from '../engine/types';
import { useGameStore } from '../store/gameStore';

// 1:1 Chess.com Classic Green Theme + Improved 2.5D depth
const LIGHT_TILE = 0xebecd0;
const DARK_TILE = 0x739552;
const HIGHLIGHT_YELLOW = 0xffff33;

const BOARD_SIZE = 640;
const TILE_SIZE = BOARD_SIZE / 8;
const PERSPECTIVE_Y = 0.94;

interface PieceAnim {
  container: Container;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  arcHeight: number;
  progress: number;
  duration: number;
}

interface VfxSpark {
  gfx: Graphics;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface VfxRing {
  gfx: Graphics;
  life: number;
  maxLife: number;
  maxScale: number;
}

/**
 * Draws a crisp, stylized 2.5D vector chess piece (no blurry Unicode glyphs).
 */
function buildVectorPiece(piece: PieceEntity): Container {
  const container = new Container();
  const isWhite = piece.color === 'w';
  const fill = isWhite ? 0xf8fafc : 0x262421;
  const shade = isWhite ? 0xdbe2ea : 0x161513;
  const stroke = isWhite ? 0x1e1c1a : 0xe5e7eb;
  const trim = piece.stunnedTurns > 0 ? 0xfa412d : isWhite ? 0x81b64c : 0xffb703;

  // Ground contact shadow
  const shadow = new Graphics();
  shadow.ellipse(0, 18, 24, 9);
  shadow.fill({ color: 0x000000, alpha: 0.34 });
  container.addChild(shadow);

  // 2.5D Beveled Pedestal
  const pedestal = new Graphics();
  pedestal.ellipse(0, 14, 22, 8);
  pedestal.fill(shade);
  pedestal.stroke({ width: 2, color: stroke });
  pedestal.ellipse(0, 10, 20, 7);
  pedestal.fill(fill);
  pedestal.stroke({ width: 2, color: stroke });
  container.addChild(pedestal);

  // Piece Silhouette
  const body = new Graphics();
  if (piece.type === 'p') {
    body.moveTo(-12, 10).lineTo(-7, -8).lineTo(7, -8).lineTo(12, 10).closePath();
    body.fill(fill).stroke({ width: 2.2, color: stroke });
    body.circle(0, -16, 10);
    body.fill(fill).stroke({ width: 2.2, color: stroke });
    // Collar accent
    body.rect(-9, -9, 18, 3.5).fill(trim);
  } else if (piece.type === 'r') {
    body.moveTo(-14, 10).lineTo(-11, -14).lineTo(-15, -14).lineTo(-15, -24).lineTo(-8, -24)
      .lineTo(-8, -19).lineTo(-3, -19).lineTo(-3, -24).lineTo(3, -24).lineTo(3, -19)
      .lineTo(8, -19).lineTo(8, -24).lineTo(15, -24).lineTo(15, -14).lineTo(11, -14)
      .lineTo(14, 10).closePath();
    body.fill(fill).stroke({ width: 2.2, color: stroke });
    body.rect(-11, -12, 22, 4).fill(trim);
  } else if (piece.type === 'n') {
    body.moveTo(-14, 10).lineTo(-11, -6).lineTo(-15, -14).lineTo(-6, -26).lineTo(4, -24)
      .lineTo(14, -14).lineTo(12, -6).lineTo(3, -10).lineTo(10, 10).closePath();
    body.fill(fill).stroke({ width: 2.2, color: stroke });
    // Glowing eye
    body.circle(2, -17, 2.6).fill(trim);
  } else if (piece.type === 'b') {
    body.moveTo(-13, 10).lineTo(-8, -10).quadraticCurveTo(0, -30, 8, -10).lineTo(13, 10).closePath();
    body.fill(fill).stroke({ width: 2.2, color: stroke });
    body.circle(0, -26, 4.5).fill(trim).stroke({ width: 1.5, color: stroke });
    body.moveTo(-4, -13).lineTo(4, -13).stroke({ width: 2, color: trim });
  } else if (piece.type === 'q') {
    body.moveTo(-15, 10).lineTo(-11, -12).lineTo(-17, -24).lineTo(-7, -16).lineTo(0, -28)
      .lineTo(7, -16).lineTo(17, -24).lineTo(11, -12).lineTo(15, 10).closePath();
    body.fill(fill).stroke({ width: 2.2, color: stroke });
    body.circle(0, -29, 3.8).fill(trim);
    body.circle(-17, -25, 2.8).fill(trim);
    body.circle(17, -25, 2.8).fill(trim);
  } else {
    // King
    body.moveTo(-15, 10).lineTo(-12, -14).quadraticCurveTo(0, -24, 12, -14).lineTo(15, 10).closePath();
    body.fill(fill).stroke({ width: 2.2, color: stroke });
    // Crown cross
    body.rect(-2.5, -34, 5, 14).fill(trim).stroke({ width: 1.4, color: stroke });
    body.rect(-8, -29, 16, 4.5).fill(trim).stroke({ width: 1.4, color: stroke });
  }
  container.addChild(body);

  // Bulwark Cyan Shield Ring
  if (piece.shielded) {
    const shield = new Graphics();
    shield.circle(0, -4, 30);
    shield.stroke({ width: 3, color: 0x00e5ff, alpha: 0.92 });
    container.addChild(shield);
  }

  // Stun Crimson Badge
  if (piece.stunnedTurns > 0) {
    const stun = new Graphics();
    stun.circle(19, -24, 7.5);
    stun.fill(0xfa412d);
    stun.stroke({ width: 1.5, color: 0xffffff });
    container.addChild(stun);
  }

  // Cooldown Pip
  if (piece.activeCooldown > 0) {
    const cdBg = new Graphics();
    cdBg.circle(-19, -22, 9.5);
    cdBg.fill(0x262421);
    cdBg.stroke({ width: 1.5, color: 0x00e5ff });
    container.addChild(cdBg);

    const cdText = new Text({
      text: String(piece.activeCooldown),
      style: new TextStyle({ fontSize: 11, fontWeight: '700', fill: 0x00e5ff }),
    });
    cdText.anchor.set(0.5);
    cdText.position.set(-19, -22);
    container.addChild(cdText);
  }

  return container;
}

export function BoardCanvas({ interactive = true }: { interactive?: boolean }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const appRef = useRef<Application | null>(null);
  const rootRef = useRef<Container | null>(null);
  const overlayLayerRef = useRef<Container | null>(null);
  const pieceLayerRef = useRef<Container | null>(null);
  const vfxLayerRef = useRef<Container | null>(null);

  const prevPositionsRef = useRef<Map<string, { x: number; y: number }>>(new Map());
  const animsRef = useRef<PieceAnim[]>([]);
  const sparksRef = useRef<VfxSpark[]>([]);
  const ringsRef = useRef<VfxRing[]>([]);
  const shakeRef = useRef<number>(0);

  const [ready, setReady] = useState(false);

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

        // 2.5D Extruded Board Lip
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

        // 64 Classic Chess.com Green/Cream Tiles + Inset Coordinates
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

        // Dramatic movement, shockwave, spark, & micro-shake ticker
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        app.ticker.add((ticker) => {
          const dt = ticker.deltaMS / 1000;

          // Animate sliding/leaping pieces
          const anims = animsRef.current;
          for (let i = anims.length - 1; i >= 0; i--) {
            const a = anims[i];
            a.progress = Math.min(1, a.progress + dt / a.duration);
            const t = 1 - Math.pow(1 - a.progress, 3); // cubic ease-out
            const arc = Math.sin(a.progress * Math.PI) * a.arcHeight;
            a.container.x = a.startX + (a.targetX - a.startX) * t;
            a.container.y = a.startY + (a.targetY - a.startY) * t - arc;
            // Subtle squash & stretch on landing
            const scalePop = a.progress < 0.85 ? 1 + Math.sin(a.progress * Math.PI) * 0.14 : 1;
            a.container.scale.set(scalePop);
            if (a.progress >= 1) {
              a.container.scale.set(1);
              anims.splice(i, 1);
            }
          }

          // Animate shockwave rings
          const rings = ringsRef.current;
          for (let i = rings.length - 1; i >= 0; i--) {
            const r = rings[i];
            r.life += dt;
            const p = Math.min(1, r.life / r.maxLife);
            r.gfx.scale.set(0.4 + p * r.maxScale);
            r.gfx.alpha = 1 - p;
            if (p >= 1) {
              vfxLayer.removeChild(r.gfx);
              r.gfx.destroy();
              rings.splice(i, 1);
            }
          }

          // Animate spark particles
          const sparks = sparksRef.current;
          for (let i = sparks.length - 1; i >= 0; i--) {
            const s = sparks[i];
            s.life += dt;
            const p = Math.min(1, s.life / s.maxLife);
            s.gfx.x += s.vx * dt * 60;
            s.gfx.y += s.vy * dt * 60;
            s.vy += 0.25 * dt * 60;
            s.gfx.alpha = 1 - p;
            s.gfx.scale.set(1 - p * 0.6);
            if (p >= 1) {
              vfxLayer.removeChild(s.gfx);
              s.gfx.destroy();
              sparks.splice(i, 1);
            }
          }

          // Micro screen-shake on Capture / Ult
          if (!reducedMotion && shakeRef.current > 0) {
            shakeRef.current = Math.max(0, shakeRef.current - dt * 4.5);
            const mag = shakeRef.current * 6;
            root.x = (Math.random() - 0.5) * mag;
            root.y = (Math.random() - 0.5) * mag;
          } else {
            root.x = 0;
            root.y = 0;
          }
        });

        appRef.current = app;
        rootRef.current = root;
        overlayLayerRef.current = overlayLayer;
        pieceLayerRef.current = pieceLayer;
        vfxLayerRef.current = vfxLayer;
        setReady(true);
      });

    return () => {
      destroyed = true;
      setReady(false);
      if (appRef.current) {
        appRef.current.destroy(true);
        appRef.current = null;
      }
    };
  }, [interactive]);

  // Sync pieces, telegraphs, dramatic movement, and VFX whenever state OR ready changes
  useEffect(() => {
    if (!ready) return;
    const overlayLayer = overlayLayerRef.current;
    const pieceLayer = pieceLayerRef.current;
    const vfxLayer = vfxLayerRef.current;
    if (!overlayLayer || !pieceLayer || !vfxLayer) return;

    overlayLayer.removeChildren();
    pieceLayer.removeChildren();
    animsRef.current = [];

    // 1. Yellow Last-Move Highlight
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

    // 2. Selected Square
    if (selectedSquare && interactive) {
      const { file, rank } = squareToCoords(selectedSquare);
      const sel = new Graphics();
      sel.rect(file * TILE_SIZE, (7 - rank) * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      sel.fill({ color: HIGHLIGHT_YELLOW, alpha: 0.55 });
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

    // 4. Render Stylized 2.5D Vector Pieces + Dramatic Movement Animation
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nextPositions = new Map<string, { x: number; y: number }>();

    for (const p of game.pieces) {
      const { file, rank } = squareToCoords(p.square);
      const targetX = file * TILE_SIZE + TILE_SIZE / 2;
      const targetY = (7 - rank) * TILE_SIZE * PERSPECTIVE_Y + (TILE_SIZE * PERSPECTIVE_Y) / 2;
      nextPositions.set(p.id, { x: targetX, y: targetY });

      const container = buildVectorPiece(p);
      container.zIndex = 8 - rank;
      container.eventMode = 'none';

      const prev = prevPositionsRef.current.get(p.id);
      if (!reducedMotion && prev && (Math.abs(prev.x - targetX) > 2 || Math.abs(prev.y - targetY) > 2)) {
        container.position.set(prev.x, prev.y);
        container.zIndex = 20; // Elevate moving piece above others
        animsRef.current.push({
          container,
          startX: prev.x,
          startY: prev.y,
          targetX,
          targetY,
          arcHeight: p.type === 'n' ? 42 : 20,
          progress: 0,
          duration: 0.22,
        });
      } else {
        container.position.set(targetX, targetY);
      }

      pieceLayer.addChild(container);
    }
    prevPositionsRef.current = nextPositions;

    // 5. Dramatic Shockwave Rings & Spark Bursts on Events
    if (!reducedMotion) {
      for (const ev of game.lastEvents) {
        if (!ev.to) continue;
        if (ev.type === 'capture' || ev.type === 'active' || ev.type === 'ult' || ev.type === 'shield-break') {
          const { file, rank } = squareToCoords(ev.to);
          const cx = file * TILE_SIZE + TILE_SIZE / 2;
          const cy = (7 - rank) * TILE_SIZE * PERSPECTIVE_Y + (TILE_SIZE * PERSPECTIVE_Y) / 2;
          const color =
            ev.type === 'ult' ? 0xffb703 : ev.type === 'active' || ev.type === 'shield-break' ? 0x00e5ff : 0xfa412d;

          const ring = new Graphics();
          ring.circle(0, 0, 26);
          ring.stroke({ width: ev.type === 'ult' ? 6 : 4, color });
          ring.position.set(cx, cy);
          vfxLayer.addChild(ring);
          ringsRef.current.push({
            gfx: ring,
            life: 0,
            maxLife: ev.type === 'ult' ? 0.55 : 0.35,
            maxScale: ev.type === 'ult' ? 2.8 : 1.7,
          });

          const count = ev.type === 'ult' ? 16 : 10;
          for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
            const speed = (ev.type === 'ult' ? 5.5 : 3.5) + Math.random() * 2.5;
            const spark = new Graphics();
            spark.circle(0, 0, ev.type === 'ult' ? 4.5 : 3.2);
            spark.fill(color);
            spark.position.set(cx, cy);
            vfxLayer.addChild(spark);
            sparksRef.current.push({
              gfx: spark,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 2.5,
              life: 0,
              maxLife: 0.35 + Math.random() * 0.2,
            });
          }

          if (ev.type === 'ult') shakeRef.current = 1.0;
          else if (ev.type === 'capture') shakeRef.current = 0.55;
        }
      }
    }
  }, [ready, game, selectedSquare, actionMode, legalTargets, interactive]);

  return (
    <div className="w-full select-none">
      <div ref={hostRef} className="w-full" />
    </div>
  );
}
