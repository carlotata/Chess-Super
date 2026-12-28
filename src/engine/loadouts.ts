import type { PieceType } from './types';

export interface PieceArchetype {
  id: string;
  pieceType: PieceType;
  name: string;
  tag: string;
  accent: string;
  hasActive: boolean;
  hasUlt: boolean;
  activeCooldownOverride?: number;
  startsShielded?: boolean;
  passiveBonus: string;
  activeLabel: string;
  ultLabel: string;
}

export type LoadoutSelection = Record<PieceType, string>;

export const PIECE_ARCHETYPES: Record<PieceType, PieceArchetype[]> = {
  p: [
    {
      id: 'p-vanguard',
      pieceType: 'p',
      name: 'Vanguard',
      tag: 'Full Kit',
      accent: '#22D3EE',
      hasActive: true,
      hasUlt: true,
      passiveBonus: '+10% Ult when advancing past midline',
      activeLabel: 'Shield Bash (Push / Stun)',
      ultLabel: 'Instant Promotion (Rook/Knight)',
    },
    {
      id: 'p-berserker',
      pieceType: 'p',
      name: 'Berserker',
      tag: 'Bloodlust',
      accent: '#F43F5E',
      hasActive: true,
      hasUlt: true,
      passiveBonus: '+20% bonus Ult on captures',
      activeLabel: 'Breach Bash (Heavy Knock)',
      ultLabel: 'Warlord Ascension (Promote + Shield)',
    },
    {
      id: 'p-phalanx',
      pieceType: 'p',
      name: 'Phalanx',
      tag: 'Passive Only',
      accent: '#10B981',
      hasActive: false,
      hasUlt: false,
      startsShielded: true,
      passiveBonus: 'Starts shielded; regains shield on rank 4+ advance',
      activeLabel: 'None (Passive Specialist)',
      ultLabel: 'None (Passive Specialist)',
    },
  ],
  n: [
    {
      id: 'n-deathknight',
      pieceType: 'n',
      name: 'Death Knight',
      tag: 'Necro Frost',
      accent: '#A855F7',
      hasActive: true,
      hasUlt: true,
      passiveBonus: 'Soul Harvest: +15% Ult on capture or stun',
      activeLabel: 'Frost Step (L-Jump + Stun adjacent)',
      ultLabel: 'Lich Stampede (Meteor Leap + AoE Stun)',
    },
    {
      id: 'n-templar',
      pieceType: 'n',
      name: 'Templar',
      tag: 'Holy Mobility',
      accent: '#F5A623',
      hasActive: true,
      hasUlt: true,
      passiveBonus: 'Momentum: Immune to stun effects',
      activeLabel: 'Double Hop (2x L-Jump)',
      ultLabel: 'Radiant Leap (L-Jump + Self Shield)',
    },
    {
      id: 'n-stalker',
      pieceType: 'n',
      name: 'Shadow Stalker',
      tag: 'Fast Active',
      accent: '#14B8A6',
      hasActive: true,
      hasUlt: false,
      activeCooldownOverride: 2,
      passiveBonus: 'Agile: Low 2-turn Active cooldown (No Ult)',
      activeLabel: 'Shadow Hop (2-turn CD Double Hop)',
      ultLabel: 'None (Active Specialist)',
    },
  ],
  b: [
    {
      id: 'b-sniper',
      pieceType: 'b',
      name: 'Solar Sniper',
      tag: 'Artillery',
      accent: '#F5A623',
      hasActive: true,
      hasUlt: true,
      passiveBonus: 'Prism: +15% Ult on diagonal capture',
      activeLabel: 'Phase Step (Pass 1 blocker)',
      ultLabel: 'Solar Beam (Diagonal Snipe)',
    },
    {
      id: 'b-oracle',
      pieceType: 'b',
      name: 'Void Oracle',
      tag: 'Control',
      accent: '#818CF8',
      hasActive: true,
      hasUlt: true,
      passiveBonus: 'Void Focus: +5% bonus Ult on moves',
      activeLabel: 'Rift Glide (Phase 1 blocker)',
      ultLabel: 'Astral Lance (Snipe + Stun adjacent)',
    },
    {
      id: 'b-chrono',
      pieceType: 'b',
      name: 'Chronomancer',
      tag: 'Fast Active',
      accent: '#38BDF8',
      hasActive: true,
      hasUlt: false,
      activeCooldownOverride: 2,
      passiveBonus: 'Tempo Warp: 2-turn Phase Step CD (No Ult)',
      activeLabel: 'Blink Phase (2-turn CD Phase Step)',
      ultLabel: 'None (Active Specialist)',
    },
  ],
  r: [
    {
      id: 'r-juggernaut',
      pieceType: 'r',
      name: 'Juggernaut',
      tag: 'Tank',
      accent: '#22D3EE',
      hasActive: true,
      hasUlt: true,
      passiveBonus: 'Fortress: Immune to push & stun',
      activeLabel: 'Bulwark (Shield adjacent ally)',
      ultLabel: 'Cataclysm Charge (2x Line Capture)',
    },
    {
      id: 'r-siege',
      pieceType: 'r',
      name: 'Siege Engine',
      tag: 'Breaker',
      accent: '#F43F5E',
      hasActive: true,
      hasUlt: true,
      passiveBonus: 'Unstoppable: Immune to push & stun',
      activeLabel: 'Iron Hull (Shield adjacent ally)',
      ultLabel: 'Railgun Rush (2x Line Capture)',
    },
    {
      id: 'r-pillar',
      pieceType: 'r',
      name: 'Obsidian Pillar',
      tag: 'Passive Only',
      accent: '#F59E0B',
      hasActive: false,
      hasUlt: false,
      startsShielded: true,
      passiveBonus: 'Starts shielded + Permanent Push/Stun immunity',
      activeLabel: 'None (Passive Specialist)',
      ultLabel: 'None (Passive Specialist)',
    },
  ],
  q: [
    {
      id: 'q-sovereign',
      pieceType: 'q',
      name: 'Sovereign',
      tag: 'Aura Carry',
      accent: '#F5A623',
      hasActive: true,
      hasUlt: true,
      passiveBonus: '+10% bonus Ult for adjacent allies',
      activeLabel: 'Blink Swap (Swap with ally)',
      ultLabel: 'Nova Crown (AoE Push + Stun)',
    },
    {
      id: 'q-empress',
      pieceType: 'q',
      name: 'Void Empress',
      tag: 'Assassin',
      accent: '#A855F7',
      hasActive: true,
      hasUlt: true,
      passiveBonus: '+15% bonus Ult on captures',
      activeLabel: 'Royal Recall (Swap with ally)',
      ultLabel: 'Eclipse Nova (AoE Push + Stun)',
    },
    {
      id: 'q-duelist',
      pieceType: 'q',
      name: 'Duelist',
      tag: 'Fast Active',
      accent: '#FB7185',
      hasActive: true,
      hasUlt: false,
      activeCooldownOverride: 3,
      passiveBonus: 'Quickstep: Fast 3-turn Blink Swap CD (No Ult)',
      activeLabel: 'Flash Swap (3-turn CD Ally Swap)',
      ultLabel: 'None (Active Specialist)',
    },
  ],
  k: [
    {
      id: 'k-commander',
      pieceType: 'k',
      name: 'Commander',
      tag: 'Tactician',
      accent: '#F5A623',
      hasActive: true,
      hasUlt: true,
      passiveBonus: 'Royal Aura: -1 CD to adjacent allies',
      activeLabel: 'Tactical Step (2-Sq Dash)',
      ultLabel: 'Crownbreak (Reset all ally CDs)',
    },
    {
      id: 'k-monarch',
      pieceType: 'k',
      name: 'Iron Monarch',
      tag: 'Bastion',
      accent: '#22D3EE',
      hasActive: true,
      hasUlt: true,
      passiveBonus: 'Royal Aura: -1 CD to adjacent allies',
      activeLabel: 'Imperial Dash (2-Sq Dash)',
      ultLabel: 'Imperial Aegis (Reset all ally CDs)',
    },
    {
      id: 'k-warlord',
      pieceType: 'k',
      name: 'Warlord',
      tag: 'Passive Only',
      accent: '#F97316',
      hasActive: false,
      hasUlt: false,
      startsShielded: true,
      passiveBonus: 'Starts shielded + Royal Aura (-1 CD to allies)',
      activeLabel: 'None (Passive Specialist)',
      ultLabel: 'None (Passive Specialist)',
    },
  ],
};

export const DEFAULT_LOADOUT: LoadoutSelection = {
  p: 'p-vanguard',
  n: 'n-deathknight',
  b: 'b-sniper',
  r: 'r-juggernaut',
  q: 'q-sovereign',
  k: 'k-commander',
};

export function getHeroById(heroId: string): PieceArchetype | undefined {
  for (const list of Object.values(PIECE_ARCHETYPES)) {
    const found = list.find((h) => h.id === heroId);
    if (found) return found;
  }
  return undefined;
}
