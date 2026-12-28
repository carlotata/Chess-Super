import { useState } from 'react';
import { Cpu, Crown, Globe, Users } from 'lucide-react';
import type { AIDifficulty } from '../engine/ai';
import { BoardCanvas } from '../renderer/BoardCanvas';
import { RookieSprite } from '../renderer/RookieSprite';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';

const BOT_TIERS: { id: AIDifficulty; label: string; elo: number }[] = [
  { id: 'casual', label: 'Casual', elo: 1050 },
  { id: 'tactical', label: 'Tactical', elo: 1450 },
  { id: 'grandmaster', label: 'GM', elo: 2100 },
];

export function PlayHub() {
  const openDraftForMatch = useGameStore((s) => s.openDraftForMatch);
  const setScreen = useGameStore((s) => s.setScreen);
  const user = useAuthStore((s) => s.user);
  const [selectedBot, setSelectedBot] = useState<AIDifficulty>('tactical');

  return (
    <div className="max-w-[1140px] mx-auto px-3 sm:px-5 py-5 flex flex-col lg:flex-row items-start justify-center gap-6">
      {/* Left: Live 2.5D Board Preview */}
      <div className="w-full max-w-[640px] mx-auto lg:mx-0 space-y-2.5">
        <div className="rounded-xl overflow-hidden border border-white/[0.08] bg-[#141820]">
          <BoardCanvas interactive={false} />
        </div>
        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#171B24] border border-white/[0.08] text-xs">
          <div className="flex items-center gap-2.5">
            <RookieSprite state="idle" size={26} />
            <span className="font-bold text-white">{user.username}</span>
            <span className="font-mono-clock text-[#F5A623]">{user.rating} ELO</span>
          </div>
          <span className="text-slate-400">{user.division} Division</span>
        </div>
      </div>

      {/* Right: Chess Super Original Command Panel */}
      <aside className="w-full lg:w-[350px] shrink-0 bg-[#171B24] border border-white/[0.08] rounded-xl p-5 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-display font-extrabold text-white">Chess Super</h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              Draft your piece heroes, charge Ult energy, and trigger unique Passive, Active, and
              Ultimate abilities.
            </p>
          </div>

          <button
            onClick={() => openDraftForMatch('bot', selectedBot)}
            className="w-full h-13 text-base cs-btn-primary cursor-pointer"
          >
            Draft &amp; Play
          </button>

          {/* Bot Difficulty */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-[#F5A623]" /> Bot Strength (Offline)
            </div>
            <div className="grid grid-cols-3 gap-2">
              {BOT_TIERS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedBot(t.id)}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer border transition ${
                    selectedBot === t.id
                      ? 'bg-[#F5A623]/15 border-[#F5A623] text-white'
                      : 'bg-[#0F1218] border-white/[0.08] text-slate-400 hover:text-white'
                  }`}
                >
                  <div>{t.label}</div>
                  <div className="text-[10px] font-mono-clock opacity-70">{t.elo}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              onClick={() => openDraftForMatch('ranked', 'tactical')}
              className="w-full h-11 px-4 cs-btn-secondary flex items-center gap-3 text-xs cursor-pointer"
            >
              <Crown className="w-4 h-4 text-[#F5A623]" /> Play Ranked
            </button>
            <button
              onClick={() => setScreen('online')}
              className="w-full h-11 px-4 cs-btn-secondary flex items-center gap-3 text-xs cursor-pointer"
            >
              <Globe className="w-4 h-4 text-[#22D3EE]" /> Online Rooms
            </button>
            <button
              onClick={() => openDraftForMatch('local')}
              className="w-full h-11 px-4 cs-btn-secondary flex items-center gap-3 text-xs cursor-pointer"
            >
              <Users className="w-4 h-4 text-slate-300" /> Pass &amp; Play (2P Local)
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
