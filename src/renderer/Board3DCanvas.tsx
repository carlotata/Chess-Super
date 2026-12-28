import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FILES, RANKS, squareToCoords } from '../engine/boardUtils';
import type { PieceEntity, Square } from '../engine/types';
import { useGameStore } from '../store/gameStore';

function buildStylizedPieceMesh(piece: PieceEntity): THREE.Group {
  const group = new THREE.Group();
  const isWhite = piece.color === 'w';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xeef2f7 : 0x1b2230,
    roughness: isWhite ? 0.28 : 0.35,
    metalness: isWhite ? 0.15 : 0.45,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: piece.stunnedTurns > 0 ? 0xff3b5c : isWhite ? 0x00e5ff : 0xffb703,
    emissive: piece.stunnedTurns > 0 ? 0xff3b5c : isWhite ? 0x004455 : 0x553300,
    roughness: 0.25,
    metalness: 0.7,
  });

  // Pedestal base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.14, 18), bodyMat);
  base.position.y = 0.07;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.03, 10, 24), accentMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.14;
  group.add(ring);

  // Piece-specific stylized silhouette
  if (piece.type === 'p') {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.38, 14), bodyMat);
    stem.position.y = 0.33;
    stem.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), bodyMat);
    head.position.y = 0.62;
    head.castShadow = true;
    group.add(stem, head);
  } else if (piece.type === 'r') {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.56, 16), bodyMat);
    tower.position.y = 0.42;
    tower.castShadow = true;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.18, 8), accentMat);
    crown.position.y = 0.76;
    crown.castShadow = true;
    group.add(tower, crown);
  } else if (piece.type === 'n') {
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.32), bodyMat);
    neck.position.set(0, 0.42, 0);
    neck.rotation.x = -0.18;
    neck.castShadow = true;
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.38), accentMat);
    snout.position.set(0, 0.68, 0.12);
    snout.rotation.x = 0.25;
    snout.castShadow = true;
    group.add(neck, snout);
  } else if (piece.type === 'b') {
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.66, 16), bodyMat);
    robe.position.y = 0.47;
    robe.castShadow = true;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.15), accentMat);
    gem.position.y = 0.88;
    gem.castShadow = true;
    group.add(robe, gem);
  } else if (piece.type === 'q') {
    const gown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.29, 0.74, 18), bodyMat);
    gown.position.y = 0.51;
    gown.castShadow = true;
    const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.05, 10, 18), accentMat);
    tiara.rotation.x = Math.PI / 2;
    tiara.position.y = 0.92;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 14), accentMat);
    orb.position.y = 1.05;
    group.add(gown, tiara, orb);
  } else {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.82, 18), bodyMat);
    body.position.y = 0.55;
    body.castShadow = true;
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.1), accentMat);
    crossV.position.y = 1.12;
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.1), accentMat);
    crossH.position.y = 1.16;
    group.add(body, crossV, crossH);
  }

  // Cyan Bulwark Shield Aura
  if (piece.shielded) {
    const shield = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 18, 18),
      new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        transparent: true,
        opacity: 0.22,
        wireframe: true,
      }),
    );
    shield.position.y = 0.52;
    group.add(shield);
  }

  return group;
}

