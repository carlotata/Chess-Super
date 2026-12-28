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
 * Studio-grade Pure 2.5D Illustrated Hero Chess Piece Renderer.
 * Uses multi-stop radial/linear lighting gradients, rim highlights, carved Staunton Bezier
 * silhouettes, and distinct Hero armor/crests (Death Knight, Templar, Berserker, etc.).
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

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 1. Soft Ambient Ground Shadow + Subtle Hero Underglow
  const shadowGrad = ctx.createRadialGradient(0, 20, 4, 0, 20, 27);
  shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
  shadowGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0.22)');
  shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(0, 20, 27, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle colored hero aura on the tile
  const auraGrad = ctx.createRadialGradient(0, 17, 12, 0, 17, 26);
  auraGrad.addColorStop(0, `${accent}00`);
  auraGrad.addColorStop(0.75, `${accent}55`);
  auraGrad.addColorStop(1, `${accent}00`);
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.ellipse(0, 17, 26, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shared 3D-lit body gradient (left-top key light -> right-bottom deep shadow)
  const bodyGrad = ctx.createLinearGradient(-18, -32, 18, 18);
  if (isWhite) {
    bodyGrad.addColorStop(0, '#FFFFFF');
    bodyGrad.addColorStop(0.35, '#F2ECE0');
    bodyGrad.addColorStop(0.75, '#CFC4AE');
    bodyGrad.addColorStop(1, '#9E927B');
  } else {
    bodyGrad.addColorStop(0, '#4B5568');
    bodyGrad.addColorStop(0.3, '#2A3140');
    bodyGrad.addColorStop(0.75, '#171C26');
    bodyGrad.addColorStop(1, '#0C0F14');
  }

  const baseGrad = ctx.createLinearGradient(-22, 10, 22, 20);
  if (isWhite) {
    baseGrad.addColorStop(0, '#E6DEC8');
    baseGrad.addColorStop(0.5, '#C4B79E');
    baseGrad.addColorStop(1, '#8C8069');
  } else {
    baseGrad.addColorStop(0, '#363E4F');
    baseGrad.addColorStop(0.5, '#1B202C');
    baseGrad.addColorStop(1, '#0A0C10');
  }

  const outline = isWhite ? '#1A1E26' : '#CBD5E1';

  // 2. Sculpted Double-Tiered Staunton Pedestal Base
  ctx.fillStyle = baseGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 16, 22, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Metallic Hero Trim Band on Base
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 13.5, 20.5, 7.2, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();

  // Upper pedestal tier
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 11.5, 18.5, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 3. Detailed Curved Staunton Body + Hero Variant Armor/Crests
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (type === 'p') {
    // Tapered concave Staunton stem
    ctx.beginPath();
    ctx.moveTo(-13, 11);
    ctx.bezierCurveTo(-11, 2, -6, -4, -6, -10);
    ctx.lineTo(6, -10);
    ctx.bezierCurveTo(6, -4, 11, 2, 13, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Carved collar ring
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.ellipse(0, -10, 9.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sculpted sphere head with specular highlight
    const headGrad = ctx.createRadialGradient(-3.5, -22, 1.5, 0, -19, 11);
    if (isWhite) {
      headGrad.addColorStop(0, '#FFFFFF');
      headGrad.addColorStop(0.55, '#E8E0CE');
      headGrad.addColorStop(1, '#A3967E');
    } else {
      headGrad.addColorStop(0, '#64748B');
      headGrad.addColorStop(0.45, '#272E3D');
      headGrad.addColorStop(1, '#0D1017');
    }
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.arc(0, -19, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hero Variant: Berserker Curved War-Horns vs Vanguard Glowing Visor + Shield Emblem
    if (heroId === 'p-berserker') {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-8, -21);
      ctx.quadraticCurveTo(-16, -26, -13, -33);
      ctx.quadraticCurveTo(-9, -28, -5, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(8, -21);
      ctx.quadraticCurveTo(16, -26, 13, -33);
      ctx.quadraticCurveTo(9, -28, 5, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Vanguard glowing visor slit
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(-6.5, -21, 13, 3.5, 1.5);
      ctx.fill();
    }
  } else if (type === 'n') {
    // Classic Sculpted Curved Knight Silhouette
    ctx.beginPath();
    ctx.moveTo(-13, 11);
    ctx.bezierCurveTo(-15, 0, -16, -14, -7, -25); // arched mane
    ctx.lineTo(-4, -32); // back ear
    ctx.lineTo(1, -27);
    ctx.lineTo(5, -31); // front ear
    ctx.lineTo(7, -24);
    ctx.quadraticCurveTo(15, -20, 17, -12); // bridge of nose
    ctx.lineTo(14, -6); // muzzle
    ctx.quadraticCurveTo(8, -8, 4, -9); // jaw
    ctx.bezierCurveTo(6, -1, 10, 4, 12, 11); // chest
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular rim highlight along mane
    ctx.strokeStyle = isWhite ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-10, 6);
    ctx.bezierCurveTo(-12, -4, -12, -14, -5, -23);
    ctx.stroke();

    // Hero Variant: Death Knight Necro Horns & Glowing Eye vs Templar Gold Plume & Visor
    if (heroId === 'n-deathknight') {
      // Curved Necro Horn
      ctx.fillStyle = accent;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-5, -25);
      ctx.quadraticCurveTo(-16, -30, -15, -38);
      ctx.quadraticCurveTo(-9, -33, -1, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing Necro Eye
      ctx.shadowColor = accent;
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(5, -18, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      // Templar Flowing Gold Plume
      ctx.fillStyle = accent;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-5, -27);
      ctx.bezierCurveTo(-18, -32, -20, -18, -15, -9);
      ctx.quadraticCurveTo(-13, -18, -9, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Holy visor glint
      ctx.fillStyle = accent;
      ctx.fillRect(2, -19, 7, 2.8);
    }
  } else if (type === 'b') {
    // Tapered Bishop Body
    ctx.beginPath();
    ctx.moveTo(-13, 11);
    ctx.bezierCurveTo(-11, 2, -7, -5, -6, -12);
    ctx.lineTo(6, -12);
    ctx.bezierCurveTo(7, -5, 11, 2, 13, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Collar
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.ellipse(0, -12, 9.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sculpted Miter Head
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-7, -13);
    ctx.bezierCurveTo(-12, -21, -7, -31, 0, -35);
    ctx.bezierCurveTo(7, -31, 12, -21, 7, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Miter Diagonal Cut + Glowing Gem Finial
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-3.5, -24);
    ctx.lineTo(4.5, -17);
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -37, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (type === 'r') {
    // Architectural Fortress Tower
    ctx.beginPath();
    ctx.moveTo(-14, 11);
    ctx.bezierCurveTo(-12, 2, -10, -6, -10, -16);
    ctx.lineTo(-15, -18);
    ctx.lineTo(-15, -28);
    ctx.lineTo(-8, -28);
    ctx.lineTo(-8, -23);
    ctx.lineTo(-3, -23);
    ctx.lineTo(-3, -28);
    ctx.lineTo(3, -28);
    ctx.lineTo(3, -23);
    ctx.lineTo(8, -23);
    ctx.lineTo(8, -28);
    ctx.lineTo(15, -28);
    ctx.lineTo(15, -18);
    ctx.lineTo(10, -16);
    ctx.bezierCurveTo(10, -6, 12, 2, 14, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Battlement Trim + Arched Embrasure
    ctx.fillStyle = accent;
    ctx.fillRect(-10, -16, 20, 3.5);
    ctx.fillStyle = isWhite ? '#2D3442' : '#0B0E14';
    ctx.beginPath();
    ctx.roundRect(-3.5, -6, 7, 11, [3.5, 3.5, 0, 0]);
    ctx.fill();
  } else if (type === 'q') {
    // Graceful Queen Gown
    ctx.beginPath();
    ctx.moveTo(-15, 11);
    ctx.bezierCurveTo(-12, 1, -9, -7, -8, -14);
    ctx.lineTo(8, -14);
    ctx.bezierCurveTo(9, -7, 12, 1, 15, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 5-Point Royal Coronet
    ctx.beginPath();
    ctx.moveTo(-9, -14);
    ctx.lineTo(-16, -29);
    ctx.lineTo(-7, -21);
    ctx.lineTo(-6, -32);
    ctx.lineTo(0, -23);
    ctx.lineTo(6, -32);
    ctx.lineTo(7, -21);
    ctx.lineTo(16, -29);
    ctx.lineTo(9, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hero-Colored Crown Jewels
    ctx.fillStyle = accent;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.2;
    [
      [-16, -30],
      [-6, -33],
      [6, -33],
      [16, -30],
    ].forEach(([jx, jy]) => {
      ctx.beginPath();
      ctx.arc(jx, jy, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.ellipse(0, -14, 10, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Imperial King Body
    ctx.beginPath();
    ctx.moveTo(-15, 11);
    ctx.bezierCurveTo(-13, 1, -9, -7, -9, -15);
    ctx.lineTo(9, -15);
    ctx.bezierCurveTo(9, -7, 13, 1, 15, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Royal Crown Dome
    ctx.beginPath();
    ctx.moveTo(-10, -15);
    ctx.bezierCurveTo(-14, -24, -8, -30, 0, -30);
    ctx.bezierCurveTo(8, -30, 14, -24, 10, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Band + Beveled Imperial Cross
    ctx.fillStyle = accent;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, -15, 10.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(-2.5, -42, 5, 13, 1);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-7.5, -38, 15, 4.5, 1);
    ctx.fill();
    ctx.stroke();
  }

  // 4. Bulwark Cyan Shield Energy Ring
  if (shielded) {
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2.8;
    ctx.shadowColor = '#22D3EE';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, -6, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // 5. Stun Crimson Badge
  if (stunned) {
    ctx.fillStyle = '#F43F5E';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(20, -26, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 6. Active Cooldown Badge
  if (cooldown > 0) {
    ctx.fillStyle = '#0F1218';
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-20, -24, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#22D3EE';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(cooldown), -20, -24);
  }

  ctx.restore();
}
