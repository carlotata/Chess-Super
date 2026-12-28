import { useEffect } from 'react';
import { BookOpen, Crown, Globe, Play, Volume2, VolumeX } from 'lucide-react';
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

const NAV_ITEMS: { id: AppScreen; label: string; icon: typeof Play }[] = [
  { id: 'hub', label: 'Play', icon: Play },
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
    <div className="min-h-screen bg-[#302E2B] text-white/90 flex flex-col md:flex-row">
      {/* 1:1 Chess.com Left Sidebar: 170px desktop, 56px tablet */}
      <aside className="hidden md:flex md:flex-col md:w-[56px] lg:w-[170px] shrink-0 bg-[#262421] select-none justify-between">
        <div>
          {/* Logo */}
          <button
            onClick={() => setScreen('hub')}
            className="w-full flex items-center justify-center lg:justify-start gap-2.5 px-3 lg:px-4 py-3.5 cursor-pointer hover:bg-white/[0.04] transition"
          >
            <RookieSprite state="idle" size={28} />
            <span className="hidden lg:inline font-extrabold text-[17px] tracking-tight text-white">
              Chess Super
            </span>
          </button>

          {/* Nav Links */}
          <nav className="px-2 space-y-0.5 mt-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setScreen(item.id)}
                  className={`w-full flex items-center justify-center lg:justify-start gap-3 px-2.5 py-2.5 rounded-[5px] text-[14px] font-bold transition cursor-pointer ${
                    active
                      ? 'bg-white/[0.08] text-white'
                      : 'text-white/80 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-[#81B64C]' : 'text-white/70'}`} />
                  <span className="hidden lg:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Auth & Audio Controls (Chess.com Sign Up / Log In placement) */}
        <div className="p-2.5 space-y-2">
          {user.isGuest ? (
            <div className="hidden lg:flex flex-col gap-2">
              <button
                onClick={() => setAuthModalOpen(true)}
                className="w-full py-2.5 text-[14px] font-extrabold cc-btn-green cursor-pointer"
              >
                Sign Up
              </button>
              <button
                onClick={() => setAuthModalOpen(true)}
                className="w-full py-2 text-[13px] font-bold cc-btn-secondary cursor-pointer"
              >
                Log In
              </button>
            </div>
          ) : (
            <div className="hidden lg:flex items-center justify-between px-2.5 py-2 rounded-[5px] bg-white/[0.05]">
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{user.username}</div>
                <div className="text-[11px] font-mono-clock text-[#81B64C]">{user.rating}</div>
              </div>
              <button
                onClick={signOut}
                className="text-[11px] text-white/60 hover:text-white cursor-pointer"
              >
                Out
              </button>
            </div>
          )}

          <button
            onClick={toggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="w-full flex items-center justify-center lg:justify-start gap-2.5 px-2.5 py-2 rounded-[5px] text-xs font-semibold text-white/65 hover:text-white hover:bg-white/[0.05] cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#81B64C]" />}
            <span className="hidden lg:inline">{muted ? 'Muted' : 'Sound On'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile 44px Top Header */}
      <header className="md:hidden sticky top-0 z-20 bg-[#262421] px-3 h-11 flex items-center justify-between border-b border-white/10">
        <button onClick={() => setScreen('hub')} className="flex items-center gap-2 cursor-pointer">
          <RookieSprite state="idle" size={24} />
          <span className="font-extrabold text-sm text-white">Chess Super</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAuthModalOpen(true)}
            className="px-2.5 py-1 rounded text-xs font-bold bg-[#81B64C] text-white"
          >
            {user.isGuest ? 'Log In' : user.username}
          </button>
          <button
            onClick={toggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="p-1.5 text-white/75"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#81B64C]" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 pb-16 md:pb-4">
        {screen === 'hub' && <PlayHub />}
        {screen === 'draft' && <DraftScreen />}
        {screen === 'play' && <BattleArena />}
        {screen === 'online' && <OnlineLobby />}
        {screen === 'ranked' && <RankedLadder />}
        {screen === 'codex' && <Codex />}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-[#262421] border-t border-white/10 grid grid-cols-4 py-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = screen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setScreen(item.id)}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-bold ${
                active ? 'text-[#81B64C]' : 'text-white/60'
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
