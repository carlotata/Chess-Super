import { useEffect, useRef } from 'react';
import type { RookieAnimState } from '../store/gameStore';

interface RookieSpriteProps {
  state?: RookieAnimState;
  size?: number;
  className?: string;
}

/**
 * Procedural 2D Sprite Sheet renderer for Rookie (Obsidian Rook Golem mascot).
 * Frame 0 serves as the brand logo; animates idle, charge, slam, and taunt states,
 * and respects prefers-reduced-motion by locking to Frame 0.
 */
export function RookieSprite({ state = 'idle', size = 48, className = '' }: RookieSpriteProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let rafId = 0;
    let lastTime = 0;

    const fpsMap: Record<RookieAnimState, number> = {
      idle: 8,
      charge: 14,
      slam: 18,
      taunt: 10,
    };

    const drawFrame = (f: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const t = reducedMotion ? 0 : f;
      const bob = state === 'idle' ? Math.sin(t * 0.6) * 3 : state === 'slam' ? (t % 6 < 3 ? -8 : 4) : 0;
      const shakeX = state === 'charge' && !reducedMotion ? (t % 2 === 0 ? -2 : 2) : 0;

      ctx.save();
      ctx.translate(w / 2 + shakeX, h / 2 + bob);

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 44 - bob * 0.5, 32, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Floating Crown Shard
      const crownY = -44 + (reducedMotion ? 0 : Math.cos(t * 0.7) * 3);
      ctx.fillStyle = '#FFB703';
      ctx.beginPath();
      ctx.moveTo(-18, crownY + 8);
      ctx.lineTo(-10, crownY - 6);
      ctx.lineTo(0, crownY + 2);
      ctx.lineTo(10, crownY - 6);
      ctx.lineTo(18, crownY + 8);
      ctx.lineTo(12, crownY + 14);
      ctx.lineTo(-12, crownY + 14);
      ctx.closePath();
      ctx.fill();

      // Obsidian Rook Body
      ctx.fillStyle = '#232A38';
      ctx.strokeStyle = '#D8DEE9';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-28, -22);
      ctx.lineTo(-14, -22);
      ctx.lineTo(-14, -12);
      ctx.lineTo(-4, -12);
      ctx.lineTo(-4, -22);
      ctx.lineTo(4, -22);
      ctx.lineTo(4, -12);
      ctx.lineTo(14, -12);
      ctx.lineTo(14, -22);
      ctx.lineTo(28, -22);
      ctx.lineTo(28, 0);
      ctx.lineTo(20, 8);
      ctx.lineTo(20, 30);
      ctx.lineTo(28, 38);
      ctx.lineTo(28, 44);
      ctx.lineTo(-28, 44);
      ctx.lineTo(-28, 38);
      ctx.lineTo(-20, 30);
      ctx.lineTo(-20, 8);
      ctx.lineTo(-28, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Molten Visor Crack
      ctx.strokeStyle = state === 'charge' ? '#00E5FF' : '#FFB703';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, 4);
      ctx.lineTo(-2, 0);
      ctx.lineTo(6, 8);
      ctx.lineTo(18, 2);
      ctx.stroke();

      // Core Glow
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath();
      ctx.arc(0, 4, state === 'charge' ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    drawFrame(0);
    if (reducedMotion) return;

    const loop = (time: number) => {
      const interval = 1000 / fpsMap[state];
      if (time - lastTime >= interval) {
        lastTime = time;
        frame = (frame + 1) % 24;
        drawFrame(frame);
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [state]);

  return (
    <canvas
      ref={canvasRef}
      width={128}
      height={128}
      style={{ width: size, height: size }}
      className={className}
      aria-label="Rookie Mascot"
    />
  );
}
