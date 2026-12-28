import { useState } from 'react';
import { ChevronRight, Cpu, Crown, Globe, Swords, Users } from 'lucide-react';
import type { AIDifficulty } from '../engine/ai';
import { RookieSprite } from '../renderer/RookieSprite';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';

const BOT_TIERS: { id: AIDifficulty; label: string; elo: number }[] = [
  { id: 'casual', label: 'Casual', elo: 1050 },
  { id: 'tactical', label: 'Tactical', elo: 1450 },
  { id: 'grandmaster', label: 'Grandmaster', elo: 2100 },
];

export function PlayHub() {
  const openDraftForMatch = useGameStore((s) => s.openDraftForMatch);
  const setScreen = useGameStore((s) => s.setScreen);
  const stats = useGameStore((s) => s.stats);
  const user = useAuthStore((s) => s.user);
  const setAuthModalOpen = useAuthStore((s) => s.setAuthModalOpen);
  const [selectedBot, setSelectedBot] = useState<AIDifficulty>('tactical');

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 lg:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center">
        {/* Left: Editorial Hero & Tactile Board Preview */}
        <div className="space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold leading-[1.04] text-white">
              Chess, rebuilt with piece abilities.
            </h1>
            <p className="text-slate-300 text-base sm:text-lg max-w-xl leading-relaxed">
              Draft your squad&apos;s Passive, Active, and Ultimate kits before every match. Switch
              seamlessly between 2.5D tactical clarity and the 3D Three.js arena.
            </p>
          </div>

          {/* Interactive Visual Anchor: Tilted Mini Board + Rookie */}
          <div className="relative rounded-2xl bg-[#181C26] border border-white/[0.08] p-6 overflow-hidden">
            <div className="flex items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-[#12151C] border border-[#FFB703]/30">
                  <RookieSprite state="idle" size={64} />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{user.username}</div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                    <span className="font-mono-num text-[#FFB703] font-bold">{user.rating} ELO</span>
                    <span>{user.division}</span>
                    <span>
                      {stats.wins}W / {stats.losses}L
                    </span>
                  </div>
                </div>
              </div>

              {user.isGuest && (
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="px-3.5 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-white transition cursor-pointer shrink-0"
                >
                  Sign in for Ranked
                </button>
              )}
            </div>

            {/* Decorative 8-column board bar */}
            <div className="mt-6 grid grid-cols-8 h-3 rounded overflow-hidden opacity-85">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className={i % 2 === 0 ? 'bg-[#D8DEE9]' : 'bg-[#232A38]'} />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Chess.com-Style Focused Match Launcher */}
        <div className="rounded-2xl bg-[#181C26] border border-white/[0.08] p-6 space-y-5 shadow-2xl shadow-black/40">
          <div className="space-y-1">
            <h2 className="text-xl font-display font-bold text-white">Start a match</h2>
            <p className="text-xs text-slate-400">
              Every mode opens the pre-match superpower draft before move 1.
            </p>
          </div>

          <div className="space-y-2.5">
            {/* Primary CTA: Ranked */}
            <button
              onClick={() => openDraftForMatch('ranked', 'tactical')}
              className="w-full flex items-center justify-between px-4 py-4 rounded-xl bg-[#FFB703] text-[#12151C] font-bold hover:brightness-105 transition cursor-pointer"
            >
              <div className="flex items-center gap-3 text-left">
                <Crown className="w-5 h-5 shrink-0" />
                <div>
                  <div className="text-sm font-extrabold">Play Ranked</div>
                  <div className="text-xs text-[#12151C]/75">Climb from Bronze to Super GM</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Online Lobby */}
            <button
              onClick={() => setScreen('online')}
              className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl bg-[#12151C] border border-white/[0.08] hover:border-[#00E5FF]/60 text-left transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-[#00E5FF] shrink-0" />
                <div>
                  <div className="text-sm font-bold text-white">Play Online</div>
                  <div className="text-xs text-slate-400">Quick match or private room code</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>

            {/* Versus Bot with inline tier selector */}
            <div className="rounded-xl bg-[#12151C] border border-white/[0.08] p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Cpu className="w-4 h-4 text-[#FFB703]" />
                  <span className="text-sm font-bold text-white">Play vs. Bot</span>
                </div>
                <span className="text-[11px] text-slate-400">Works offline</span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {BOT_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    onClick={() => setSelectedBot(tier.id)}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      selectedBot === tier.id
                        ? 'bg-[#232A38] text-white border border-[#FFB703]/60'
                        : 'bg-transparent text-slate-400 border border-white/[0.06] hover:text-white'
                    }`}
                  >
                    <div>{tier.label}</div>
                    <div className="font-mono-num text-[10px] text-slate-400">{tier.elo}</div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => openDraftForMatch('bot', selectedBot)}
                className="w-full py-2.5 rounded-lg bg-[#232A38] hover:bg-[#2c3547] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5 text-[#FFB703]" /> Draft vs. {selectedBot} Bot
              </button>
            </div>

            {/* Pass & Play */}
            <button
              onClick={() => openDraftForMatch('local')}
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#12151C] border border-white/[0.08] hover:border-white/20 text-left transition cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4 text-slate-300 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-white">Pass &amp; Play</div>
                  <div className="text-xs text-slate-400">Two players on this device</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
