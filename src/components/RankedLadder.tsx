import { Crown, Lock, Swords, Trophy } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useGameStore } from '../store/gameStore';

export function RankedLadder() {
  const user = useAuthStore((s) => s.user);
  const matchHistory = useAuthStore((s) => s.matchHistory);
  const setAuthModalOpen = useAuthStore((s) => s.setAuthModalOpen);
  const openDraftForMatch = useGameStore((s) => s.openDraftForMatch);

  return (
    <div className="max-w-[980px] mx-auto px-4 py-6 space-y-5">
      <div className="bg-[#171B24] border border-white/[0.08] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
            <Crown className="w-5 h-5 text-[#F5A623]" /> {user.division} Division
            <span className="font-mono-clock text-[#F5A623]">({user.rating})</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Your Ranked Record: {user.rankedWins}W - {user.rankedLosses}L
          </p>
        </div>

        {user.isGuest ? (
          <button
            onClick={() => setAuthModalOpen(true)}
            className="h-11 px-5 text-sm cs-btn-primary inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Lock className="w-4 h-4" /> Sign In for Ranked
          </button>
        ) : (
          <button
            onClick={() => openDraftForMatch('ranked', 'tactical')}
            className="h-11 px-5 text-sm cs-btn-primary inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Swords className="w-4 h-4" /> Play Ranked Match
          </button>
        )}
      </div>

      {/* Real Recorded Match History (zero hardcoded fake players) */}
      <div className="bg-[#171B24] border border-white/[0.08] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/[0.08] flex items-center gap-2 font-bold text-sm text-white">
          <Trophy className="w-4 h-4 text-[#F5A623]" /> Your Match History
        </div>

        {matchHistory.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <div className="text-sm font-semibold text-white">No matches recorded yet</div>
            <p className="text-xs text-slate-400">
              Complete a match against a Bot or in Ranked mode and your results &amp; ELO changes will
              appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {matchHistory.map((m) => (
              <div key={m.id} className="px-5 py-3 flex items-center justify-between text-sm">
                <div>
                  <div className="font-bold text-white">{m.opponent}</div>
                  <div className="text-xs text-slate-400">
                    {m.mode} • {m.turns} turns
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className={`font-bold text-xs uppercase ${
                      m.result === 'win'
                        ? 'text-emerald-400'
                        : m.result === 'loss'
                          ? 'text-[#F43F5E]'
                          : 'text-slate-400'
                    }`}
                  >
                    {m.result}
                  </div>
                  {m.ratingDelta !== 0 && (
                    <div className="font-mono-clock text-xs text-[#F5A623]">
                      {m.ratingDelta > 0 ? `+${m.ratingDelta}` : m.ratingDelta} ELO
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
