import { Crown, Lock, Swords, Trophy } from 'lucide-react';
import { SEASON_LEADERBOARD, useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';

export function RankedLadder() {
  const user = useAuthStore((s) => s.user);
  const setAuthModalOpen = useAuthStore((s) => s.setAuthModalOpen);
  const openDraftForMatch = useGameStore((s) => s.openDraftForMatch);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      {/* Ranked Season Banner */}
      <div className="rounded-3xl bg-[#1A1F2B] border border-[#FFB703]/40 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#FFB703]">
            <Crown className="w-3.5 h-3.5" /> Season 1 • Ranked Super Ladder
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            {user.division} Division — <span className="text-[#FFB703]">{user.rating} ELO</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Ranked Record: {user.rankedWins}W - {user.rankedLosses}L • Climb from Bronze to Super GM.
          </p>
        </div>

        {user.isGuest ? (
          <button
            onClick={() => setAuthModalOpen(true)}
            className="px-6 py-3 rounded-xl bg-[#FFB703] text-slate-950 font-black text-sm inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Lock className="w-4 h-4" /> Sign In to Queue Ranked
          </button>
        ) : (
          <button
            onClick={() => openDraftForMatch('ranked', 'tactical')}
            className="px-6 py-3 rounded-xl bg-[#FFB703] text-slate-950 font-black text-sm inline-flex items-center gap-2 hover:brightness-110 transition cursor-pointer shrink-0 shadow-lg shadow-[#FFB703]/20"
          >
            <Swords className="w-4 h-4" /> Queue Ranked Match
          </button>
        )}
      </div>

      {/* Leaderboard Table */}
      <div className="rounded-2xl bg-[#1A1F2B] border border-slate-800 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center gap-2 font-black text-sm text-white">
          <Trophy className="w-4 h-4 text-[#FFB703]" /> Global Top Tacticians
        </div>
        <div className="divide-y divide-slate-800/80">
          {SEASON_LEADERBOARD.map((entry) => (
            <div
              key={entry.username}
              className="px-5 py-3 flex items-center justify-between text-sm hover:bg-[#12151C]/50"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 text-center font-black text-[#FFB703]">#{entry.rank}</span>
                <div>
                  <div className="font-bold text-white">{entry.username}</div>
                  <div className="text-xs text-slate-400">
                    {entry.division} • Main: {entry.favPiece}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-black text-[#FFB703]">{entry.rating}</div>
                <div className="text-xs text-slate-400">{entry.winRate} WR</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
