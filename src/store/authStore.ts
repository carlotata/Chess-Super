import { create } from 'zustand';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  isGuest: boolean;
  rating: number;
  rankedWins: number;
  rankedLosses: number;
  division: string;
  avatarColor: string;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  rating: number;
  division: string;
  winRate: string;
  favPiece: string;
}

export function getDivisionForRating(rating: number): string {
  if (rating >= 2200) return 'Super GM';
  if (rating >= 1900) return 'Diamond';
  if (rating >= 1650) return 'Platinum';
  if (rating >= 1400) return 'Gold';
  if (rating >= 1200) return 'Silver';
  return 'Bronze';
}

const STORAGE_KEY = 'chess-super-auth-v1';

function loadSavedUser(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as UserProfile;
  } catch {
    // ignore
  }
  return {
    id: 'guest-local',
    username: 'Guest_Player',
    email: '',
    isGuest: true,
    rating: 1200,
    rankedWins: 0,
    rankedLosses: 0,
    division: 'Silver',
    avatarColor: '#00E5FF',
  };
}

export const SEASON_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, username: 'Magnus_Ult', rating: 2480, division: 'Super GM', winRate: '78%', favPiece: 'Queen' },
  { rank: 2, username: 'Hikaru_Blink', rating: 2415, division: 'Super GM', winRate: '74%', favPiece: 'Knight' },
  { rank: 3, username: 'RookBreaker99', rating: 2290, division: 'Super GM', winRate: '71%', favPiece: 'Rook' },
  { rank: 4, username: 'SolarBishop', rating: 2110, division: 'Diamond', winRate: '66%', favPiece: 'Bishop' },
  { rank: 5, username: 'VanguardPawn', rating: 1945, division: 'Diamond', winRate: '63%', favPiece: 'Pawn' },
  { rank: 6, username: 'CrownSlayer', rating: 1780, division: 'Platinum', winRate: '59%', favPiece: 'King' },
];

interface AuthStore {
  user: UserProfile;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  signIn: (username: string, email: string) => void;
  continueAsGuest: () => void;
  signOut: () => void;
  recordRankedResult: (won: boolean) => number;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: loadSavedUser(),
  authModalOpen: false,

  setAuthModalOpen: (open) => set({ authModalOpen: open }),

  signIn: (username, email) => {
    const cleanName = username.trim() || 'Tactician';
    const next: UserProfile = {
      id: `user-${Date.now()}`,
      username: cleanName,
      email: email.trim(),
      isGuest: false,
      rating: 1250,
      rankedWins: 0,
      rankedLosses: 0,
      division: getDivisionForRating(1250),
      avatarColor: '#FFB703',
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    set({ user: next, authModalOpen: false });
  },

  continueAsGuest: () => {
    const guest: UserProfile = {
      id: 'guest-local',
      username: 'Guest_Player',
      email: '',
      isGuest: true,
      rating: 1200,
      rankedWins: 0,
      rankedLosses: 0,
      division: 'Silver',
      avatarColor: '#00E5FF',
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(guest));
    } catch {
      // ignore
    }
    set({ user: guest, authModalOpen: false });
  },

  signOut: () => {
    get().continueAsGuest();
  },

  recordRankedResult: (won) => {
    const { user } = get();
    const delta = won ? 24 : -18;
    const nextRating = Math.max(800, user.rating + delta);
    const next: UserProfile = {
      ...user,
      rating: nextRating,
      rankedWins: user.rankedWins + (won ? 1 : 0),
      rankedLosses: user.rankedLosses + (won ? 0 : 1),
      division: getDivisionForRating(nextRating),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    set({ user: next });
    return delta;
  },
}));
