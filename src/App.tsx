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
import { screenFromPath, useGameStore, type AppScreen } from './store/gameStore';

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
    const onPopState = () => {
      const next = screenFromPath(window.location.pathname);
      useGameStore.setState({ screen: next });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [initStats]);

  return (
    <div className="min-h-screen bg-[#0F1218] text-[#F0F2F5] flex flex-col md:flex-row">
      {/* Original Chess Super Left Navigation Rail */}
      <aside className="hidden md:flex md:flex-col md:w-[64px] lg:w-[192px] shrink-0 bg-[#141820] border-r border-white/[0.06] select-none justify-between">
        <div>
          <button
            onClick={() => setScreen('hub')}
            className="w-full flex items-center justify-center lg:justify-start gap-2.5 px-4 py-4 border-b border-white/[0.06] cursor-pointer hover:bg-white/[0.02] transition"
          >
            <RookieSprite state="idle" size={28} />
            <span className="hidden lg:inline font-display font-extrabold text-base tracking-tight text-white">
              Chess Super
            </span>
          </button>

          <nav className="p-2.5 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setScreen(item.id)}
                  className={`relative w-full min-h-[44px] flex items-center justify-center lg:justify-start gap-3 px-3 rounded-lg text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#1F2533] text-white'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-[#F5A623]" />
                  )}
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#F5A623]' : ''}`} />
                  <span className="hidden lg:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-white/[0.06] space-y-2">
          {user.isGuest ? (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="hidden lg:block w-full h-10 text-xs cs-btn-primary cursor-pointer"
            >
              Sign In
            </button>
          ) : (
            <div className="hidden lg:flex items-center justify-between px-3 py-2 rounded-lg bg-[#0F1218]">
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{user.username}</div>
                <div className="text-[11px] font-mono-clock text-[#F5A623]">{user.rating}</div>
              </div>
              <button onClick={signOut} className="text-[11px] text-slate-400 hover:text-white cursor-pointer">
                Out
              </button>
            </div>
          )}

          <button
            onClick={toggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="w-full h-10 flex items-center justify-center lg:justify-start gap-2.5 px-3 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/[0.04] cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#F5A623]" />}
            <span className="hidden lg:inline">{muted ? 'Muted' : 'Sound On'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-20 bg-[#141820] px-3 h-12 flex items-center justify-between border-b border-white/[0.08]">
        <button onClick={() => setScreen('hub')} className="flex items-center gap-2 cursor-pointer">
          <RookieSprite state="idle" size={24} />
          <span className="font-display font-extrabold text-sm text-white">Chess Super</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAuthModalOpen(true)}
            className="px-3 py-1 rounded-lg text-xs font-bold bg-[#F5A623] text-[#0F1218]"
          >
            {user.isGuest ? 'Sign In' : user.username}
          </button>
          <button
            onClick={toggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="p-1.5 text-slate-300"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#F5A623]" />}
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
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-[#141820] border-t border-white/[0.08] grid grid-cols-4 py-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = screen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setScreen(item.id)}
              className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
                active ? 'text-[#F5A623]' : 'text-slate-400'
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
