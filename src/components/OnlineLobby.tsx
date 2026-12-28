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
    }, 900);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="rounded-3xl bg-[#1A1F2B] border border-[#00E5FF]/30 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#00E5FF]">
            <Globe className="w-3.5 h-3.5" /> Online Super Arena
          </div>
          <h2 className="text-2xl font-black text-white">Online Quick Match &amp; Custom Rooms</h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Jump into a live ability-chess queue or challenge a friend with a private room code.
          </p>
        </div>

        <button
          onClick={handleQuickMatch}
          disabled={searching}
          className="px-6 py-3 rounded-xl bg-[#00E5FF] text-slate-950 font-black text-sm inline-flex items-center gap-2 hover:brightness-110 transition cursor-pointer shrink-0"
        >
          <Radio className={`w-4 h-4 ${searching ? 'animate-ping' : ''}`} />
          {searching ? 'Finding Opponent...' : 'Quick Match'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Open Challenges */}
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-800 p-5 space-y-3">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-300">
            Open Lobby Challenges
          </h3>
          <div className="space-y-2">
            {LIVE_CHALLENGERS.map((c) => (
              <div
                key={c.name}
                className="flex items-center justify-between p-3 rounded-xl bg-[#12151C] border border-slate-800"
              >
                <div>
                  <div className="font-bold text-sm text-white flex items-center gap-2">
                    {c.name}
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FFB703]/15 text-[#FFB703] font-black">
                      {c.rating}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">{c.timeControl}</div>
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
                  className="px-3 py-1.5 rounded-lg bg-[#FFB703]/15 text-[#FFB703] border border-[#FFB703]/40 text-xs font-bold hover:bg-[#FFB703] hover:text-slate-950 transition cursor-pointer inline-flex items-center gap-1"
                >
                  <Swords className="w-3.5 h-3.5" /> Accept
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Private Room Code */}
        <div className="rounded-2xl bg-[#1A1F2B] border border-slate-800 p-5 space-y-4">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#FFB703]" /> Private Room
          </h3>
          <p className="text-xs text-slate-400">
            Enter a 6-character room code to join a friend&apos;s draft lobby, or create a new code.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="ROOM CODE (e.g. SUPER7)"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#12151C] border border-slate-700 text-sm font-mono uppercase text-white focus:outline-none focus:border-[#00E5FF]"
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
              className="px-4 py-2.5 rounded-xl bg-[#FFB703] text-slate-950 font-black text-xs cursor-pointer"
            >
              Join
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
