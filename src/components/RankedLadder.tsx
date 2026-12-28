import { Crown, Lock, Swords, Trophy } from 'lucide-react';
import { SEASON_LEADERBOARD, useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';

export function RankedLadder() {
  const user = useAuthStore((s) => s.user);
  const setAuthModalOpen = useAuthStore((s) => s.setAuthModalOpen);
  const openDraftForMatch = useGameStore((s) => s.openDraftForMatch);

  return (
    <div className="max-w-[980px] mx-auto px-4 py-6 space-y-5">
      <div className="bg-[#262421] rounded-[5px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow">
        <div>
          <h2 className="text-[22px] font-extrabold text-white flex items-center gap-2">
            <Crown className="w-5 h-5 text-[#FFB703]" /> {user.division} Division —{' '}
            <span className="font-mono-clock text-[#81B64C]">{user.rating}</span>
          </h2>
          <p className="text-[13px] text-white/65 mt-0.5">
            Season 1 Ranked Record: {user.rankedWins}W - {user.rankedLosses}L
          </p>
        </div>

        {user.isGuest ? (
          <button
            onClick={() => setAuthModalOpen(true)}
            className="px-6 py-3 text-sm font-extrabold cc-btn-green inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Lock className="w-4 h-4" /> Sign In to Queue Ranked
          </button>
        ) : (
          <button
            onClick={() => openDraftForMatch('ranked', 'tactical')}
            className="px-6 py-3 text-sm font-extrabold cc-btn-green inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Swords className="w-4 h-4" /> Queue Ranked Match
          </button>
        )}
      </div>

      <div className="bg-[#262421] rounded-[5px] overflow-hidden shadow">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center gap-2 font-bold text-sm text-white">
          <Trophy className="w-4 h-4 text-[#FFB703]" /> Global Leaderboard
        </div>
        <div>
          {SEASON_LEADERBOARD.map((entry, idx) => (
            <div
              key={entry.username}
              className={`px-5 py-3 flex items-center justify-between text-sm ${
                idx % 2 === 1 ? 'bg-white/[0.03]' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="w-6 text-center font-mono-clock font-bold text-[#FFB703]">
                  #{entry.rank}
                </span>
                <div>
                  <div className="font-bold text-white">{entry.username}</div>
                  <div className="text-xs text-white/55">
                    {entry.division} • Main: {entry.favPiece}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono-clock font-bold text-[#81B64C]">{entry.rating}</div>
                <div className="text-xs text-white/55">{entry.winRate} WR</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
