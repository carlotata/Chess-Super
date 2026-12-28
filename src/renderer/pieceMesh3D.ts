import * as THREE from 'three';
import type { Color, PieceType } from '../engine/types';

export interface PieceMeshOptions {
  type: PieceType;
  color: Color;
  shielded?: boolean;
  stunned?: boolean;
}

/**
 * Shared sculpted Staunton-style 3D piece builder (lathe + beveled geometry).
 * Used by both the 2.5D-locked Three.js board and the Codex 3D turntable.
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
    color: isWhite ? 0xf4f6f0 : 0x262421,
    roughness: isWhite ? 0.28 : 0.34,
    metalness: isWhite ? 0.12 : 0.42,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: stunned ? 0xfa412d : isWhite ? 0x81b64c : 0xffb703,
    emissive: stunned ? 0x661111 : isWhite ? 0x1b3310 : 0x3b2400,
    roughness: 0.25,
    metalness: 0.75,
  });

  // Ground contact shadow (fast, zero shadow-map overhead)
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.41, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.006;
  group.add(shadow);

  // Turned Staunton base via LatheGeometry
  const basePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.36, 0.0),
    new THREE.Vector2(0.35, 0.08),
    new THREE.Vector2(0.28, 0.14),
    new THREE.Vector2(0.25, 0.2),
    new THREE.Vector2(0.0, 0.2),
  ];
  const base = new THREE.Mesh(new THREE.LatheGeometry(basePts, 20), bodyMat);
  group.add(base);

  // Glowing collar ring
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 8, 20), trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.2;
  group.add(collar);

  if (type === 'p') {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.21, 0.34, 16), bodyMat);
    stem.position.y = 0.37;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 16), bodyMat);
    head.position.y = 0.63;
    group.add(stem, head);
  } else if (type === 'r') {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.23, 0.5, 16), bodyMat);
    tower.position.y = 0.45;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.16, 16), bodyMat);
    crown.position.y = 0.74;
    group.add(tower, crown);
    // 4 crenellations
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI / 2) * i + Math.PI / 4;
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.12), trimMat);
      merlon.position.set(Math.cos(angle) * 0.17, 0.85, Math.sin(angle) * 0.17);
      group.add(merlon);
    }
  } else if (type === 'n') {
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.23, 0.42, 14), bodyMat);
    chest.position.set(0, 0.4, -0.02);
    chest.rotation.x = -0.15;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.4), bodyMat);
    head.position.set(0, 0.68, 0.08);
    head.rotation.x = 0.28;
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.16), trimMat);
    crest.position.set(0, 0.66, -0.1);
    crest.rotation.x = -0.25;
    group.add(chest, head, crest);
  } else if (type === 'b') {
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 0.54, 16), bodyMat);
    robe.position.y = 0.47;
    const miter = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), bodyMat);
    miter.scale.set(0.95, 1.35, 0.95);
    miter.position.y = 0.8;
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.08), trimMat);
    finial.position.y = 1.04;
    group.add(robe, miter, finial);
  } else if (type === 'q') {
    const gown = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.25, 0.66, 18), bodyMat);
    gown.position.y = 0.53;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 10, 18), trimMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 0.9;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), trimMat);
    orb.position.y = 1.04;
    group.add(gown, crown, orb);
  } else {
    // King
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.26, 0.72, 18), bodyMat);
    body.position.y = 0.56;
    const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.14, 16), bodyMat);
    crownBand.position.y = 0.96;
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.08), trimMat);
    crossV.position.y = 1.15;
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.08), trimMat);
    crossH.position.y = 1.19;
    group.add(body, crownBand, crossV, crossH);
  }

  if (shielded) {
    const shield = new THREE.Mesh(
      new THREE.SphereGeometry(0.47, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        transparent: true,
        opacity: 0.22,
        wireframe: true,
      }),
    );
    shield.position.y = 0.55;
    group.add(shield);
  }

  return group;
}
