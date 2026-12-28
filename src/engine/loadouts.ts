import type { PieceType } from './types';

export interface PieceArchetype {
  id: string;
  pieceType: PieceType;
  name: string;
  tag: string;
  accent: string;
  passiveBonus: string;
  activeLabel: string;
  ultLabel: string;
}

export type LoadoutSelection = Record<PieceType, string>;

export const PIECE_ARCHETYPES: Record<PieceType, [PieceArchetype, PieceArchetype]> = {
  p: [
    {
      id: 'p-vanguard',
      pieceType: 'p',
      name: 'Vanguard',
      tag: 'Frontline',
      accent: '#22D3EE',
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
      passiveBonus: '+20% bonus Ult on captures',
      activeLabel: 'Breach Bash (Heavy Knock)',
      ultLabel: 'Warlord Ascension (Promote + Shield)',
    },
  ],
  n: [
    {
      id: 'n-deathknight',
      pieceType: 'n',
      name: 'Death Knight',
      tag: 'Necro Frost',
      accent: '#A855F7',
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
      passiveBonus: 'Momentum: Immune to stun effects',
      activeLabel: 'Double Hop (2x L-Jump)',
      ultLabel: 'Radiant Leap (L-Jump + Self Shield)',
    },
  ],
  b: [
    {
      id: 'b-sniper',
      pieceType: 'b',
      name: 'Solar Sniper',
      tag: 'Artillery',
      accent: '#F5A623',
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
      passiveBonus: 'Void Focus: +5% bonus Ult on moves',
      activeLabel: 'Rift Glide (Phase 1 blocker)',
      ultLabel: 'Astral Lance (Snipe + Stun adjacent)',
    },
  ],
  r: [
    {
      id: 'r-juggernaut',
      pieceType: 'r',
      name: 'Juggernaut',
      tag: 'Tank',
      accent: '#22D3EE',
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
      passiveBonus: 'Unstoppable: Immune to push & stun',
      activeLabel: 'Iron Hull (Shield self + ally)',
      ultLabel: 'Railgun Rush (2x Line Capture)',
    },
  ],
  q: [
    {
      id: 'q-sovereign',
      pieceType: 'q',
      name: 'Sovereign',
      tag: 'Aura Carry',
      accent: '#F5A623',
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
      passiveBonus: '+15% bonus Ult on captures',
      activeLabel: 'Royal Recall (Swap with ally)',
      ultLabel: 'Eclipse Nova (AoE Push + Stun)',
    },
  ],
  k: [
    {
      id: 'k-commander',
      pieceType: 'k',
      name: 'Commander',
      tag: 'Tactician',
      accent: '#F5A623',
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
      passiveBonus: 'Royal Aura: -1 CD to adjacent allies',
      activeLabel: 'Imperial Dash (2-Sq Dash)',
      ultLabel: 'Imperial Aegis (Shield self + adjacent)',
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
  for (const pair of Object.values(PIECE_ARCHETYPES)) {
    const found = pair.find((h) => h.id === heroId);
    if (found) return found;
  }
  return undefined;
}
