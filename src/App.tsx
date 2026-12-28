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
    <div className="min-h-screen arena-backdrop text-[#E6ECF5] flex flex-col md:flex-row">
      {/* Desktop Slim Tactical Rail */}
      <aside className="hidden md:flex md:flex-col w-52 shrink-0 bg-[#0B0D12] border-r border-white/[0.06] justify-between select-none">
        <div>
          <button
            onClick={() => setScreen('hub')}
            className="w-full flex items-center gap-3 px-5 py-5 border-b border-white/[0.06] cursor-pointer hover:bg-white/[0.02] transition"
          >
            <RookieSprite state="idle" size={32} />
            <span className="font-display font-extrabold text-lg tracking-tight text-white">
              Chess Super
            </span>
          </button>

          <nav className="py-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setScreen(item.id)}
                  className={`relative w-full flex items-center gap-3 px-5 py-3 text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'text-white bg-white/[0.05]'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.02]'
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-[#FFB703]" />
                  )}
                  <Icon className={`w-4 h-4 ${active ? 'text-[#FFB703]' : ''}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/[0.06] space-y-2.5">
          <button
            onClick={toggleMute}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.04] transition cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#FFB703]" />}
            {muted ? 'Sound off' : 'Sound on'}
          </button>

          {user.isGuest ? (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-[#181C26] border border-white/10 text-xs font-semibold text-white hover:border-[#FFB703]/60 transition cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-[#FFB703]" />
              Sign in (Guest)
            </button>
          ) : (
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#181C26] border border-white/[0.06]">
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{user.username}</div>
                <div className="text-[11px] font-mono-num text-[#FFB703]">{user.rating} ELO</div>
              </div>
              <button
                onClick={signOut}
                title="Sign out"
                className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-20 bg-[#0B0D12]/95 backdrop-blur border-b border-white/[0.06] px-4 h-14 flex items-center justify-between">
        <button onClick={() => setScreen('hub')} className="flex items-center gap-2.5 cursor-pointer">
          <RookieSprite state="idle" size={28} />
          <span className="font-display font-extrabold text-base text-white">Chess Super</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAuthModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-[#181C26] border border-white/10 text-xs font-semibold text-white"
          >
            {user.isGuest ? 'Sign in' : user.username}
          </button>
          <button
            onClick={toggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="p-2 rounded-lg bg-[#181C26] border border-white/10"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-[#FFB703]" />}
          </button>
        </div>
      </header>

      {/* Main Stage */}
      <main className="flex-1 min-w-0 pb-20 md:pb-8">
        {screen === 'hub' && <PlayHub />}
        {screen === 'draft' && <DraftScreen />}
        {screen === 'play' && <BattleArena />}
        {screen === 'online' && <OnlineLobby />}
        {screen === 'ranked' && <RankedLadder />}
        {screen === 'codex' && <Codex />}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-[#0B0D12]/95 backdrop-blur border-t border-white/[0.06] grid grid-cols-4 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = screen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setScreen(item.id)}
              className={`flex flex-col items-center gap-1 text-[11px] font-semibold ${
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
