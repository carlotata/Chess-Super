import { useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { BattleArena } from './components/BattleArena';
import { Codex } from './components/Codex';
import { PlayHub } from './components/PlayHub';
import { RookieSprite } from './renderer/RookieSprite';
import { useGameStore } from './store/gameStore';

export function App() {
  const screen = useGameStore((s) => s.screen);
  const setScreen = useGameStore((s) => s.setScreen);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const initStats = useGameStore((s) => s.initStats);

  useEffect(() => {
    void initStats();
  }, [initStats]);

  return (
    <div className="min-h-screen bg-[#12151C] text-slate-100 flex flex-col">
      <header className="sticky top-0 z-20 backdrop-blur-md bg-[#12151C]/85 border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            onClick={() => setScreen('hub')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <RookieSprite state="idle" size={32} />
            <span className="font-black tracking-tight text-lg">
              CHESS <span className="text-[#FFB703]">SUPER</span>
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="p-2 rounded-xl bg-[#1A1F2B] border border-slate-700 hover:border-[#FFB703] transition cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-[#FFB703]" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {screen === 'hub' && <PlayHub />}
        {screen === 'play' && <BattleArena />}
        {screen === 'codex' && <Codex />}
      </main>
    </div>
  );
}
