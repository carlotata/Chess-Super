import { useEffect } from 'react';
import { BookOpen, Crown, Globe, Home, LogIn, LogOut, Volume2, VolumeX } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { BattleArena } from './components/BattleArena';
import { Codex } from './components/Codex';
import { DraftScreen } from './components/DraftScreen';
import { OnlineLobby } from './components/OnlineLobby';
import { PlayHub } from './components/PlayHub';
import { RankedLadder } from './components/RankedLadder';
import { RookieSprite } from './renderer/RookieSprite';
import { useAuthStore } from './store/authStore';
import { useGameStore, type AppScreen } from './store/gameStore';

const NAV_ITEMS: { id: AppScreen; label: string; icon: typeof Home }[] = [
  { id: 'hub', label: 'Play', icon: Home },
  { id: 'online', label: 'Online', icon: Globe },
  { id: 'ranked', label: 'Ranked', icon: Crown },
  { id: 'codex', label: 'Codex', icon: BookOpen },
];

export function App() {
  const screen = useGameStore((s) => s.screen);
  const setScreen = useGameStore((s) => s.setScreen);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const initStats = useGameStore((s) => s.initStats);

  const user = useAuthStore((s) => s.user);
  const setAuthModalOpen = useAuthStore((s) => s.setAuthModalOpen);
  const signOut = useAuthStore((s) => s.signOut);

  useEffect(() => {
    void initStats();
  }, [initStats]);

  return (
    <div className="min-h-screen bg-[#12151C] text-slate-100 flex flex-col md:flex-row">
      {/* Desktop Chess.com-style Left Rail */}
      <aside className="hidden md:flex md:flex-col w-56 shrink-0 bg-[#0E1117] border-r border-slate-800/80 p-4 justify-between">
        <div className="space-y-6">
          <button
            onClick={() => setScreen('hub')}
            className="flex items-center gap-2.5 px-2 cursor-pointer"
          >
            <RookieSprite state="idle" size={34} />
            <span className="font-black tracking-tight text-lg">
              CHESS <span className="text-[#FFB703]">SUPER</span>
            </span>
          </button>

          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setScreen(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#FFB703] text-slate-950'
                      : 'text-slate-300 hover:bg-[#1A1F2B] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-slate-800 pt-4">
          <button
            onClick={toggleMute}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#1A1F2B] text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-[#FFB703]" />}
            {muted ? 'Audio Muted' : 'Audio On'}
          </button>

          {user.isGuest ? (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#00E5FF]/15 border border-[#00E5FF]/40 text-xs font-black text-[#00E5FF] cursor-pointer"
            >
              <LogIn className="w-4 h-4" /> Sign In (Guest)
            </button>
          ) : (
            <button
              onClick={signOut}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#1A1F2B] text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
            >
              <span className="truncate">{user.username}</span>
              <LogOut className="w-3.5 h-3.5 text-slate-400" />
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-20 backdrop-blur-md bg-[#0E1117]/90 border-b border-slate-800 px-4 h-14 flex items-center justify-between">
        <button onClick={() => setScreen('hub')} className="flex items-center gap-2 cursor-pointer">
          <RookieSprite state="idle" size={28} />
          <span className="font-black text-base">
            CHESS <span className="text-[#FFB703]">SUPER</span>
          </span>
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAuthModalOpen(true)}
            className="px-2.5 py-1 rounded-lg bg-[#1A1F2B] border border-slate-700 text-xs font-bold text-[#FFB703]"
          >
            {user.isGuest ? 'Guest' : user.username}
          </button>
          <button
            onClick={toggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="p-2 rounded-lg bg-[#1A1F2B] border border-slate-700"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-[#FFB703]" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-6">
        {screen === 'hub' && <PlayHub />}
        {screen === 'draft' && <DraftScreen />}
        {screen === 'play' && <BattleArena />}
        {screen === 'online' && <OnlineLobby />}
        {screen === 'ranked' && <RankedLadder />}
        {screen === 'codex' && <Codex />}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-[#0E1117]/95 border-t border-slate-800 grid grid-cols-4 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = screen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setScreen(item.id)}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-bold ${
                active ? 'text-[#FFB703]' : 'text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <AuthModal />
    </div>
  );
}
