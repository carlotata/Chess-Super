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
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-[8px] bg-[#262421] border border-white/10 p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-extrabold text-white">Chess Super Account</h3>
            <p className="text-xs text-white/60">
              Sign in for Ranked Ladder &amp; Online Matchmaking, or play offline as Guest.
            </p>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 rounded bg-black/30 text-white/60 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-white/80 mb-1">Username</label>
            <input
              type="text"
              required
              placeholder="e.g. Magnus_Ult"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[5px] bg-black/30 border border-white/10 text-sm text-white focus:outline-none focus:border-[#81B64C]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-white/80 mb-1">Email (optional)</label>
            <input
              type="email"
              placeholder="you@chesssuper.gg"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[5px] bg-black/30 border border-white/10 text-sm text-white focus:outline-none focus:border-[#81B64C]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 text-sm font-extrabold cc-btn-green flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" /> Sign In &amp; Unlock Ranked
          </button>
        </form>

        <button
          onClick={continueAsGuest}
          className="w-full py-2.5 text-sm font-bold cc-btn-secondary flex items-center justify-center gap-2 cursor-pointer"
        >
          <UserCheck className="w-4 h-4 text-[#81B64C]" /> Continue Offline as Guest
        </button>
      </div>
    </div>
  );
}
