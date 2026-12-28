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
      accent: '#00E5FF',
      passiveBonus: '+10% Ult past midline',
      activeLabel: 'Shield Bash (Push/Stun)',
      ultLabel: 'Instant Promotion',
    },
    {
      id: 'p-berserker',
      pieceType: 'p',
      name: 'Berserker',
      tag: 'Aggro',
      accent: '#FF3B5C',
      passiveBonus: '+15% Ult on captures',
      activeLabel: 'Breach Bash (Heavy Knock)',
      ultLabel: 'Warlord Ascension',
    },
  ],
  n: [
    {
      id: 'n-disruptor',
      pieceType: 'n',
      name: 'Disruptor',
      tag: 'Mobility',
      accent: '#00E5FF',
      passiveBonus: 'Stun-Immune Landing',
      activeLabel: 'Double Hop (2x L-Jump)',
      ultLabel: 'Meteor Leap (AoE Stun)',
    },
    {
      id: 'n-phantom',
      pieceType: 'n',
      name: 'Phantom Rider',
      tag: 'Assassin',
      accent: '#FFB703',
      passiveBonus: 'Backline Pressure',
      activeLabel: 'Shadow Hop (Flank)',
      ultLabel: 'Cataclysm Stomp',
    },
  ],
  b: [
    {
      id: 'b-sniper',
      pieceType: 'b',
      name: 'Solar Sniper',
      tag: 'Artillery',
      accent: '#FFB703',
      passiveBonus: '+15% Ult on Diagonal Kill',
      activeLabel: 'Phase Step (Pass 1 Unit)',
      ultLabel: 'Solar Beam (Snipe)',
    },
    {
      id: 'b-oracle',
      pieceType: 'b',
      name: 'Astral Oracle',
      tag: 'Control',
      accent: '#00E5FF',
      passiveBonus: 'Long-Range Tempo',
      activeLabel: 'Rift Glide (Phase)',
      ultLabel: 'Starlight Lance',
    },
  ],
  r: [
    {
      id: 'r-juggernaut',
      pieceType: 'r',
      name: 'Juggernaut',
      tag: 'Tank',
      accent: '#00E5FF',
      passiveBonus: 'Immune to Push & Stun',
      activeLabel: 'Bulwark (Ally Shield)',
      ultLabel: 'Cataclysm Charge (2x Kill)',
    },
    {
      id: 'r-siege',
      pieceType: 'r',
      name: 'Siege Engine',
      tag: 'Breaker',
      accent: '#FF3B5C',
      passiveBonus: 'Unstoppable Hull',
      activeLabel: 'Aegis Wall (Shield)',
      ultLabel: 'Railgun Rush',
    },
  ],
  q: [
    {
      id: 'q-sovereign',
      pieceType: 'q',
      name: 'Sovereign',
      tag: 'Carry',
      accent: '#FFB703',
      passiveBonus: '+10% Ally Ult Aura',
      activeLabel: 'Blink Swap (Ally TP)',
      ultLabel: 'Nova Crown (AoE Push)',
    },
    {
      id: 'q-empress',
      pieceType: 'q',
      name: 'Void Empress',
      tag: 'Burst',
      accent: '#FF3B5C',
      passiveBonus: 'Dominion Presence',
      activeLabel: 'Royal Recall (Swap)',
      ultLabel: 'Eclipse Shockwave',
    },
  ],
  k: [
    {
      id: 'k-commander',
      pieceType: 'k',
      name: 'Commander',
      tag: 'Support',
      accent: '#FFB703',
      passiveBonus: 'Royal Aura (-1 Ally CD)',
      activeLabel: 'Tactical Step (2-Sq Dash)',
      ultLabel: 'Crownbreak (Reset All CDs)',
    },
    {
      id: 'k-immortal',
      pieceType: 'k',
      name: 'Iron Monarch',
      tag: 'Clutch',
      accent: '#00E5FF',
      passiveBonus: 'Defensive Rally',
      activeLabel: 'Imperial Dash',
      ultLabel: 'Sovereign Surge',
    },
  ],
};

export const DEFAULT_LOADOUT: LoadoutSelection = {
  p: 'p-vanguard',
  n: 'n-disruptor',
  b: 'b-sniper',
  r: 'r-juggernaut',
  q: 'q-sovereign',
  k: 'k-commander',
};
