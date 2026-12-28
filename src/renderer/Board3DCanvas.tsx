import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FILES, RANKS, squareToCoords } from '../engine/boardUtils';
import type { PieceEntity, Square } from '../engine/types';
import { useGameStore } from '../store/gameStore';

interface ActiveParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

interface ActiveRing {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxScale: number;
}

function buildStylizedPieceMesh(piece: PieceEntity): THREE.Group {
  const group = new THREE.Group();
  const isWhite = piece.color === 'w';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: isWhite ? 0xeef2f7 : 0x1b2230,
    roughness: isWhite ? 0.3 : 0.38,
    metalness: isWhite ? 0.18 : 0.48,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: piece.stunnedTurns > 0 ? 0xff3b5c : isWhite ? 0x00e5ff : 0xffb703,
    emissive: piece.stunnedTurns > 0 ? 0x881122 : isWhite ? 0x003344 : 0x442800,
    roughness: 0.25,
    metalness: 0.72,
  });

  // Fast contact shadow disc (zero shadow-map GPU overhead)
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.41, 16),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.36 }),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.008;
  group.add(contactShadow);

  // Pedestal base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.37, 0.14, 14), bodyMat);
  base.position.y = 0.07;
  group.add(base);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 8, 18), accentMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.14;
  group.add(ring);

  if (piece.type === 'p') {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.23, 0.36, 12), bodyMat);
    stem.position.y = 0.32;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), bodyMat);
    head.position.y = 0.6;
    group.add(stem, head);
  } else if (piece.type === 'r') {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.54, 12), bodyMat);
    tower.position.y = 0.41;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.23, 0.18, 8), accentMat);
    crown.position.y = 0.74;
    group.add(tower, crown);
  } else if (piece.type === 'n') {
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.5, 0.3), bodyMat);
    neck.position.set(0, 0.41, 0);
    neck.rotation.x = -0.18;
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.2, 0.36), accentMat);
    snout.position.set(0, 0.66, 0.12);
    snout.rotation.x = 0.25;
    group.add(neck, snout);
  } else if (piece.type === 'b') {
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.64, 12), bodyMat);
    robe.position.y = 0.46;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14), accentMat);
    gem.position.y = 0.86;
    group.add(robe, gem);
  } else if (piece.type === 'q') {
    const gown = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.28, 0.72, 14), bodyMat);
    gown.position.y = 0.5;
    const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 8, 16), accentMat);
    tiara.rotation.x = Math.PI / 2;
    tiara.position.y = 0.9;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), accentMat);
    orb.position.y = 1.03;
    group.add(gown, tiara, orb);
  } else {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.29, 0.8, 14), bodyMat);
    body.position.y = 0.54;
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.3, 0.09), accentMat);
    crossV.position.y = 1.1;
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 0.09), accentMat);
    crossH.position.y = 1.14;
    group.add(body, crossV, crossH);
  }

  if (piece.shielded) {
    const shield = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 14, 14),
      new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        transparent: true,
        opacity: 0.22,
        wireframe: true,
      }),
    );
    shield.position.y = 0.5;
    group.add(shield);
  }

  return group;
}

