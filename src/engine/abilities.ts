import type { PieceKit, PieceType } from './types';

export const ULT_MAX = 100;

export const PIECE_KITS: Record<PieceType, PieceKit> = {
  p: {
    type: 'p',
    title: 'Pawn',
    role: 'Frontline Bruiser',
    passive: {
      name: 'Vanguard',
      description: 'Gains +10% Ult energy when advancing past the midline.',
    },
    active: {
      name: 'Shield Bash',
      description: 'Push an adjacent enemy 1 square back. Stuns if blocked.',
      cooldown: 3,
    },
    ult: {
      name: 'Instant Promotion',
      description: 'Promote on the spot into a Knight or Rook.',
      ultCost: 100,
    },
  },
  n: {
    type: 'n',
    title: 'Knight',
    role: 'Disruptor',
    passive: {
      name: 'Momentum',
      description: 'Immune to stun effects when landing.',
    },
    active: {
      name: 'Double Hop',
      description: 'Make an L-jump to an empty square and take a second non-capturing L-jump.',
      cooldown: 4,
    },
    ult: {
      name: 'Meteor Leap',
      description: 'Leap to any valid L-square and stun all adjacent enemies for 1 turn.',
      ultCost: 100,
    },
  },
  b: {
    type: 'b',
    title: 'Bishop',
    role: 'Sniper',
    passive: {
      name: 'Prism',
      description: 'Gains +15% bonus Ult energy on diagonal captures.',
    },
    active: {
      name: 'Phase Step',
      description: 'Move along a diagonal, phasing through 1 blocking piece.',
      cooldown: 3,
    },
    ult: {
      name: 'Solar Beam',
      description: 'Vaporize the first enemy along an unobstructed diagonal without moving.',
      ultCost: 100,
    },
  },
  r: {
    type: 'r',
    title: 'Rook',
    role: 'Juggernaut',
    passive: {
      name: 'Fortress',
      description: 'Immune to push and stun effects.',
    },
    active: {
      name: 'Bulwark',
      description: 'Grant an adjacent ally a 1-hit shield that absorbs a capture.',
      cooldown: 4,
    },
    ult: {
      name: 'Cataclysm Charge',
      description: 'Charge in a straight line, smashing through and capturing up to 2 enemies.',
      ultCost: 100,
    },
  },
  q: {
    type: 'q',
    title: 'Queen',
    role: 'Sovereign',
    passive: {
      name: 'Sovereign',
      description: 'Grants +10% bonus Ult energy whenever an adjacent ally gains Ult.',
    },
    active: {
      name: 'Blink Swap',
      description: 'Instantly swap positions with any allied piece on the board.',
      cooldown: 5,
    },
    ult: {
      name: 'Nova Crown',
      description: 'Shockwave all adjacent enemies 1 square away and stun them for 1 turn.',
      ultCost: 100,
    },
  },
  k: {
    type: 'k',
    title: 'King',
    role: 'Commander',
    passive: {
      name: 'Royal Aura',
      description: 'Allies within 1 square reduce Active cooldowns by 1 extra turn.',
    },
    active: {
      name: 'Tactical Step',
      description: 'Dash 2 squares in any straight or diagonal direction if not in check.',
      cooldown: 4,
    },
    ult: {
      name: 'Crownbreak',
      description: 'Immediately refresh all allied pieces Active cooldowns to 0.',
      ultCost: 100,
    },
  },
};