export function Board3DCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const piecesGroupRef = useRef<THREE.Group | null>(null);
  const overlayGroupRef = useRef<THREE.Group | null>(null);
  const ultPunchRef = useRef<number>(0);

  const game = useGameStore((s) => s.game);
  const selectedSquare = useGameStore((s) => s.selectedSquare);
  const actionMode = useGameStore((s) => s.actionMode);
  const legalTargets = useGameStore((s) => s.legalTargets);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = Math.round(width * 0.82);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 8.6, 8.4);
    camera.lookAt(0, 0, 0.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio + Dramatic Rim Lighting
    scene.add(new THREE.AmbientLight(0xd8dee9, 0.75));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.3);
    keyLight.position.set(6, 14, 8);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xffb703, 1.8, 24);
    rimLight.position.set(-6, 5, -6);
    scene.add(rimLight);

    const cyanRim = new THREE.PointLight(0x00e5ff, 1.2, 22);
    cyanRim.position.set(6, 4, -5);
    scene.add(cyanRim);

    // Beveled Obsidian Board Frame
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 0.45, 8.6),
      new THREE.MeshStandardMaterial({ color: 0x0e121a, roughness: 0.4, metalness: 0.6 }),
    );
    frame.position.y = -0.26;
    frame.receiveShadow = true;
    scene.add(frame);

    const goldTrim = new THREE.Mesh(
      new THREE.BoxGeometry(8.7, 0.08, 8.7),
      new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.2, metalness: 0.85 }),
    );
    goldTrim.position.y = -0.05;
    scene.add(goldTrim);

    // 64 Interactive Tiles
    const tileMeshes: THREE.Mesh[] = [];
    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const isLight = (file + rank) % 2 === 1;
        const sq = `${FILES[file]}${RANKS[rank]}` as Square;
        const tile = new THREE.Mesh(
          new THREE.BoxGeometry(1, 0.12, 1),
          new THREE.MeshStandardMaterial({
            color: isLight ? 0xd8dee9 : 0x232a38,
            roughness: 0.45,
            metalness: 0.15,
          }),
        );
        tile.position.set(file - 3.5, -0.06, 3.5 - rank);
        tile.receiveShadow = true;
        tile.userData = { square: sq };
        scene.add(tile);
        tileMeshes.push(tile);
      }
    }

    const overlayGroup = new THREE.Group();
    const piecesGroup = new THREE.Group();
    scene.add(overlayGroup, piecesGroup);
    overlayGroupRef.current = overlayGroup;
    piecesGroupRef.current = piecesGroup;

    // Raycaster for tile clicks
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(tileMeshes);
      if (hits.length > 0) {
        const sq = hits[0].object.userData.square as Square | undefined;
        if (sq) useGameStore.getState().selectSquare(sq);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!reducedMotion && ultPunchRef.current > 0) {
        ultPunchRef.current = Math.max(0, ultPunchRef.current - 0.04);
        const punch = Math.sin(ultPunchRef.current * Math.PI) * 0.9;
        camera.position.set(0, 8.6 - punch, 8.4 - punch * 0.8);
        camera.lookAt(0, 0, 0.2);
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.dispose();
    };
  }, []);

  // Sync pieces and tile telegraphs
  useEffect(() => {
    const piecesGroup = piecesGroupRef.current;
    const overlayGroup = overlayGroupRef.current;
    if (!piecesGroup || !overlayGroup) return;

    while (piecesGroup.children.length > 0) piecesGroup.remove(piecesGroup.children[0]);
    while (overlayGroup.children.length > 0) overlayGroup.remove(overlayGroup.children[0]);

    if (selectedSquare) {
      const { file, rank } = squareToCoords(selectedSquare);
      const sel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.96, 0.96),
        new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.45 }),
      );
      sel.rotation.x = -Math.PI / 2;
      sel.position.set(file - 3.5, 0.015, 3.5 - rank);
      overlayGroup.add(sel);
    }

    for (const sq of legalTargets) {
      const { file, rank } = squareToCoords(sq);
      const color = actionMode === 'active' ? 0x00e5ff : actionMode === 'ult' ? 0xff3b5c : 0xffb703;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.22, 0.38, 24),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(file - 3.5, 0.02, 3.5 - rank);
      overlayGroup.add(ring);
    }

    for (const p of game.pieces) {
      const { file, rank } = squareToCoords(p.square);
      const mesh = buildStylizedPieceMesh(p);
      mesh.position.set(file - 3.5, 0, 3.5 - rank);
      piecesGroup.add(mesh);
    }

    if (game.lastEvents.some((ev) => ev.type === 'ult')) {
      ultPunchRef.current = 1;
    }
  }, [game, selectedSquare, actionMode, legalTargets]);

  return (
    <div className="relative w-full flex items-center justify-center select-none">
      <div
        ref={mountRef}
        className="w-full max-w-[640px] rounded-2xl overflow-hidden cursor-pointer"
      />
    </div>
  );
}
