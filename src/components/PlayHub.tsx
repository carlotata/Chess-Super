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
    <div className="max-w-[1140px] mx-auto px-3 sm:px-5 py-4 flex flex-col lg:flex-row items-start justify-center gap-4">
      {/* Left: 1:1 Chess.com Live Board Preview */}
      <div className="w-full max-w-[640px] mx-auto lg:mx-0 flex flex-col gap-[10px]">
        <div className="h-[40px] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-[40px] h-[40px] rounded-[3px] bg-[#262421] flex items-center justify-center">
              <RookieSprite state="idle" size={34} />
            </div>
            <div>
              <div className="text-[14px] font-bold text-white">Rookie Bot ({selectedBot})</div>
              <div className="text-[12px] text-white/55">Ability Chess Opponent</div>
            </div>
          </div>
          <div className="w-[120px] h-[40px] rounded-[3px] bg-[#262421] text-white/50 font-mono-clock text-[22px] font-bold flex items-center justify-end px-3">
            10:00
          </div>
        </div>

        <BoardCanvas interactive={false} />

        <div className="h-[40px] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-[40px] h-[40px] rounded-[3px] flex items-center justify-center font-extrabold text-[#262421] text-sm"
              style={{ backgroundColor: user.avatarColor }}
            >
              {user.username.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="text-[14px] font-bold text-white">
                {user.username} <span className="font-normal text-white/60">({user.rating})</span>
              </div>
              <div className="text-[12px] text-white/55">{user.division} Division</div>
            </div>
          </div>
          <div className="w-[120px] h-[40px] rounded-[3px] bg-white text-[#262421] font-mono-clock text-[22px] font-bold flex items-center justify-end px-3">
            10:00
          </div>
        </div>
      </div>

      {/* Right: 1:1 Chess.com Play Sidebar Panel */}
      <aside className="w-full lg:w-[340px] shrink-0 bg-[#262421] rounded-[5px] shadow-md p-5 flex flex-col justify-between gap-5 lg:min-h-[710px]">
        <div className="space-y-4">
          <div className="text-center space-y-1 pb-2 border-b border-white/10">
            <h1 className="text-[22px] font-extrabold text-white">Play Chess Super</h1>
            <p className="text-[13px] text-white/65">
              Classic chess with Passive, Active &amp; Ult abilities.
            </p>
          </div>

          {/* Primary 1:1 Chess.com Green Start Game CTA */}
          <button
            onClick={() => openDraftForMatch('bot', selectedBot)}
            className="w-full h-[56px] text-[20px] font-extrabold cc-btn-green cursor-pointer"
          >
            Start Game
          </button>

          {/* Bot Difficulty Selector */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-bold text-white/60 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-[#81B64C]" /> Bot Strength (Offline Ready)
            </div>
            <div className="grid grid-cols-3 gap-2">
              {BOT_TIERS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedBot(t.id)}
                  className={`py-2 rounded-[5px] text-xs font-bold cursor-pointer border transition ${
                    selectedBot === t.id
                      ? 'bg-[#81B64C]/20 border-[#81B64C] text-white'
                      : 'bg-black/20 border-white/10 text-white/70 hover:text-white'
                  }`}
                >
                  <div>{t.label}</div>
                  <div className="text-[10px] font-mono-clock text-white/55">{t.elo}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Secondary Mode Buttons (Chess.com style) */}
          <div className="space-y-2.5 pt-2">
            <button
              onClick={() => openDraftForMatch('ranked', 'tactical')}
              className="w-full h-[48px] px-4 cc-btn-secondary flex items-center gap-3 text-[14px] font-bold cursor-pointer"
            >
              <Crown className="w-5 h-5 text-[#FFB703]" />
              Play Ranked Ladder
            </button>

            <button
              onClick={() => setScreen('online')}
              className="w-full h-[48px] px-4 cc-btn-secondary flex items-center gap-3 text-[14px] font-bold cursor-pointer"
            >
              <Globe className="w-5 h-5 text-[#00E5FF]" />
              Play Online / Room Code
            </button>

            <button
              onClick={() => openDraftForMatch('local')}
              className="w-full h-[48px] px-4 cc-btn-secondary flex items-center gap-3 text-[14px] font-bold cursor-pointer"
            >
              <Users className="w-5 h-5 text-white/80" />
              Play a Friend (2P Local)
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 text-center text-xs text-white/50">
          2.5D Tactical Engine • Guest Offline &amp; Online Ranked
        </div>
      </aside>
    </div>
  );
}
