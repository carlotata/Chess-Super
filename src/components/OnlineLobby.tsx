import { useState } from 'react';
import { Globe, KeyRound, Plus, Swords } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

export function OnlineLobby() {
  const openDraftForMatch = useGameStore((s) => s.openDraftForMatch);
  const [roomCode, setRoomCode] = useState('');
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  const handleCreateRoom = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setCreatedCode(code);
    setRoomCode(code);
  };

  return (
    <div className="max-w-[980px] mx-auto px-4 py-6 space-y-5">
      <div className="bg-[#171B24] border border-white/[0.08] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#22D3EE]" /> Online Rooms
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Create a private room code or join an existing room to draft and play.
          </p>
        </div>
        <button
          onClick={handleCreateRoom}
          className="h-11 px-5 text-sm cs-btn-primary inline-flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Create Room
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Join Room */}
        <div className="bg-[#171B24] border border-white/[0.08] rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#F5A623]" /> Join with Room Code
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter 6-letter code"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="flex-1 h-11 px-3.5 rounded-lg bg-[#0F1218] border border-white/10 text-sm font-mono-clock uppercase text-white focus:outline-none focus:border-[#F5A623]"
            />
            <button
              disabled={!roomCode.trim()}
              onClick={() =>
                openDraftForMatch('online', 'tactical', {
                  name: `Room ${roomCode.trim()}`,
                  rating: 1200,
                  badge: 'ROOM',
                  isBot: true,
                })
              }
              className="h-11 px-5 text-xs cs-btn-primary disabled:opacity-40 cursor-pointer"
            >
              Enter
            </button>
          </div>

          {createdCode && (
            <div className="p-3 rounded-lg bg-[#0F1218] border border-[#22D3EE]/30 text-xs text-slate-300 flex items-center justify-between">
              <span>
                Room created: <strong className="font-mono-clock text-[#22D3EE]">{createdCode}</strong>
              </span>
              <button
                onClick={() =>
                  openDraftForMatch('online', 'tactical', {
                    name: `Room ${createdCode}`,
                    rating: 1200,
                    badge: 'ROOM',
                    isBot: true,
                  })
                }
                className="text-[#F5A623] font-bold hover:underline cursor-pointer"
              >
                Launch →
              </button>
            </div>
          )}
        </div>

        {/* Live Queue Honest Empty State */}
        <div className="bg-[#171B24] border border-white/[0.08] rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-white">Public Matchmaking</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              No live multiplayer server is connected in this local build yet. You can still test the
              full online draft flow against the Tactical Bot or play 2P Pass &amp; Play locally.
            </p>
          </div>
          <button
            onClick={() => openDraftForMatch('local')}
            className="h-11 cs-btn-secondary inline-flex items-center justify-center gap-2 text-xs cursor-pointer"
          >
            <Swords className="w-4 h-4 text-[#22D3EE]" /> Start 2P Local Match
          </button>
        </div>
      </div>
    </div>
  );
}
