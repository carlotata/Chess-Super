import { useState } from 'react';
import { Globe, KeyRound, Radio, Swords } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

const LIVE_CHALLENGERS = [
  { name: 'BlitzNova_99', rating: 1340, badge: 'SILVER', timeControl: '5+0 Super' },
  { name: 'PawnStorm_X', rating: 1520, badge: 'GOLD', timeControl: '3+2 Super' },
  { name: 'SolarKnight', rating: 1710, badge: 'PLATINUM', timeControl: '10+0 Super' },
];

export function OnlineLobby() {
  const openDraftForMatch = useGameStore((s) => s.openDraftForMatch);
  const [roomCode, setRoomCode] = useState('');
  const [searching, setSearching] = useState(false);

  const handleQuickMatch = () => {
    setSearching(true);
    setTimeout(() => {
      setSearching(false);
      openDraftForMatch('online', 'tactical', {
        name: 'BlitzNova_99',
        rating: 1340,
        badge: 'ONLINE',
        isBot: true,
      });
    }, 800);
  };

  return (
    <div className="max-w-[980px] mx-auto px-4 py-6 space-y-5">
      <div className="bg-[#262421] rounded-[5px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow">
        <div>
          <h2 className="text-[22px] font-extrabold text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#81B64C]" /> Online Lobby
          </h2>
          <p className="text-[13px] text-white/65 mt-0.5">
            Queue for a live match or join a friend with a private room code.
          </p>
        </div>
        <button
          onClick={handleQuickMatch}
          disabled={searching}
          className="px-6 py-3 text-sm font-extrabold cc-btn-green inline-flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Radio className={`w-4 h-4 ${searching ? 'animate-ping' : ''}`} />
          {searching ? 'Finding Opponent...' : 'Quick Match'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#262421] rounded-[5px] p-5 space-y-3">
          <h3 className="text-sm font-bold text-white/80">Open Challenges</h3>
          <div className="space-y-2">
            {LIVE_CHALLENGERS.map((c) => (
              <div
                key={c.name}
                className="flex items-center justify-between p-3 rounded-[4px] bg-black/25"
              >
                <div>
                  <div className="font-bold text-sm text-white flex items-center gap-2">
                    {c.name}
                    <span className="text-xs font-mono-clock text-[#81B64C]">({c.rating})</span>
                  </div>
                  <div className="text-xs text-white/55">{c.timeControl}</div>
                </div>
                <button
                  onClick={() =>
                    openDraftForMatch('online', 'tactical', {
                      name: c.name,
                      rating: c.rating,
                      badge: c.badge,
                      isBot: true,
                    })
                  }
                  className="px-3.5 py-1.5 text-xs font-bold cc-btn-secondary inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Swords className="w-3.5 h-3.5 text-[#81B64C]" /> Accept
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#262421] rounded-[5px] p-5 space-y-4">
          <h3 className="text-sm font-bold text-white/80 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#FFB703]" /> Private Room Code
          </h3>
          <p className="text-xs text-white/60">
            Enter a room code to join a friend&apos;s pre-match draft lobby.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. SUPER7"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="flex-1 px-3.5 py-2.5 rounded-[5px] bg-black/30 border border-white/10 text-sm font-mono-clock uppercase text-white focus:outline-none focus:border-[#81B64C]"
            />
            <button
              onClick={() =>
                openDraftForMatch('online', 'tactical', {
                  name: roomCode ? `Room ${roomCode}` : 'Friend Lobby',
                  rating: 1250,
                  badge: 'PRIVATE',
                  isBot: true,
                })
              }
              className="px-5 py-2.5 text-xs font-extrabold cc-btn-green cursor-pointer"
            >
              Join
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
