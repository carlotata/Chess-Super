import * as THREE from 'three';
import type { Color, PieceType } from '../engine/types';

export interface PieceMeshOptions {
  type: PieceType;
  color: Color;
  shielded?: boolean;
  stunned?: boolean;
}

// Cached procedural matte stone/ivory grain textures (no plastic shine!)
let whiteGrainTex: THREE.CanvasTexture | null = null;
let blackGrainTex: THREE.CanvasTexture | null = null;

function createCarvedTexture(baseHex: string, grainHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    // Subtle carved stone / wood grain lines
    ctx.strokeStyle = grainHex;
    ctx.lineWidth = 1;
    for (let i = 0; i < 64; i++) {
      const y = (i * 2) % 128;
      ctx.globalAlpha = 0.08 + (i % 4) * 0.03;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(42, y + ((i % 3) - 1) * 3, 86, y - ((i % 3) - 1) * 3, 128, y);
      ctx.stroke();
    }
    // Fine micro-speckle for matte surface realism
    for (let i = 0; i < 220; i++) {
      ctx.globalAlpha = 0.05;
      ctx.fillStyle = grainHex;
      ctx.fillRect((i * 37) % 128, (i * 53) % 128, 1.5, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function getPieceMaterials(isWhite: boolean, stunned: boolean) {
  if (!whiteGrainTex) whiteGrainTex = createCarvedTexture('#EAE3D2', '#B5A891');
  if (!blackGrainTex) blackGrainTex = createCarvedTexture('#252B37', '#0F131A');

  const bodyMat = new THREE.MeshStandardMaterial({
    map: isWhite ? whiteGrainTex : blackGrainTex,
    roughness: isWhite ? 0.68 : 0.62, // Matte carved ivory / obsidian stone (not plastic!)
    metalness: 0.06,
  });

  const feltMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0x3b4d3b : 0x4a2028,
    roughness: 0.92,
    metalness: 0.0,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: stunned ? 0xf43f5e : isWhite ? 0x22d3ee : 0xf5a623,
    emissive: stunned ? 0x550d1b : isWhite ? 0x093842 : 0x3d2604,
    roughness: 0.34,
    metalness: 0.72,
  });

  return { bodyMat, feltMat, trimMat };
}

/**
 * Detailed matte-textured Staunton 3D chess piece generator.
 * Features carved grain textures, felt base pads, fluted ribs, collar rings,
 * sculpted beveled Knight head, 6-battlement Rook, 8-pearl Queen, and crowned King.
 */
export function createSculptedPieceMesh({
  type,
  color,
  shielded = false,
  stunned = false,
}: PieceMeshOptions): THREE.Group {
  const group = new THREE.Group();
  const isWhite = color === 'w';
  const { bodyMat, feltMat, trimMat } = getPieceMaterials(isWhite, stunned);

  // Ground contact shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.41, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.36 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.004;
  group.add(shadow);

  // Felt base pad
  const felt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.35, 0.03, 24), feltMat);
  felt.position.y = 0.015;
  group.add(felt);

  if (type === 'p') {
    const pts = [
      new THREE.Vector2(0.0, 0.03),
      new THREE.Vector2(0.32, 0.03),
      new THREE.Vector2(0.31, 0.09),
      new THREE.Vector2(0.24, 0.14),
      new THREE.Vector2(0.21, 0.19),
      new THREE.Vector2(0.13, 0.36),
      new THREE.Vector2(0.11, 0.48),
      new THREE.Vector2(0.17, 0.52),
      new THREE.Vector2(0.11, 0.56),
      new THREE.Vector2(0.16, 0.67),
      new THREE.Vector2(0.14, 0.77),
      new THREE.Vector2(0.06, 0.82),
      new THREE.Vector2(0.0, 0.83),
    ];
    group.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), bodyMat));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.018, 8, 24), trimMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.52;
    group.add(ring);
  } else if (type === 'r') {
    const pts = [
      new THREE.Vector2(0.0, 0.03),
      new THREE.Vector2(0.35, 0.03),
      new THREE.Vector2(0.34, 0.1),
      new THREE.Vector2(0.27, 0.16),
      new THREE.Vector2(0.22, 0.24),
      new THREE.Vector2(0.17, 0.6),
      new THREE.Vector2(0.25, 0.68),
      new THREE.Vector2(0.26, 0.78),
      new THREE.Vector2(0.18, 0.78),
      new THREE.Vector2(0.18, 0.72),
      new THREE.Vector2(0.0, 0.72),
    ];
    group.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), bodyMat));
    // 6 battlements + subtle vertical architectural ribs
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.09), bodyMat);
      merlon.position.set(Math.cos(a) * 0.21, 0.83, Math.sin(a) * 0.21);
      merlon.rotation.y = -a;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.36, 0.035), trimMat);
      rib.position.set(Math.cos(a) * 0.19, 0.42, Math.sin(a) * 0.19);
      rib.rotation.y = -a;
      group.add(merlon, rib);
    }
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 8, 24), trimMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.65;
    group.add(collar);
  } else if (type === 'n') {
    const basePts = [
      new THREE.Vector2(0.0, 0.03),
      new THREE.Vector2(0.35, 0.03),
      new THREE.Vector2(0.34, 0.1),
      new THREE.Vector2(0.27, 0.16),
      new THREE.Vector2(0.23, 0.23),
      new THREE.Vector2(0.0, 0.23),
    ];
    group.add(new THREE.Mesh(new THREE.LatheGeometry(basePts, 28), bodyMat));

    const horse = new THREE.Shape();
    horse.moveTo(-0.16, 0.21);
    horse.lineTo(0.18, 0.21);
    horse.quadraticCurveTo(0.22, 0.43, 0.12, 0.57);
    horse.lineTo(0.28, 0.59);
    horse.lineTo(0.32, 0.68);
    horse.quadraticCurveTo(0.22, 0.79, 0.08, 0.85);
    horse.lineTo(0.02, 0.97);
    horse.lineTo(-0.06, 0.87);
    horse.quadraticCurveTo(-0.24, 0.73, -0.22, 0.46);
    horse.lineTo(-0.16, 0.21);

    const extrudeGeo = new THREE.ExtrudeGeometry(horse, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
    extrudeGeo.translate(0, 0, -0.08);
    const horseMesh = new THREE.Mesh(extrudeGeo, bodyMat);
    horseMesh.rotation.y = isWhite ? Math.PI / 2 : -Math.PI / 2;
    group.add(horseMesh);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.022, 8, 24), trimMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.22;
    group.add(collar);
  } else if (type === 'b') {
    const pts = [
      new THREE.Vector2(0.0, 0.03),
      new THREE.Vector2(0.35, 0.03),
      new THREE.Vector2(0.34, 0.1),
      new THREE.Vector2(0.27, 0.16),
      new THREE.Vector2(0.21, 0.24),
      new THREE.Vector2(0.14, 0.56),
      new THREE.Vector2(0.2, 0.61),
      new THREE.Vector2(0.14, 0.66),
      new THREE.Vector2(0.2, 0.8),
      new THREE.Vector2(0.14, 0.96),
      new THREE.Vector2(0.04, 1.04),
      new THREE.Vector2(0.07, 1.09),
      new THREE.Vector2(0.0, 1.13),
    ];
    group.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), bodyMat));
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.02, 8, 24), trimMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.61;
    // Miter band
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.015, 8, 24), trimMat);
    band.rotation.x = Math.PI / 2 + 0.35;
    band.position.y = 0.82;
    group.add(collar, band);
  } else if (type === 'q') {
    const pts = [
      new THREE.Vector2(0.0, 0.03),
      new THREE.Vector2(0.37, 0.03),
      new THREE.Vector2(0.36, 0.1),
      new THREE.Vector2(0.29, 0.17),
      new THREE.Vector2(0.22, 0.25),
      new THREE.Vector2(0.15, 0.66),
      new THREE.Vector2(0.22, 0.72),
      new THREE.Vector2(0.16, 0.78),
      new THREE.Vector2(0.26, 0.96),
      new THREE.Vector2(0.18, 0.98),
      new THREE.Vector2(0.14, 1.06),
      new THREE.Vector2(0.0, 1.08),
    ];
    group.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), bodyMat));
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), trimMat);
      pearl.position.set(Math.cos(a) * 0.24, 0.99, Math.sin(a) * 0.24);
      group.add(pearl);
    }
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), trimMat);
    orb.position.y = 1.14;
    group.add(orb);
  } else {
    const pts = [
      new THREE.Vector2(0.0, 0.03),
      new THREE.Vector2(0.38, 0.03),
      new THREE.Vector2(0.37, 0.1),
      new THREE.Vector2(0.3, 0.17),
      new THREE.Vector2(0.23, 0.26),
      new THREE.Vector2(0.16, 0.72),
      new THREE.Vector2(0.24, 0.78),
      new THREE.Vector2(0.17, 0.84),
      new THREE.Vector2(0.25, 1.02),
      new THREE.Vector2(0.18, 1.08),
      new THREE.Vector2(0.0, 1.1),
    ];
    group.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), bodyMat));
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.022, 8, 24), trimMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.78;
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.25, 0.07), trimMat);
    crossV.position.y = 1.22;
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.065, 0.07), trimMat);
    crossH.position.y = 1.25;
    group.add(collar, crossV, crossH);
  }

  if (shielded) {
    const shieldRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.03, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    shieldRing.rotation.x = Math.PI / 2;
    shieldRing.position.y = 0.06;
    group.add(shieldRing);
  }

  return group;
}