export function Board3DCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const piecesGroupRef = useRef<THREE.Group | null>(null);
  const overlayGroupRef = useRef<THREE.Group | null>(null);
  const vfxGroupRef = useRef<THREE.Group | null>(null);
  const particlesRef = useRef<ActiveParticle[]>([]);
  const ringsRef = useRef<ActiveRing[]>([]);
  const ultPunchRef = useRef<number>(0);

  const game = useGameStore((s) => s.game);
  const selectedSquare = useGameStore((s) => s.selectedSquare);
  const actionMode = useGameStore((s) => s.actionMode);
  const legalTargets = useGameStore((s) => s.legalTargets);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = Math.round(width * 0.8);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    camera.position.set(0, 8.8, 8.6);
    camera.lookAt(0, -0.1, 0.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lightweight 3-point arena lighting (no costly shadow map)
    scene.add(new THREE.AmbientLight(0xd8dee9, 0.9));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
    keyLight.position.set(5, 13, 7);
    scene.add(keyLight);

    const goldRim = new THREE.PointLight(0xffb703, 1.9, 26);
    goldRim.position.set(-6.5, 4.5, -5.5);
    scene.add(goldRim);

    const cyanRim = new THREE.PointLight(0x00e5ff, 1.3, 24);
    cyanRim.position.set(6.5, 4, -5);
    scene.add(cyanRim);

    // Arena Surrounding Plinth & Corner Beacons (ultra-low poly, high visual depth)
    const arenaPlinth = new THREE.Mesh(
      new THREE.CylinderGeometry(7.2, 7.6, 0.35, 8),
      new THREE.MeshStandardMaterial({ color: 0x0b0e14, roughness: 0.7, metalness: 0.35 }),
    );
    arenaPlinth.position.y = -0.66;
    scene.add(arenaPlinth);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(8.65, 0.42, 8.65),
      new THREE.MeshStandardMaterial({ color: 0x111620, roughness: 0.42, metalness: 0.55 }),
    );
    frame.position.y = -0.25;
    scene.add(frame);

    const goldTrim = new THREE.Mesh(
      new THREE.BoxGeometry(8.76, 0.07, 8.76),
      new THREE.MeshStandardMaterial({
        color: 0xffb703,
        emissive: 0x332000,
        roughness: 0.25,
        metalness: 0.85,
      }),
    );
    goldTrim.position.y = -0.04;
    scene.add(goldTrim);

    // 4 Corner Arena Pylons with glowing tips
    const pylonGeo = new THREE.BoxGeometry(0.28, 0.7, 0.28);
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0x1b2230, metalness: 0.6, roughness: 0.3 });
    const beaconGeo = new THREE.OctahedronGeometry(0.12);
    const corners: [number, number, number][] = [
      [-4.55, 0.1, -4.55],
      [4.55, 0.1, -4.55],
      [-4.55, 0.1, 4.55],
      [4.55, 0.1, 4.55],
    ];
    corners.forEach(([cx, cy, cz], idx) => {
      const pylon = new THREE.Mesh(pylonGeo, pylonMat);
      pylon.position.set(cx, cy, cz);
      const beacon = new THREE.Mesh(
        beaconGeo,
        new THREE.MeshBasicMaterial({ color: idx < 2 ? 0xffb703 : 0x00e5ff }),
      );
      beacon.position.set(cx, cy + 0.5, cz);
      scene.add(pylon, beacon);
    });

    // 64 Interactive Tiles
    const tileMeshes: THREE.Mesh[] = [];
    const lightTileMat = new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.45, metalness: 0.1 });
    const darkTileMat = new THREE.MeshStandardMaterial({ color: 0x232a38, roughness: 0.45, metalness: 0.18 });
    const tileGeo = new THREE.BoxGeometry(0.99, 0.12, 0.99);

    for (let rank = 0; rank < 8; rank++) {
      for (let file = 0; file < 8; file++) {
        const isLight = (file + rank) % 2 === 1;
        const sq = `${FILES[file]}${RANKS[rank]}` as Square;
        const tile = new THREE.Mesh(tileGeo, isLight ? lightTileMat : darkTileMat);
        tile.position.set(file - 3.5, -0.06, 3.5 - rank);
        tile.userData = { square: sq };
        scene.add(tile);
        tileMeshes.push(tile);
      }
    }

    // Hover Tile Indicator
    const hoverMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.38, 0.46, 4),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, side: THREE.DoubleSide }),
    );
    hoverMesh.rotation.x = -Math.PI / 2;
    hoverMesh.rotation.z = Math.PI / 4;
    hoverMesh.position.y = 0.018;
    hoverMesh.visible = false;
    scene.add(hoverMesh);

    const overlayGroup = new THREE.Group();
    const piecesGroup = new THREE.Group();
    const vfxGroup = new THREE.Group();
    scene.add(overlayGroup, piecesGroup, vfxGroup);
    overlayGroupRef.current = overlayGroup;
    piecesGroupRef.current = piecesGroup;
    vfxGroupRef.current = vfxGroup;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(tileMeshes);
      if (hits.length > 0) {
        hoverMesh.position.x = hits[0].object.position.x;
        hoverMesh.position.z = hits[0].object.position.z;
        hoverMesh.visible = true;
      } else {
        hoverMesh.visible = false;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      updatePointer(e);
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
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);

      // Update lightweight VFX particles
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 0.035;
        p.mesh.position.x += p.vx;
        p.mesh.position.y += p.vy;
        p.mesh.position.z += p.vz;
        p.vy -= 0.008;
        const t = 1 - p.life / p.maxLife;
        p.mesh.scale.setScalar(Math.max(0.01, t));
        if (p.life >= p.maxLife) {
          vfxGroup.remove(p.mesh);
          particles.splice(i, 1);
        }
      }

      // Update expanding shockwave rings
      const rings = ringsRef.current;
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.life += 0.04;
        const progress = r.life / r.maxLife;
        const scale = 0.5 + progress * r.maxScale;
        r.mesh.scale.setScalar(scale);
        (r.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.9 * (1 - progress));
        if (r.life >= r.maxLife) {
          vfxGroup.remove(r.mesh);
          rings.splice(i, 1);
        }
      }

      // Subtle Ult camera punch-in
      if (!reducedMotion && ultPunchRef.current > 0) {
        ultPunchRef.current = Math.max(0, ultPunchRef.current - 0.045);
        const punch = Math.sin(ultPunchRef.current * Math.PI) * 0.75;
        camera.position.set(0, 8.8 - punch, 8.6 - punch * 0.8);
        camera.lookAt(0, -0.1, 0.2);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.dispose();
    };
  }, []);

  // Sync pieces, telegraphs, and trigger VFX bursts
  useEffect(() => {
    const piecesGroup = piecesGroupRef.current;
    const overlayGroup = overlayGroupRef.current;
    const vfxGroup = vfxGroupRef.current;
    if (!piecesGroup || !overlayGroup || !vfxGroup) return;

    while (piecesGroup.children.length > 0) piecesGroup.remove(piecesGroup.children[0]);
    while (overlayGroup.children.length > 0) overlayGroup.remove(overlayGroup.children[0]);

    // Last move highlight
    const lastRecord = game.moveHistory[game.moveHistory.length - 1];
    if (lastRecord) {
      const fromSq = lastRecord.action.from;
      const toSq = lastRecord.action.kind === 'move' ? lastRecord.action.to : lastRecord.action.target;
      [fromSq, toSq].forEach((sq) => {
        const { file, rank } = squareToCoords(sq);
        const hl = new THREE.Mesh(
          new THREE.PlaneGeometry(0.96, 0.96),
          new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.22 }),
        );
        hl.rotation.x = -Math.PI / 2;
        hl.position.set(file - 3.5, 0.012, 3.5 - rank);
        overlayGroup.add(hl);
      });
    }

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
        new THREE.RingGeometry(0.22, 0.37, 20),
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

    // Spawn lightweight 3D VFX bursts for captures, actives, and ults
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      for (const ev of game.lastEvents) {
        if (!ev.to) continue;
        if (ev.type === 'capture' || ev.type === 'active' || ev.type === 'ult' || ev.type === 'shield-break') {
          const { file, rank } = squareToCoords(ev.to);
          const x = file - 3.5;
          const z = 3.5 - rank;
          const color =
            ev.type === 'ult' ? 0xffb703 : ev.type === 'active' || ev.type === 'shield-break' ? 0x00e5ff : 0xff3b5c;

          // Shockwave ring
          const ringMesh = new THREE.Mesh(
            new THREE.RingGeometry(0.25, 0.42, 24),
            new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
          );
          ringMesh.rotation.x = -Math.PI / 2;
          ringMesh.position.set(x, 0.05, z);
          vfxGroup.add(ringMesh);
          ringsRef.current.push({
            mesh: ringMesh,
            life: 0,
            maxLife: ev.type === 'ult' ? 1.2 : 0.7,
            maxScale: ev.type === 'ult' ? 3.2 : 1.6,
          });

          // Spark burst (10 particles)
          const sparkGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
          const sparkMat = new THREE.MeshBasicMaterial({ color });
          const count = ev.type === 'ult' ? 14 : 8;
          for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count;
            const speed = 0.06 + Math.random() * 0.06;
            const spark = new THREE.Mesh(sparkGeo, sparkMat);
            spark.position.set(x, 0.35, z);
            vfxGroup.add(spark);
            particlesRef.current.push({
              mesh: spark,
              vx: Math.cos(angle) * speed,
              vy: 0.08 + Math.random() * 0.08,
              vz: Math.sin(angle) * speed,
              life: 0,
              maxLife: 0.8 + Math.random() * 0.3,
            });
          }

          if (ev.type === 'ult') ultPunchRef.current = 1;
        }
      }
    }
  }, [game, selectedSquare, actionMode, legalTargets]);

  return (
    <div className="relative w-full flex items-center justify-center select-none">
      <div
        ref={mountRef}
        className="w-full max-w-[640px] rounded-xl overflow-hidden cursor-pointer"
      />
    </div>
  );
}
