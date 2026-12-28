import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

export interface LocalStats {
  id: 'profile';
  rating: number;
  wins: number;
  losses: number;
  draws: number;
  streak: number;
  ultsCast: number;
}

interface ChessSuperDB extends DBSchema {
  stats: {
    key: 'profile';
    value: LocalStats;
  };
}

const DEFAULT_STATS: LocalStats = {
  id: 'profile',
  rating: 1200,
  wins: 0,
  losses: 0,
  draws: 0,
  streak: 0,
  ultsCast: 0,
};

let dbPromise: Promise<IDBPDatabase<ChessSuperDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<ChessSuperDB>('chess-super-db', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('stats')) {
          db.createObjectStore('stats', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export async function loadLocalStats(): Promise<LocalStats> {
  try {
    const db = await getDB();
    const record = await db.get('stats', 'profile');
    return record ?? DEFAULT_STATS;
  } catch {
    return DEFAULT_STATS;
  }
}

export async function saveLocalStats(stats: LocalStats): Promise<void> {
  try {
    const db = await getDB();
    await db.put('stats', stats);
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
