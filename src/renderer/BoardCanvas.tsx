import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FILES, RANKS, squareToCoords } from '../engine/boardUtils';
import type { Square } from '../engine/types';
import { useGameStore } from '../store/gameStore';
import { createSculptedPieceMesh } from './pieceMesh3D';

interface PieceAnim {
  mesh: THREE.Group;
  startX: number;
  startZ: number;
  targetX: number;
  targetZ: number;
  arcHeight: number;
  progress: number;
  duration: number;
}

interface VfxSpark {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

interface VfxRing {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxScale: number;
}

/**
 * 2.5D-Locked Three.js Board (1:1 Chess.com Classic Green/Cream #EBECD0 / #739552).
 * Synchronous WebGL init guarantees instant rendering with sculpted Staunton pieces,
 * dramatic parabolic leap/slide animations, shockwave rings, and spark bursts.
 */
export function BoardCanvas({ interactive = true }: { interactive?: boolean }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const piecesGroupRef = useRef<THREE.Group | null>(null);
  const overlayGroupRef = useRef<THREE.Group | null>(null);
  const vfxGroupRef = useRef<THREE.Group | null>(null);

  const prevCoordsRef = useRef<Map<string, { x: number; z: number }>>(new Map());
  const animsRef = useRef<PieceAnim[]>([]);
  const sparksRef = useRef<VfxSpark[]>([]);
  const ringsRef = useRef<VfxRing[]>([]);
  const shakeRef = useRef<number>(0);

  const game = useGameStore((s) => s.game);
  const selectedSquare = useGameStore((s) => s.selectedSquare);
  const actionMode = useGameStore((s) => s.actionMode);
  const legalTargets = useGameStore((s) => s.legalTargets);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = Math.round(width * 0.94);

    const scene = new THREE.Scene();
    // Properly framed 2.5D-locked tactical camera with generous margin around all 4 corners
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    const baseCamPos = new THREE.Vector3(0, 14.8, 7.8);
    camera.position.copy(baseCamPos);
    camera.lookAt(0, -0.1, 0.1);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = 'auto';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.borderRadius = '4px';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Balanced studio lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(5, 15, 8);
    scene.add(key);
    const rimGold = new THREE.PointLight(0xffb703, 1.2, 24);
    rimGold.position.set(-6, 5, -6);
    scene.add(rimGold);

    // Carved obsidian frame with subtle molten-gold accent trim (Chess Super signature)
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(8.42, 0.34, 8.42),
      new THREE.MeshStandardMaterial({ color: 0x141820, roughness: 0.65, metalness: 0.18 }),
    );
    frame.position.y = -0.22;
    scene.add(frame);

