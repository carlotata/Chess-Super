import { getHeroById } from '../engine/loadouts';
import type { Color, PieceType } from '../engine/types';

export interface DrawHeroPieceOptions {
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  scale?: number;
  type: PieceType;
  heroId: string;
  color: Color;
  shielded?: boolean;
  stunned?: boolean;
  cooldown?: number;
}

/**
 * Crisp Pure 2.5D illustrated hero piece renderer (Canvas 2D).
 * Gives every Hero variant (e.g., Death Knight vs Templar, Berserker vs Vanguard)
 * its own distinctive crest, aura, visor/eyes, and 2.5D beveled pedestal.
 */
export function drawHeroPiece2D({
  ctx,
  x,
  y,
  scale = 1,
  type,
  heroId,
  color,
  shielded = false,
  stunned = false,
  cooldown = 0,
}: DrawHeroPieceOptions): void {
  const hero = getHeroById(heroId);
  const accent = stunned ? '#F43F5E' : (hero?.accent ?? (color === 'w' ? '#22D3EE' : '#F5A623'));
  const isWhite = color === 'w';
  const fill = isWhite ? '#F3EFE4' : '#232936';
  const shade = isWhite ? '#D2C9B6' : '#141820';
  const stroke = isWhite ? '#181C24' : '#E2E8F0';

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 1. Soft 2.5D Ground Contact Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 20, 24, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Subtle Hero Aura Ring on Base (e.g. Necro Violet for Death Knight)
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 17, 25, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 3. 2.5D Beveled Pedestal
  ctx.fillStyle = shade;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 16, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(0, 12, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 4. Sculpted 2.5D Hero Silhouette
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';

  if (type === 'p') {
    // Body
    ctx.beginPath();
    ctx.moveTo(-12, 11);
    ctx.lineTo(-7, -8);
    ctx.lineTo(7, -8);
    ctx.lineTo(12, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.beginPath();
    ctx.arc(0, -16, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Variant Detail: Berserker horns vs Vanguard visor
    ctx.fillStyle = accent;
    if (heroId === 'p-berserker') {
      ctx.beginPath();
      ctx.moveTo(-9, -20);
      ctx.lineTo(-15, -29);
      ctx.lineTo(-4, -24);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(9, -20);
      ctx.lineTo(15, -29);
      ctx.lineTo(4, -24);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(-8, -18, 16, 4);
    }
  } else if (type === 'n') {
    // Sculpted Knight Horse-Head
    ctx.beginPath();
    ctx.moveTo(-13, 11);
    ctx.lineTo(-10, -4);
    ctx.quadraticCurveTo(-16, -18, -4, -28);
    ctx.lineTo(2, -33); // Ear
    ctx.lineTo(6, -26);
    ctx.lineTo(16, -15); // Muzzle
    ctx.lineTo(13, -7);
    ctx.lineTo(4, -10);
    ctx.lineTo(11, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Variant Detail: Death Knight glowing necro-violet eyes + horn vs Templar gold plume
    ctx.fillStyle = accent;
    if (heroId === 'n-deathknight') {
      // Glowing eye
      ctx.beginPath();
      ctx.arc(4, -18, 3, 0, Math.PI * 2);
      ctx.fill();
      // Necro crest horn
      ctx.beginPath();
      ctx.moveTo(-6, -26);
      ctx.lineTo(-14, -36);
      ctx.lineTo(-1, -29);
      ctx.closePath();
      ctx.fill();
    } else {
      // Templar golden plume
      ctx.beginPath();
      ctx.moveTo(-4, -28);
      ctx.quadraticCurveTo(-18, -32, -16, -14);
      ctx.lineTo(-10, -18);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(1, -19, 6, 3);
    }
  } else if (type === 'b') {
    ctx.beginPath();
    ctx.moveTo(-13, 11);
    ctx.lineTo(-8, -10);
    ctx.quadraticCurveTo(0, -32, 8, -10);
    ctx.lineTo(13, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Miter gem & slash
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, -27, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-4, -15);
    ctx.lineTo(4, -9);
    ctx.stroke();
  } else if (type === 'r') {
    ctx.beginPath();
    ctx.moveTo(-14, 11);
    ctx.lineTo(-11, -14);
    ctx.lineTo(-15, -14);
    ctx.lineTo(-15, -25);
    ctx.lineTo(-8, -25);
    ctx.lineTo(-8, -20);
    ctx.lineTo(-3, -20);
    ctx.lineTo(-3, -25);
    ctx.lineTo(3, -25);
    ctx.lineTo(3, -20);
    ctx.lineTo(8, -20);
    ctx.lineTo(8, -25);
    ctx.lineTo(15, -25);
    ctx.lineTo(15, -14);
    ctx.lineTo(11, -14);
    ctx.lineTo(14, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.fillRect(-10, -11, 20, 4);
  } else if (type === 'q') {
    ctx.beginPath();
    ctx.moveTo(-15, 11);
    ctx.lineTo(-11, -12);
    ctx.lineTo(-17, -25);
    ctx.lineTo(-7, -17);
    ctx.lineTo(0, -29);
    ctx.lineTo(7, -17);
    ctx.lineTo(17, -25);
    ctx.lineTo(11, -12);
    ctx.lineTo(15, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    [[-17, -26], [0, -30], [17, -26]].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // King
    ctx.beginPath();
    ctx.moveTo(-15, 11);
    ctx.lineTo(-12, -14);
    ctx.quadraticCurveTo(0, -24, 12, -14);
    ctx.lineTo(15, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.fillRect(-2.5, -35, 5, 15);
    ctx.fillRect(-8, -30, 16, 4.5);
  }

  // 5. Bulwark Cyan Shield Ring
  if (shielded) {
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -4, 30, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 6. Stun Crimson Indicator
  if (stunned) {
    ctx.fillStyle = '#F43F5E';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(19, -24, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 7. Cooldown Badge
  if (cooldown > 0) {
    ctx.fillStyle = '#0F1218';
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-19, -22, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#22D3EE';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(cooldown), -19, -22);
  }

  ctx.restore();
}
