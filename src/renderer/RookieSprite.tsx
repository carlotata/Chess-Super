import type { RookieAnimState } from '../store/gameStore';

interface RookieSpriteProps {
  state?: RookieAnimState;
  size?: number;
  className?: string;
}

/**
 * Crisp static studio brand emblem for Chess Super.
 */
export function RookieSprite({ size = 48, className = '' }: RookieSpriteProps) {
  return (
    <img
      src="/brand-icon.png"
      alt="Chess Super emblem"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`rounded-lg object-cover select-none ${className}`}
      draggable={false}
    />
  );
}
