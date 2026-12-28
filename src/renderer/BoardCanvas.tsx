import { useEffect, useRef } from 'react';
import { FILES, RANKS, squareToCoords } from '../engine/boardUtils';
import { getHeroById } from '../engine/loadouts';
import type { Square } from '../engine/types';
import { useGameStore } from '../store/gameStore';
import { drawHeroPiece2D } from './heroArt2D';

const BOARD_PX = 640;
const TILE = BOARD_PX / 8;
const PERSPECTIVE_Y = 0.92;
const CANVAS_W = BOARD_PX + 16;
const CANVAS_H = Math.round(BOARD_PX * PERSPECTIVE_Y) + 28;
const PAD_X = 8;
const PAD_Y = 8;

interface PieceAnim {
  pieceId: string;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  arcHeight: number;
  color: string;
  progress: number;
  duration: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

interface Shockwave {
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
  maxRadius: number;
}

interface EnergyBeam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
}

interface SlashArc {
  x: number;
  y: number;
  color: string;
  angle: number;
  life: number;
  maxLife: number;
}

interface FloatingCallout {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

/**
 * Pure 2.5D HiDPI Canvas Board Renderer.
 * Zero WebGL/Three.js overhead, 0ms instant first-frame render, locked 60-120 FPS,
 * unique per-hero 2.5D character art, motion trails, shockwave rings, and micro-shake.
 */
export function BoardCanvas({ interactive = true }: { interactive?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevPosRef = useRef<Map<string, { x: number; y: number }>>(new Map());
  const animsRef = useRef<Map<string, PieceAnim>>(new Map());
  const sparksRef = useRef<Spark[]>([]);
  const ringsRef = useRef<Shockwave[]>([]);
  const beamsRef = useRef<EnergyBeam[]>([]);
  const slashesRef = useRef<SlashArc[]>([]);
  const calloutsRef = useRef<FloatingCallout[]>([]);
  const flashRef = useRef<{ alpha: number; color: string }>({ alpha: 0, color: '#F5A623' });
  const hitStopRef = useRef<number>(0);
  const shakeRef = useRef<number>(0);
  const hoverSqRef = useRef<Square | null>(null);

  const game = useGameStore((s) => s.game);
  const selectedSquare = useGameStore((s) => s.selectedSquare);
  const actionMode = useGameStore((s) => s.actionMode);
  const legalTargets = useGameStore((s) => s.legalTargets);

  // Trigger dramatic animations & VFX when game state updates
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nextPos = new Map<string, { x: number; y: number }>();

    for (const p of game.pieces) {
      const { file, rank } = squareToCoords(p.square);
      const tx = PAD_X + file * TILE + TILE / 2;
      const ty = PAD_Y + (7 - rank) * TILE * PERSPECTIVE_Y + (TILE * PERSPECTIVE_Y) / 2;
      nextPos.set(p.id, { x: tx, y: ty });

      const prev = prevPosRef.current.get(p.id);
      if (!reducedMotion && prev && (Math.abs(prev.x - tx) > 2 || Math.abs(prev.y - ty) > 2)) {
        const hero = getHeroById(p.heroId);
        animsRef.current.set(p.id, {
          pieceId: p.id,
          startX: prev.x,
          startY: prev.y,
          targetX: tx,
          targetY: ty,
          arcHeight: p.type === 'n' ? 46 : 20,
          color: hero?.accent ?? '#F5A623',
          progress: 0,
          duration: 0.22,
        });
      }
    }
    prevPosRef.current = nextPos;

    if (!reducedMotion) {
      for (const ev of game.lastEvents) {
        if (!ev.to) continue;
        if (ev.type === 'capture' || ev.type === 'active' || ev.type === 'ult' || ev.type === 'shield-break') {
          const { file, rank } = squareToCoords(ev.to);
          const cx = PAD_X + file * TILE + TILE / 2;
          const cy = PAD_Y + (7 - rank) * TILE * PERSPECTIVE_Y + (TILE * PERSPECTIVE_Y) / 2;
          const color =
            ev.type === 'ult' ? '#F5A623' : ev.type === 'active' || ev.type === 'shield-break' ? '#22D3EE' : '#F43F5E';

          ringsRef.current.push({
            x: cx,
            y: cy,
            color,
            life: 0,
            maxLife: ev.type === 'ult' ? 0.6 : 0.36,
            maxRadius: ev.type === 'ult' ? 105 : 56,
          });

          // Directional Energy Beam for Active/Ult with from -> to
          if ((ev.type === 'ult' || ev.type === 'active') && ev.from && ev.from !== ev.to) {
            const fc = squareToCoords(ev.from);
            beamsRef.current.push({
              x1: PAD_X + fc.file * TILE + TILE / 2,
              y1: PAD_Y + (7 - fc.rank) * TILE * PERSPECTIVE_Y + (TILE * PERSPECTIVE_Y) / 2,
              x2: cx,
              y2: cy,
              color,
              life: 0,
              maxLife: ev.type === 'ult' ? 0.45 : 0.28,
            });
          }

          // Dramatic Slash Arc on Capture
          if (ev.type === 'capture') {
            slashesRef.current.push({
              x: cx,
              y: cy,
              color: '#F43F5E',
              angle: -Math.PI / 4 + (Math.random() - 0.5) * 0.6,
              life: 0,
              maxLife: 0.26,
            });
            hitStopRef.current = 0.045;
          }

          // Floating Tactical Combat Callout
          if (ev.label || ev.type === 'ult' || ev.type === 'shield-break') {
            calloutsRef.current.push({
              x: cx,
              y: cy - 24,
              text: ev.label ?? (ev.type === 'ult' ? 'ULTIMATE!' : 'SHIELD BREAK!'),
              color,
              life: 0,
              maxLife: 0.95,
            });
          }

          const count = ev.type === 'ult' ? 28 : 14;
          for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
            const spd = (ev.type === 'ult' ? 280 : 170) + Math.random() * 100;
            sparksRef.current.push({
              x: cx,
              y: cy,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd - 70,
              color,
              life: 0,
              maxLife: 0.42 + Math.random() * 0.22,
              size: ev.type === 'ult' ? 4.8 : 3.4,
            });
          }

          if (ev.type === 'ult') {
            shakeRef.current = 1.0;
            hitStopRef.current = 0.07;
            flashRef.current = { alpha: 0.26, color: '#F5A623' };
          } else if (ev.type === 'capture') {
            shakeRef.current = 0.6;
            flashRef.current = { alpha: 0.14, color: '#F43F5E' };
          }
        }
      }
    }
  }, [game]);

  // 60-120 FPS Pure 2.5D Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;

    let lastTime = performance.now();
    let rafId = 0;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Hit-stop impact freeze frames (briefly freezes VFX/anims for maximum punch)
      if (hitStopRef.current > 0) {
        hitStopRef.current = Math.max(0, hitStopRef.current - rawDt);
        return;
      }
      const dt = rawDt;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // Micro screen-shake
      if (shakeRef.current > 0) {
        shakeRef.current = Math.max(0, shakeRef.current - dt * 4.5);
        const mag = shakeRef.current * 7;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      // 2.5D Extruded Obsidian Frame & Gold Lip
      const boardH = BOARD_PX * PERSPECTIVE_Y;
      ctx.fillStyle = '#0B0E14';
      ctx.beginPath();
      ctx.roundRect(2, 6, BOARD_PX + 12, boardH + 18, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 166, 35, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 64 Warm Parchment (#E8E2D2) & Tactical Slate (#3D4859) Tiles
      for (let rank = 7; rank >= 0; rank--) {
        for (let file = 0; file < 8; file++) {
          const isLight = (file + rank) % 2 === 1;
          const tx = PAD_X + file * TILE;
          const ty = PAD_Y + (7 - rank) * TILE * PERSPECTIVE_Y;
          const th = TILE * PERSPECTIVE_Y;

          ctx.fillStyle = isLight ? '#E8E2D2' : '#3D4859';
          ctx.fillRect(tx, ty, TILE, th);

          // Inset coordinates
          if (file === 0) {
            ctx.fillStyle = isLight ? '#3D4859' : '#E8E2D2';
            ctx.font = '700 11px "JetBrains Mono", monospace';
            ctx.fillText(RANKS[rank], tx + 4, ty + 13);
          }
          if (rank === 0) {
            ctx.fillStyle = isLight ? '#3D4859' : '#E8E2D2';
            ctx.font = '700 11px "JetBrains Mono", monospace';
            ctx.fillText(FILES[file], tx + TILE - 11, ty + th - 4);
          }
        }
      }

      // Last-Move Gold Highlight
      const lastRecord = game.moveHistory[game.moveHistory.length - 1];
      if (lastRecord) {
        const fromSq = lastRecord.action.from;
        const toSq = lastRecord.action.kind === 'move' ? lastRecord.action.to : lastRecord.action.target;
        [fromSq, toSq].forEach((sq) => {
          const { file, rank } = squareToCoords(sq);
          ctx.fillStyle = 'rgba(245, 166, 35, 0.34)';
          ctx.fillRect(PAD_X + file * TILE, PAD_Y + (7 - rank) * TILE * PERSPECTIVE_Y, TILE, TILE * PERSPECTIVE_Y);
        });
      }

      // Hover Highlight
      if (interactive && hoverSqRef.current) {
        const { file, rank } = squareToCoords(hoverSqRef.current);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(
          PAD_X + file * TILE + 1,
          PAD_Y + (7 - rank) * TILE * PERSPECTIVE_Y + 1,
          TILE - 2,
          TILE * PERSPECTIVE_Y - 2,
        );
      }

      // Selected Square
      if (interactive && selectedSquare) {
        const { file, rank } = squareToCoords(selectedSquare);
        ctx.fillStyle = 'rgba(245, 166, 35, 0.45)';
        ctx.fillRect(PAD_X + file * TILE, PAD_Y + (7 - rank) * TILE * PERSPECTIVE_Y, TILE, TILE * PERSPECTIVE_Y);
      }

      // Legal Move / Active / Ult Telegraphs
      if (interactive) {
        for (const sq of legalTargets) {
          const { file, rank } = squareToCoords(sq);
          const tx = PAD_X + file * TILE;
          const ty = PAD_Y + (7 - rank) * TILE * PERSPECTIVE_Y;
          const th = TILE * PERSPECTIVE_Y;

          if (actionMode === 'active' || actionMode === 'ult') {
            ctx.fillStyle = actionMode === 'active' ? 'rgba(34, 211, 238, 0.28)' : 'rgba(244, 63, 94, 0.32)';
            ctx.fillRect(tx + 2, ty + 2, TILE - 4, th - 4);
            ctx.strokeStyle = actionMode === 'active' ? '#22D3EE' : '#F5A623';
            ctx.lineWidth = 3;
            ctx.strokeRect(tx + 2, ty + 2, TILE - 4, th - 4);
          } else {
            const occupied = game.pieces.some((p) => p.square === sq);
            ctx.beginPath();
            if (occupied) {
              ctx.strokeStyle = 'rgba(15, 18, 24, 0.4)';
              ctx.lineWidth = 5;
              ctx.arc(tx + TILE / 2, ty + th / 2, 28, 0, Math.PI * 2);
              ctx.stroke();
            } else {
              ctx.fillStyle = 'rgba(15, 18, 24, 0.32)';
              ctx.arc(tx + TILE / 2, ty + th / 2, 10, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // Sort pieces back-to-front by rank for true 2.5D depth overlap
      const sortedPieces = [...game.pieces].sort(
        (a, b) => squareToCoords(b.square).rank - squareToCoords(a.square).rank,
      );

      for (const p of sortedPieces) {
        const { file, rank } = squareToCoords(p.square);
        let px = PAD_X + file * TILE + TILE / 2;
        let py = PAD_Y + (7 - rank) * TILE * PERSPECTIVE_Y + (TILE * PERSPECTIVE_Y) / 2;
        let popScale = 1;

        const anim = animsRef.current.get(p.id);
        if (anim) {
          anim.progress = Math.min(1, anim.progress + dt / anim.duration);
          const ease = 1 - Math.pow(1 - anim.progress, 3);
          const arc = Math.sin(anim.progress * Math.PI) * anim.arcHeight;
          px = anim.startX + (anim.targetX - anim.startX) * ease;
          py = anim.startY + (anim.targetY - anim.startY) * ease - arc;
          popScale = 1 + Math.sin(anim.progress * Math.PI) * 0.16;

          // Hero-colored motion trail
          ctx.strokeStyle = anim.color;
          ctx.globalAlpha = 0.55 * (1 - anim.progress);
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(anim.startX, anim.startY);
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.globalAlpha = 1;

          if (anim.progress >= 1) animsRef.current.delete(p.id);
        }

        const isSelected = interactive && selectedSquare === p.square;
        drawHeroPiece2D({
          ctx,
          x: px,
          y: isSelected ? py - 6 : py,
          scale: isSelected ? popScale * 1.07 : popScale,
          type: p.type,
          heroId: p.heroId,
          color: p.color,
          shielded: p.shielded,
          stunned: p.stunnedTurns > 0,
          cooldown: p.activeCooldown,
        });
      }

      // Additive Glowing VFX Pass (Beams, Slash Arcs, Shockwaves, Sparks)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Energy Beams
      for (let i = beamsRef.current.length - 1; i >= 0; i--) {
        const b = beamsRef.current[i];
        b.life += dt;
        const p = Math.min(1, b.life / b.maxLife);
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = (1 - p) * 0.85;
        ctx.lineWidth = 14 * (1 - p * 0.6);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        // White-hot inner beam core
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4 * (1 - p * 0.5);
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
        if (p >= 1) beamsRef.current.splice(i, 1);
      }

      // Capture Slash Arcs
      for (let i = slashesRef.current.length - 1; i >= 0; i--) {
        const sl = slashesRef.current[i];
        sl.life += dt;
        const p = Math.min(1, sl.life / sl.maxLife);
        ctx.save();
        ctx.translate(sl.x, sl.y);
        ctx.rotate(sl.angle);
        ctx.strokeStyle = sl.color;
        ctx.globalAlpha = 1 - p;
        ctx.lineWidth = 8 * (1 - p * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, 32 + p * 12, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();
        ctx.restore();
        if (p >= 1) slashesRef.current.splice(i, 1);
      }

      // Shockwave Rings
      for (let i = ringsRef.current.length - 1; i >= 0; i--) {
        const r = ringsRef.current[i];
        r.life += dt;
        const p = Math.min(1, r.life / r.maxLife);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = 1 - p;
        ctx.lineWidth = 6 * (1 - p * 0.5);
        ctx.beginPath();
        ctx.arc(r.x, r.y, 12 + p * r.maxRadius, 0, Math.PI * 2);
        ctx.stroke();
        if (p >= 1) ringsRef.current.splice(i, 1);
      }

      // Spark Bursts
      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const s = sparksRef.current[i];
        s.life += dt;
        const p = Math.min(1, s.life / s.maxLife);
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 340 * dt;
        ctx.fillStyle = s.color;
        ctx.globalAlpha = 1 - p;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (1 - p * 0.5), 0, Math.PI * 2);
        ctx.fill();
        if (p >= 1) sparksRef.current.splice(i, 1);
      }
      ctx.restore();

      // Impact Screen Flash
      if (flashRef.current.alpha > 0.005) {
        ctx.fillStyle = flashRef.current.color;
        ctx.globalAlpha = flashRef.current.alpha;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.globalAlpha = 1;
        flashRef.current.alpha = Math.max(0, flashRef.current.alpha - dt * 1.4);
      }

      // Floating Tactical Combat Callouts
      for (let i = calloutsRef.current.length - 1; i >= 0; i--) {
        const c = calloutsRef.current[i];
        c.life += dt;
        const p = Math.min(1, c.life / c.maxLife);
        const cy = c.y - p * 34;
        ctx.save();
        ctx.globalAlpha = p < 0.7 ? 1 : (1 - p) / 0.3;
        ctx.font = '800 13px "Syne", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#0F1218';
        ctx.lineWidth = 3.5;
        ctx.strokeText(c.text, c.x, cy);
        ctx.fillStyle = c.color;
        ctx.fillText(c.text, c.x, cy);
        ctx.restore();
        if (p >= 1) calloutsRef.current.splice(i, 1);
      }

      ctx.restore();
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [game, selectedSquare, actionMode, legalTargets, interactive]);

  const getSquareFromEvent = (e: React.PointerEvent<HTMLCanvasElement>): Square | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * CANVAS_W - PAD_X;
    const y = ((e.clientY - rect.top) / rect.height) * CANVAS_H - PAD_Y;
    const file = Math.floor(x / TILE);
    const rank = 7 - Math.floor(y / (TILE * PERSPECTIVE_Y));
    if (file < 0 || file > 7 || rank < 0 || rank > 7) return null;
    return `${FILES[file]}${RANKS[rank]}` as Square;
  };

  return (
    <div className="w-full select-none">
      <canvas
        ref={canvasRef}
        onPointerMove={(e) => {
          if (interactive) hoverSqRef.current = getSquareFromEvent(e);
        }}
        onPointerLeave={() => {
          hoverSqRef.current = null;
        }}
        onPointerDown={(e) => {
          if (!interactive) return;
          const sq = getSquareFromEvent(e);
          if (sq) useGameStore.getState().selectSquare(sq);
        }}
        className={`w-full h-auto block ${interactive ? 'cursor-pointer' : ''}`}
      />
    </div>
  );
}
