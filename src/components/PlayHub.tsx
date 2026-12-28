import { Cpu, Crown, Flame, Globe, Swords, Trophy, Users } from 'lucide-react';
import type { AIDifficulty } from '../engine/ai';
import { RookieSprite } from '../renderer/RookieSprite';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';

const BOTS: { id: AIDifficulty; label: string; elo: number; desc: string }[] = [
  { id: 'casual', label: 'Rookie Bot (Casual)', elo: 1050, desc: 'Playful abilities, great for learning combos' },
  { id: 'tactical', label: 'Rookie Bot (Tactical)', elo: 1450, desc: 'Sharp Active setups & Ult punishment' },
  { id: 'grandmaster', label: 'Rookie Bot (GM)', elo: 2100, desc: 'Deep Alpha-Beta ability calculation' },
];

export function PlayHub() {
  const openDraftForMatch = useGameStore((s) => s.openDraftForMatch);
  const setScreen = useGameStore((s) => s.setScreen);
  const stats = useGameStore((s) => s.stats);
  const user = useAuthStore((s) => s.user);
  const setAuthModalOpen = useAuthStore((s) => s.setAuthModalOpen);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-[#1A1F2B] border border-slate-700/70 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="shrink-0 bg-[#12151C] p-3.5 rounded-2xl border border-[#FFB703]/40 shadow-lg shadow-[#FFB703]/10">
            <RookieSprite state="idle" size={84} />
          </div>
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFB703]/15 text-[#FFB703] text-xs font-black uppercase tracking-wider">
              <Flame className="w-3.5 h-3.5" /> 2.5D + 3D Ability Chess
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              CHESS <span className="text-[#FFB703]">SUPER</span>
            </h1>
            <p className="text-slate-300 max-w-lg text-sm">
              Draft your piece superpowers before battle. Play offline as Guest or sign in for Online &amp; Ranked.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 shrink-0 w-full sm:w-auto">
          <button
            onClick={() => openDraftForMatch('ranked', 'tactical')}
            className="px-6 py-3 rounded-xl bg-[#FFB703] text-slate-950 font-black text-sm inline-flex items-center justify-center gap-2 hover:brightness-110 transition cursor-pointer shadow-lg shadow-[#FFB703]/20"
          >
            <Crown className="w-4 h-4" /> Play Ranked
          </button>
          <button
            onClick={() => setScreen('online')}
            className="px-6 py-2.5 rounded-xl bg-[#12151C] border border-[#00E5FF]/50 text-[#00E5FF] font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#00E5FF]/10 transition cursor-pointer"
          >
            <Globe className="w-4 h-4" /> Online Lobby
          </button>
        </div>
      </section>

      {/* Player Status Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-800 p-4">
          <div className="text-xs text-slate-400 uppercase font-semibold flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-[#FFB703]" /> {user.isGuest ? 'Guest ELO' : 'Ranked ELO'}
          </div>
          <div className="text-2xl font-black text-white mt-1">{user.rating}</div>
        </div>
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-800 p-4">
          <div className="text-xs text-slate-400 uppercase font-semibold">Division</div>
          <div className="text-2xl font-black text-[#FFB703] mt-1">{user.division}</div>
        </div>
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-800 p-4">
          <div className="text-xs text-slate-400 uppercase font-semibold">Win Streak</div>
          <div className="text-2xl font-black text-[#00E5FF] mt-1">{stats.streak}</div>
        </div>
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-800 p-4 flex flex-col justify-between">
          <div className="text-xs text-slate-400 uppercase font-semibold">Account</div>
          {user.isGuest ? (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="mt-1 text-left text-sm font-black text-[#00E5FF] hover:underline cursor-pointer"
            >
              Sign In (Guest) →
            </button>
          ) : (
            <div className="text-lg font-black text-white mt-1 truncate">{user.username}</div>
          )}
        </div>
      </section>

      {/* Play Modes Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-3xl bg-[#1A1F2B] border border-slate-700/70 p-5 space-y-3">
          <div className="flex items-center gap-2 text-base font-black text-white">
            <Cpu className="w-5 h-5 text-[#FFB703]" /> Versus Bot (Offline Ready)
          </div>
          <div className="space-y-2">
            {BOTS.map((bot) => (
              <button
                key={bot.id}
                onClick={() => openDraftForMatch('bot', bot.id)}
                className="w-full text-left px-4 py-3 rounded-xl bg-[#12151C] border border-slate-800 hover:border-[#FFB703] transition cursor-pointer flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-sm text-white flex items-center gap-2">
                    {bot.label}
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-[#FFB703]">
                      {bot.elo}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">{bot.desc}</div>
                </div>
                <Swords className="w-4 h-4 text-[#FFB703]" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <button
            onClick={() => openDraftForMatch('local')}
            className="flex-1 rounded-3xl bg-[#1A1F2B] border border-slate-700/70 hover:border-[#00E5FF] p-5 text-left transition cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center gap-2 text-base font-black text-white">
              <Users className="w-5 h-5 text-[#00E5FF]" /> Pass &amp; Play (2P Local)
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Head-to-head on one device with full pre-match draft and 2.5D/3D board toggle.
            </p>
          </button>

          <button
            onClick={() => setScreen('ranked')}
            className="flex-1 rounded-3xl bg-[#1A1F2B] border border-slate-700/70 hover:border-[#FFB703] p-5 text-left transition cursor-pointer flex flex-col justify-between"
          >
            <div className="flex items-center gap-2 text-base font-black text-white">
              <Crown className="w-5 h-5 text-[#FFB703]" /> Ranked Leaderboard
            </div>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              View Season 1 Super GM rankings, divisions, and queue for ELO matches.
            </p>
          </button>
        </div>
      </section>
    </div>
  );
}
