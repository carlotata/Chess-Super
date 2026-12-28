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
    signIn(username || 'Player', email);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl bg-[#171B24] border border-white/10 p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-display font-bold text-white">Chess Super Account</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Sign in for Ranked tracking &amp; Online Rooms, or play offline as Guest.
            </p>
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label="Close modal"
            className="p-2 rounded-lg bg-[#0F1218] text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Username</label>
            <input
              type="text"
              required
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg bg-[#0F1218] border border-white/10 text-sm text-white focus:outline-none focus:border-[#F5A623]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Email (optional)</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg bg-[#0F1218] border border-white/10 text-sm text-white focus:outline-none focus:border-[#F5A623]"
            />
          </div>
          <button
            type="submit"
            className="w-full h-11 text-sm cs-btn-primary flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" /> Sign In &amp; Unlock Ranked
          </button>
        </form>

        <button
          onClick={continueAsGuest}
          className="w-full h-11 text-sm cs-btn-secondary flex items-center justify-center gap-2 cursor-pointer"
        >
          <UserCheck className="w-4 h-4 text-[#22D3EE]" /> Continue Offline as Guest
        </button>
      </div>
    </div>
  );
}
