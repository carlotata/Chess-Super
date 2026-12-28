import { BookOpen, Cpu, Flame, Shield, Swords, Trophy, Users } from 'lucide-react';
import type { AIDifficulty } from '../engine/ai';
import { RookieSprite } from '../renderer/RookieSprite';
import { useGameStore } from '../store/gameStore';

const DIFFICULTIES: { id: AIDifficulty; label: string; desc: string }[] = [
  { id: 'casual', label: 'Casual', desc: 'Playful abilities, forgiving tactics' },
  { id: 'tactical', label: 'Tactical', desc: 'Sharp combos & Ult punishment' },
  { id: 'grandmaster', label: 'Grandmaster', desc: 'Deep Alpha-Beta ability search' },
];

export function PlayHub() {
  const startMatch = useGameStore((s) => s.startMatch);
  const setScreen = useGameStore((s) => s.setScreen);
  const difficulty = useGameStore((s) => s.difficulty);
  const stats = useGameStore((s) => s.stats);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#1A1F2B] border border-slate-700/60 p-6 sm:p-10 flex flex-col sm:flex-row items-center gap-6">
        <div className="shrink-0 bg-[#12151C] p-4 rounded-2xl border border-[#FFB703]/40 shadow-lg shadow-[#FFB703]/10">
          <RookieSprite state="idle" size={96} />
        </div>
        <div className="text-center sm:text-left space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFB703]/15 text-[#FFB703] text-xs font-bold uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5" /> Pure 2.5D Ability Chess
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            CHESS <span className="text-[#FFB703]">SUPER</span>
          </h1>
          <p className="text-slate-300 max-w-xl text-sm sm:text-base">
            Every classic piece is juiced with a <strong className="text-white">Passive</strong>, a cooldown{' '}
            <strong className="text-[#00E5FF]">Active</strong>, and a game-breaking{' '}
            <strong className="text-[#FFB703]">Ultimate</strong>. 100% offline. Zero account.
          </p>
        </div>
      </section>

      {/* Local Stats Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-800 p-4">
          <div className="text-xs text-slate-400 uppercase font-semibold flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-[#FFB703]" /> Local Rating
          </div>
          <div className="text-2xl font-black text-white mt-1">{stats.rating}</div>
        </div>
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-800 p-4">
          <div className="text-xs text-slate-400 uppercase font-semibold">Record</div>
          <div className="text-2xl font-black text-white mt-1">
            {stats.wins}W - {stats.losses}L
          </div>
        </div>
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-800 p-4">
          <div className="text-xs text-slate-400 uppercase font-semibold">Win Streak</div>
          <div className="text-2xl font-black text-[#00E5FF] mt-1">{stats.streak}</div>
        </div>
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-800 p-4">
          <div className="text-xs text-slate-400 uppercase font-semibold">Ults Cast</div>
          <div className="text-2xl font-black text-[#FFB703] mt-1">{stats.ultsCast}</div>
        </div>
      </section>

      {/* Mode Selection */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-3xl bg-[#1A1F2B] border border-slate-700/70 p-6 space-y-4">
          <div className="flex items-center gap-2 text-lg font-bold text-white">
            <Cpu className="w-5 h-5 text-[#FFB703]" /> Battle Ability-Aware AI
          </div>
          <div className="space-y-2">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                onClick={() => startMatch('ai', d.id)}
                className={`w-full text-left px-4 py-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                  difficulty === d.id
                    ? 'bg-[#FFB703]/15 border-[#FFB703] text-white'
                    : 'bg-[#12151C] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div>
                  <div className="font-bold text-sm">{d.label}</div>
                  <div className="text-xs text-slate-400">{d.desc}</div>
                </div>
                <Swords className="w-4 h-4 text-[#FFB703]" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <button
            onClick={() => startMatch('local')}
            className="flex-1 rounded-3xl bg-[#1A1F2B] border border-slate-700/70 hover:border-[#00E5FF] p-6 text-left transition cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center gap-2 text-lg font-bold text-white">
              <Users className="w-5 h-5 text-[#00E5FF]" /> Pass &amp; Play (2P Local)
            </div>
            <p className="text-sm text-slate-400 mt-2">
              Play head-to-head on the same device with full Passive, Active, and Ult kits.
            </p>
          </button>

          <button
            onClick={() => setScreen('codex')}
            className="flex-1 rounded-3xl bg-[#1A1F2B] border border-slate-700/70 hover:border-[#FFB703] p-6 text-left transition cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center gap-2 text-lg font-bold text-white">
              <BookOpen className="w-5 h-5 text-[#FFB703]" /> Piece Ability Codex
            </div>
            <p className="text-sm text-slate-400 mt-2">
              Inspect all 6 pieces&apos; Passive, Active, and Ultimate kits before entering the arena.
            </p>
          </button>
        </div>
      </section>

      <footer className="text-center text-xs text-slate-500 flex items-center justify-center gap-2">
        <Shield className="w-3.5 h-3.5" /> Works 100% Offline • PWA &amp; Capacitor Ready
      </footer>
    </div>
  );
}
