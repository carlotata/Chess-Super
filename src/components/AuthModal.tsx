import { useState } from 'react';
import { LogIn, UserCheck, X } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export function AuthModal() {
  const open = useAuthStore((s) => s.authModalOpen);
  const setOpen = useAuthStore((s) => s.setAuthModalOpen);
  const signIn = useAuthStore((s) => s.signIn);
  const continueAsGuest = useAuthStore((s) => s.continueAsGuest);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signIn(username || 'SuperGM_Player', email);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#1A1F2B] border border-slate-700 p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black text-white">Chess Super Account</h3>
            <p className="text-xs text-slate-400">
              Sign in for Ranked Ladder &amp; Online Matchmaking, or play offline as Guest.
            </p>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 rounded-lg bg-[#12151C] text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Username</label>
            <input
              type="text"
              required
              placeholder="e.g. Magnus_Ult"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#12151C] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#FFB703]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Email (optional)</label>
            <input
              type="email"
              placeholder="you@chesssuper.gg"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#12151C] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#FFB703]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#FFB703] text-slate-950 font-black text-sm flex items-center justify-center gap-2 hover:brightness-110 transition cursor-pointer"
          >
            <LogIn className="w-4 h-4" /> Sign In &amp; Unlock Ranked
          </button>
        </form>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-slate-800 w-full" />
          <span className="px-3 text-[11px] uppercase text-slate-500 bg-[#1A1F2B]">or</span>
          <div className="border-t border-slate-800 w-full" />
        </div>

        <button
          onClick={continueAsGuest}
          className="w-full py-2.5 rounded-xl bg-[#12151C] border border-slate-700 text-slate-200 font-bold text-sm flex items-center justify-center gap-2 hover:border-[#00E5FF] transition cursor-pointer"
        >
          <UserCheck className="w-4 h-4 text-[#00E5FF]" /> Continue Offline as Guest
        </button>
      </div>
    </div>
  );
}