    const goldRim = new THREE.Mesh(
      new THREE.BoxGeometry(8.52, 0.05, 8.52),
      new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.35, metalness: 0.72 }),
    );
    goldRim.position.y = -0.06;
    scene.add(goldRim);

    // 64 Warm Parchment (#E8E2D2) & Tactical Slate (#3D4859) Tiles
    const tileMeshes: THREE.Mesh[] = [];
    const tileGeo = new THREE.BoxGeometry(1, 0.1, 1);
    const lightMat = new THREE.MeshStandardMaterial({ color: 0xe8e2d2, roughness: 0.72, metalness: 0.04 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x3d4859, roughness: 0.72, metalness: 0.08 });

    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const isLight = (file + rank) % 2 === 1;
        const sq = `${FILES[file]}${RANKS[rank]}` as Square;
        const tile = new THREE.Mesh(tileGeo, isLight ? lightMat : darkMat);
        tile.position.set(file - 3.5, -0.05, 3.5 - rank);
        tile.userData = { square: sq };
        scene.add(tile);
        tileMeshes.push(tile);
      }
    }

    const overlayGroup = new THREE.Group();
    const piecesGroup = new THREE.Group();
    const vfxGroup = new THREE.Group();
    scene.add(overlayGroup, piecesGroup, vfxGroup);
    overlayGroupRef.current = overlayGroup;
    piecesGroupRef.current = piecesGroup;
    vfxGroupRef.current = vfxGroup;

    // Hover reticle
    const hoverReticle = new THREE.Mesh(
      new THREE.PlaneGeometry(0.98, 0.98),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 }),
    );
    hoverReticle.rotation.x = -Math.PI / 2;
    hoverReticle.position.y = 0.011;
    hoverReticle.visible = false;
    scene.add(hoverReticle);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const setPointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      setPointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(tileMeshes);
      if (hits.length > 0) {
        hoverReticle.position.x = hits[0].object.position.x;
        hoverReticle.position.z = hits[0].object.position.z;
        hoverReticle.visible = true;
      } else {
        hoverReticle.visible = false;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      setPointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(tileMeshes);
      if (hits.length > 0) {
        const sq = hits[0].object.userData.square as Square | undefined;
        if (sq) useGameStore.getState().selectSquare(sq);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Animate piece leaps/slides
      const anims = animsRef.current;
      for (let i = anims.length - 1; i >= 0; i--) {
        const a = anims[i];
        a.progress = Math.min(1, a.progress + dt / a.duration);
        const t = 1 - Math.pow(1 - a.progress, 3);
        const arc = Math.sin(a.progress * Math.PI) * a.arcHeight;
        a.mesh.position.set(
          a.startX + (a.targetX - a.startX) * t,
          arc,
          a.startZ + (a.targetZ - a.startZ) * t,
        );
        const pop = 1 + Math.sin(a.progress * Math.PI) * 0.14;
        a.mesh.scale.setScalar(a.progress < 0.9 ? pop : 1);
        if (a.progress >= 1) {
          a.mesh.position.set(a.targetX, 0, a.targetZ);
          a.mesh.scale.setScalar(1);
          anims.splice(i, 1);
        }
      }

      // Animate 3D shockwave rings
      const rings = ringsRef.current;
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.life += dt;
        const p = Math.min(1, r.life / r.maxLife);
        r.mesh.scale.setScalar(0.5 + p * r.maxScale);
        (r.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.92 * (1 - p));
        if (p >= 1) {
          vfxGroup.remove(r.mesh);
          rings.splice(i, 1);
        }
      }

      // Animate 3D spark bursts
      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        const p = Math.min(1, s.life / s.maxLife);
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        s.vy -= 9.5 * dt;
        s.mesh.scale.setScalar(Math.max(0.01, 1 - p));
        if (p >= 1) {
          vfxGroup.remove(s.mesh);
          sparks.splice(i, 1);
        }
      }

      // Micro camera shake + Ult punch-in
      if (!reducedMotion && shakeRef.current > 0) {
        shakeRef.current = Math.max(0, shakeRef.current - dt * 3.8);
        const mag = shakeRef.current * 0.22;
        camera.position.set(
          baseCamPos.x + (Math.random() - 0.5) * mag,
          baseCamPos.y - shakeRef.current * 0.45,
          baseCamPos.z + (Math.random() - 0.5) * mag,
        );
        camera.lookAt(0, -0.15, 0.15);
      } else {
        camera.position.copy(baseCamPos);
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.dispose();
    };
  }, [interactive]);

  // Sync pieces, overlays, dramatic movement, and VFX
  useEffect(() => {
    const piecesGroup = piecesGroupRef.current;
    const overlayGroup = overlayGroupRef.current;
    const vfxGroup = vfxGroupRef.current;
    if (!piecesGroup || !overlayGroup || !vfxGroup) return;

    while (piecesGroup.children.length > 0) piecesGroup.remove(piecesGroup.children[0]);
    while (overlayGroup.children.length > 0) overlayGroup.remove(overlayGroup.children[0]);
    animsRef.current = [];

    // 1. Chess.com Yellow Last-Move Highlight
    const lastRecord = game.moveHistory[game.moveHistory.length - 1];
    if (lastRecord) {
      const fromSq = lastRecord.action.from;
      const toSq = lastRecord.action.kind === 'move' ? lastRecord.action.to : lastRecord.action.target;
      [fromSq, toSq].forEach((sq) => {
        const { file, rank } = squareToCoords(sq);
        const hl = new THREE.Mesh(
          new THREE.PlaneGeometry(0.99, 0.99),
          new THREE.MeshBasicMaterial({ color: 0xffff33, transparent: true, opacity: 0.42 }),
        );
        hl.rotation.x = -Math.PI / 2;
        hl.position.set(file - 3.5, 0.008, 3.5 - rank);
        overlayGroup.add(hl);
      });
    }

    // 2. Selected Square
    if (selectedSquare && interactive) {
      const { file, rank } = squareToCoords(selectedSquare);
      const sel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.99, 0.99),
        new THREE.MeshBasicMaterial({ color: 0xffff33, transparent: true, opacity: 0.55 }),
      );
      sel.rotation.x = -Math.PI / 2;
      sel.position.set(file - 3.5, 0.01, 3.5 - rank);
      overlayGroup.add(sel);
    }

    // 3. Legal Moves / Active / Ult Telegraphs
    if (interactive) {
      for (const sq of legalTargets) {
        const { file, rank } = squareToCoords(sq);
        const x = file - 3.5;
        const z = 3.5 - rank;
        if (actionMode === 'active' || actionMode === 'ult') {
          const color = actionMode === 'active' ? 0x00e5ff : 0xfa412d;
          const tileOverlay = new THREE.Mesh(
            new THREE.PlaneGeometry(0.94, 0.94),
            new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.36 }),
          );
          tileOverlay.rotation.x = -Math.PI / 2;
          tileOverlay.position.set(x, 0.013, z);
          overlayGroup.add(tileOverlay);
        } else {
          const occupied = game.pieces.some((p) => p.square === sq);
          const geo = occupied ? new THREE.RingGeometry(0.32, 0.43, 24) : new THREE.CircleGeometry(0.16, 18);
          const dot = new THREE.Mesh(
            geo,
            new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.26, side: THREE.DoubleSide }),
          );
          dot.rotation.x = -Math.PI / 2;
          dot.position.set(x, 0.014, z);
          overlayGroup.add(dot);
        }
      }
    }

    // 4. Sculpted 3D Pieces + Dramatic Movement
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nextCoords = new Map<string, { x: number; z: number }>();

    for (const p of game.pieces) {
      const { file, rank } = squareToCoords(p.square);
      const targetX = file - 3.5;
      const targetZ = 3.5 - rank;
      nextCoords.set(p.id, { x: targetX, z: targetZ });

      const mesh = createSculptedPieceMesh({
        type: p.type,
        color: p.color,
        shielded: p.shielded,
        stunned: p.stunnedTurns > 0,
      });

      const prev = prevCoordsRef.current.get(p.id);
      if (!reducedMotion && prev && (Math.abs(prev.x - targetX) > 0.05 || Math.abs(prev.z - targetZ) > 0.05)) {
        mesh.position.set(prev.x, 0, prev.z);
        animsRef.current.push({
          mesh,
          startX: prev.x,
          startZ: prev.z,
          targetX,
          targetZ,
          arcHeight: p.type === 'n' ? 1.15 : 0.45,
          progress: 0,
          duration: 0.24,
        });
      } else {
        mesh.position.set(targetX, 0, targetZ);
      }
      piecesGroup.add(mesh);
    }
    prevCoordsRef.current = nextCoords;

    // 5. Dramatic 3D VFX Shockwaves & Sparks
    if (!reducedMotion) {
      for (const ev of game.lastEvents) {
        if (!ev.to) continue;
        if (ev.type === 'capture' || ev.type === 'active' || ev.type === 'ult' || ev.type === 'shield-break') {
          const { file, rank } = squareToCoords(ev.to);
          const x = file - 3.5;
          const z = 3.5 - rank;
          const color =
            ev.type === 'ult' ? 0xffb703 : ev.type === 'active' || ev.type === 'shield-break' ? 0x00e5ff : 0xfa412d;

          const ring = new THREE.Mesh(
            new THREE.RingGeometry(0.24, 0.4, 24),
            new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92, side: THREE.DoubleSide }),
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(x, 0.04, z);
          vfxGroup.add(ring);
          ringsRef.current.push({
            mesh: ring,
            life: 0,
            maxLife: ev.type === 'ult' ? 0.6 : 0.38,
            maxScale: ev.type === 'ult' ? 3.4 : 1.8,
          });

          const sparkGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
          const sparkMat = new THREE.MeshBasicMaterial({ color });
          const count = ev.type === 'ult' ? 20 : 12;
          for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
            const spd = (ev.type === 'ult' ? 4.2 : 2.6) + Math.random() * 1.5;
            const spark = new THREE.Mesh(sparkGeo, sparkMat);
            spark.position.set(x, 0.4, z);
            vfxGroup.add(spark);
            sparksRef.current.push({
              mesh: spark,
              vx: Math.cos(angle) * spd,
              vy: 2.8 + Math.random() * 2.4,
              vz: Math.sin(angle) * spd,
              life: 0,
              maxLife: 0.45 + Math.random() * 0.2,
            });
          }

          if (ev.type === 'ult') shakeRef.current = 1.0;
          else if (ev.type === 'capture') shakeRef.current = 0.55;
        }
      }
    }
  }, [game, selectedSquare, actionMode, legalTargets, interactive]);

  return (
    <div className="w-full select-none">
      <div ref={mountRef} className={`w-full ${interactive ? 'cursor-pointer' : ''}`} />
    </div>
  );
}
