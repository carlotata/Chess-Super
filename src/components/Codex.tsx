import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowLeft, Flame, Shield, Zap } from 'lucide-react';
import { PIECE_KITS } from '../engine/abilities';
import { PIECE_ARCHETYPES } from '../engine/loadouts';
import type { PieceType } from '../engine/types';
import { createSculptedPieceMesh } from '../renderer/pieceMesh3D';
import { useGameStore } from '../store/gameStore';

const PIECE_ORDER: PieceType[] = ['p', 'n', 'b', 'r', 'q', 'k'];
const PIECE_SLUGS: Record<PieceType, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

function getInitialPieceFromPath(): PieceType {
  if (typeof window === 'undefined') return 'q';
  const seg = window.location.pathname.split('/')[2]?.toLowerCase();
  const match = PIECE_ORDER.find((t) => PIECE_SLUGS[t] === seg);
  return match ?? 'q';
}

function PieceTurntable3D({ type }: { type: PieceType }) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 260;
    const height = 220;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    camera.position.set(0, 1.55, 2.9);
    camera.lookAt(0, 0.52, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 1.3);
    key.position.set(3, 6, 4);
    scene.add(key);
    const rim = new THREE.PointLight(0x81b64c, 1.8, 12);
    rim.position.set(-3, 2, -2);
    scene.add(rim);

    // Pedestal disc
    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.8, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e1c1a, roughness: 0.4, metalness: 0.5 }),
    );
    plinth.position.y = -0.07;
    scene.add(plinth);

    const piece = createSculptedPieceMesh({ type, color: 'w' });
    scene.add(piece);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!reducedMotion) piece.rotation.y += 0.012;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.dispose();
    };
  }, [type]);

  return <div ref={mountRef} className="w-full h-[220px] flex items-center justify-center" />;
}

export function Codex() {
  const setScreen = useGameStore((s) => s.setScreen);
  const [selected, setSelected] = useState<PieceType>(getInitialPieceFromPath);

  const handleSelectPiece = (type: PieceType) => {
    setSelected(type);
    window.history.replaceState({ screen: 'codex' }, '', `/codex/${PIECE_SLUGS[type]}`);
  };

  const kit = PIECE_KITS[selected];
  const archetypes = PIECE_ARCHETYPES[selected];

  return (
    <div className="max-w-[1040px] mx-auto px-4 py-6 space-y-5">
      <div className="bg-[#262421] rounded-[5px] p-5 flex items-center justify-between shadow">
        <div>
          <h2 className="text-[22px] font-extrabold text-white">Piece Ability Codex</h2>
          <p className="text-[13px] text-white/65 mt-0.5">
            Inspect every piece&apos;s sculpted 3D model, Passive, Active cooldown, Ultimate, and Draft Archetypes.
          </p>
        </div>
        <button
          onClick={() => setScreen('hub')}
          className="px-4 py-2 text-xs font-bold cc-btn-secondary inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>

      {/* 2-Column Armory Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-4 items-start">
        {/* Left: 6 Piece Selector List */}
        <div className="bg-[#262421] rounded-[5px] p-2 space-y-1 shadow">
          {PIECE_ORDER.map((type) => {
            const item = PIECE_KITS[type];
            const active = selected === type;
            return (
              <button
                key={type}
                onClick={() => handleSelectPiece(type)}
                className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-[4px] flex items-center justify-between text-left transition cursor-pointer ${
                  active
                    ? 'bg-[#81B64C]/20 border border-[#81B64C] text-white'
                    : 'bg-transparent border border-transparent text-white/75 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <div>
                  <div className="text-sm font-bold">{item.title}</div>
                  <div className="text-[11px] text-white/55">{item.role}</div>
                </div>
                <span className="text-xs font-mono-clock text-[#81B64C] font-bold">
                  {item.active.cooldown}t
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Live 3D Turntable + Full Tactical Breakdown */}
        <div className="bg-[#262421] rounded-[5px] p-5 space-y-5 shadow">
          <div className="grid grid-cols-1 sm:grid-cols-[240px_1fr] gap-5 items-center pb-5 border-b border-white/10">
            <div className="rounded-[5px] bg-black/30 border border-white/[0.06] overflow-hidden">
              <PieceTurntable3D type={selected} />
            </div>

            <div className="space-y-3">
              <div>
                <h3 className="text-[26px] font-extrabold text-white leading-tight">{kit.title}</h3>
                <div className="text-xs font-semibold text-[#81B64C] mt-0.5">{kit.role}</div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-[4px] bg-black/25">
                  <div className="font-bold text-white flex items-center gap-1.5 mb-0.5">
                    <Shield className="w-3.5 h-3.5 text-white/60" /> Passive: {kit.passive.name}
                  </div>
                  <p className="text-white/70 leading-relaxed">{kit.passive.description}</p>
                </div>

                <div className="p-3 rounded-[4px] bg-[#00E5FF]/[0.08] border border-[#00E5FF]/25">
                  <div className="flex items-center justify-between font-bold text-[#00E5FF] mb-0.5">
                    <span className="flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5" /> Active: {kit.active.name}
                    </span>
                    <span className="font-mono-clock">{kit.active.cooldown} turns</span>
                  </div>
                  <p className="text-white/85 leading-relaxed">{kit.active.description}</p>
                </div>

                <div className="p-3 rounded-[4px] bg-[#FFB703]/[0.1] border border-[#FFB703]/30">
                  <div className="flex items-center justify-between font-bold text-[#FFB703] mb-0.5">
                    <span className="flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5" /> Ultimate: {kit.ult.name}
                    </span>
                    <span className="font-mono-clock">100% Ult</span>
                  </div>
                  <p className="text-white/90 leading-relaxed">{kit.ult.description}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Selectable Draft Archetypes */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-white/65 uppercase">Draft Archetypes</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {archetypes.map((arch) => (
                <div key={arch.id} className="p-3.5 rounded-[4px] bg-black/25 border border-white/[0.06] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">{arch.name}</span>
                    <span
                      className="text-[11px] px-2 py-0.5 rounded font-bold"
                      style={{ backgroundColor: `${arch.accent}22`, color: arch.accent }}
                    >
                      {arch.tag}
                    </span>
                  </div>
                  <div className="text-xs text-white/65">{arch.passiveBonus}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
