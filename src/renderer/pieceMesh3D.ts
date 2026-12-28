import * as THREE from 'three';
import type { Color, PieceType } from '../engine/types';

export interface PieceMeshOptions {
  type: PieceType;
  color: Color;
  shielded?: boolean;
  stunned?: boolean;
}

/**
 * High-craft Staunton 3D chess piece generator.
 * Uses smooth 28-segment LatheGeometry profiles + beveled ExtrudeGeometry for the Knight
 * so every piece has an unmistakable classic Staunton silhouette at any camera angle.
 */
export function createSculptedPieceMesh({
  type,
  color,
  shielded = false,
  stunned = false,
}: PieceMeshOptions): THREE.Group {
  const group = new THREE.Group();
  const isWhite = color === 'w';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xf5f5ef : 0x262421,
    roughness: isWhite ? 0.24 : 0.3,
    metalness: isWhite ? 0.08 : 0.32,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: stunned ? 0xfa412d : isWhite ? 0x81b64c : 0xffb703,
    emissive: stunned ? 0x551111 : isWhite ? 0x162b0d : 0x332000,
    roughness: 0.28,
    metalness: 0.65,
  });

  // Soft ground contact shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.4, 24),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.005;
  group.add(shadow);

  if (type === 'p') {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.32, 0.0),
      new THREE.Vector2(0.32, 0.06),
      new THREE.Vector2(0.25, 0.11),
      new THREE.Vector2(0.22, 0.16),
      new THREE.Vector2(0.14, 0.34),
      new THREE.Vector2(0.11, 0.48),
      new THREE.Vector2(0.17, 0.52),
      new THREE.Vector2(0.11, 0.56),
      new THREE.Vector2(0.16, 0.66),
      new THREE.Vector2(0.14, 0.76),
      new THREE.Vector2(0.07, 0.81),
      new THREE.Vector2(0.0, 0.82),
    ];
    group.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), bodyMat));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 8, 24), trimMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.52;
    group.add(ring);
  } else if (type === 'r') {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.35, 0.0),
      new THREE.Vector2(0.35, 0.07),
      new THREE.Vector2(0.28, 0.14),
      new THREE.Vector2(0.22, 0.22),
      new THREE.Vector2(0.17, 0.6),
      new THREE.Vector2(0.25, 0.68),
      new THREE.Vector2(0.26, 0.78),
      new THREE.Vector2(0.18, 0.78),
      new THREE.Vector2(0.18, 0.72),
      new THREE.Vector2(0.0, 0.72),
    ];
    group.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), bodyMat));
    // 6 clean battlements
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.09), bodyMat);
      merlon.position.set(Math.cos(a) * 0.21, 0.82, Math.sin(a) * 0.21);
      merlon.rotation.y = -a;
      group.add(merlon);
    }
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 8, 24), trimMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.65;
    group.add(collar);
  } else if (type === 'n') {
    // Classic turned base
    const basePts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.35, 0.0),
      new THREE.Vector2(0.35, 0.07),
      new THREE.Vector2(0.28, 0.14),
      new THREE.Vector2(0.23, 0.22),
      new THREE.Vector2(0.0, 0.22),
    ];
    group.add(new THREE.Mesh(new THREE.LatheGeometry(basePts, 28), bodyMat));

    // Sculpted Staunton Horse-Head profile via ExtrudeGeometry
    const horse = new THREE.Shape();
    horse.moveTo(-0.16, 0.2);
    horse.lineTo(0.18, 0.2);
    horse.quadraticCurveTo(0.22, 0.42, 0.12, 0.56); // chest
    horse.lineTo(0.28, 0.58); // muzzle bottom
    horse.lineTo(0.32, 0.67); // nose tip
    horse.quadraticCurveTo(0.22, 0.78, 0.08, 0.84); // forehead
    horse.lineTo(0.02, 0.96); // ear tip
    horse.lineTo(-0.06, 0.86); // behind ear
    horse.quadraticCurveTo(-0.24, 0.72, -0.22, 0.45); // arched mane
    horse.lineTo(-0.16, 0.2);

    const extrudeGeo = new THREE.ExtrudeGeometry(horse, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
    extrudeGeo.translate(0, 0, -0.08);
    const horseMesh = new THREE.Mesh(extrudeGeo, bodyMat);
    // Face opponent (+Z for Black, -Z for White)
    horseMesh.rotation.y = isWhite ? Math.PI / 2 : -Math.PI / 2;
    group.add(horseMesh);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 8, 24), trimMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.21;
    group.add(collar);
  } else if (type === 'b') {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.35, 0.0),
      new THREE.Vector2(0.35, 0.07),
      new THREE.Vector2(0.27, 0.14),
      new THREE.Vector2(0.21, 0.22),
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
    group.add(collar);
  } else if (type === 'q') {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.37, 0.0),
      new THREE.Vector2(0.37, 0.08),
      new THREE.Vector2(0.29, 0.16),
      new THREE.Vector2(0.22, 0.24),
      new THREE.Vector2(0.15, 0.66),
      new THREE.Vector2(0.22, 0.72),
      new THREE.Vector2(0.16, 0.78),
      new THREE.Vector2(0.26, 0.96),
      new THREE.Vector2(0.18, 0.98),
      new THREE.Vector2(0.14, 1.06),
      new THREE.Vector2(0.0, 1.08),
    ];
    group.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), bodyMat));
    // 8-point coronet pearls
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
    // King
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.38, 0.0),
      new THREE.Vector2(0.38, 0.08),
      new THREE.Vector2(0.3, 0.16),
      new THREE.Vector2(0.23, 0.25),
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

  // Sleek glowing cyan base ring for Bulwark shield (never obscures piece silhouette)
  if (shielded) {
    const shieldRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.032, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff }),
    );
    shieldRing.rotation.x = Math.PI / 2;
    shieldRing.position.y = 0.06;
    group.add(shieldRing);
  }

  return group;
}
