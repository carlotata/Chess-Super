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

export interface MatchHistoryEntry {
  id: string;
  opponent: string;
  mode: string;
  result: 'win' | 'loss' | 'draw';
  ratingDelta: number;
  turns: number;
  timestamp: number;
}

export function getDivisionForRating(rating: number): string {
  if (rating >= 2200) return 'Super GM';
  if (rating >= 1900) return 'Diamond';
  if (rating >= 1650) return 'Platinum';
  if (rating >= 1400) return 'Gold';
  if (rating >= 1200) return 'Silver';
  return 'Bronze';
}

const STORAGE_KEY = 'chess-super-auth-v2';
const HISTORY_KEY = 'chess-super-history-v2';

function loadSavedUser(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as UserProfile;
  } catch {
    // ignore
  }
  return {
    id: 'guest-local',
    username: 'Guest',
    email: '',
    isGuest: true,
    rating: 1200,
    rankedWins: 0,
    rankedLosses: 0,
    division: 'Silver',
    avatarColor: '#22D3EE',
  };
}

function loadHistory(): MatchHistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) return JSON.parse(raw) as MatchHistoryEntry[];
  } catch {
    // ignore
  }
  return [];
}

interface AuthStore {
  user: UserProfile;
  matchHistory: MatchHistoryEntry[];
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  signIn: (username: string, email: string) => void;
  continueAsGuest: () => void;
  signOut: () => void;
  recordMatch: (entry: Omit<MatchHistoryEntry, 'id' | 'timestamp' | 'ratingDelta'>, isRanked: boolean) => number;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: loadSavedUser(),
  matchHistory: loadHistory(),
  authModalOpen: false,

  setAuthModalOpen: (open) => set({ authModalOpen: open }),

  signIn: (username, email) => {
    const cleanName = username.trim() || 'Player';
    const next: UserProfile = {
      id: `user-${Date.now()}`,
      username: cleanName,
      email: email.trim(),
      isGuest: false,
      rating: 1200,
      rankedWins: 0,
      rankedLosses: 0,
      division: getDivisionForRating(1200),
      avatarColor: '#F5A623',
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
      username: 'Guest',
      email: '',
      isGuest: true,
      rating: 1200,
      rankedWins: 0,
      rankedLosses: 0,
      division: 'Silver',
      avatarColor: '#22D3EE',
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

  recordMatch: (entry, isRanked) => {
    const { user, matchHistory } = get();
    const delta = isRanked ? (entry.result === 'win' ? 24 : entry.result === 'loss' ? -18 : 0) : 0;
    const nextRating = Math.max(800, user.rating + delta);
    const nextUser: UserProfile = {
      ...user,
      rating: nextRating,
      rankedWins: user.rankedWins + (isRanked && entry.result === 'win' ? 1 : 0),
      rankedLosses: user.rankedLosses + (isRanked && entry.result === 'loss' ? 1 : 0),
      division: getDivisionForRating(nextRating),
    };
    const record: MatchHistoryEntry = {
      ...entry,
      id: `m-${Date.now()}`,
      ratingDelta: delta,
      timestamp: Date.now(),
    };
    const nextHistory = [record, ...matchHistory].slice(0, 30);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));
    } catch {
      // ignore
    }
    set({ user: nextUser, matchHistory: nextHistory });
    return delta;
  },
}));
