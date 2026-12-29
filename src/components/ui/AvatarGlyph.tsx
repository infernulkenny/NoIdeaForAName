import React from 'react';
import {
  Bird,
  Mountain,
  Ghost,
  FlaskConical,
  Moon,
  Flame,
  Wand2,
  Cpu,
  BookOpen,
  User,
} from 'lucide-react';

export type AvatarKind =
  | 'raven'
  | 'gargoyle'
  | 'phantom'
  | 'alchemist'
  | 'vampire'
  | 'dragon'
  | 'wizard'
  | 'cyberpunk'
  | string;

const GLYPH_MAP: Record<string, React.ElementType> = {
  raven: Bird,
  gargoyle: Mountain,
  phantom: Ghost,
  alchemist: FlaskConical,
  vampire: Moon,
  dragon: Flame,
  wizard: Wand2,
  cyberpunk: Cpu,
  default: BookOpen,
};

export interface AvatarGlyphProps {
  kind: AvatarKind;
  /** 14 | 16 | 20 | 24 | 32 */
  size?: 14 | 16 | 20 | 24 | 32;
  className?: string;
  /** Decorative (no accessible name) vs presentational (aria-hidden true) */
  decorative?: boolean;
  ariaLabel?: string;
}

/**
 * Shared avatar glyph — visual-only mapping. Stored avatar values/logic unchanged.
 * Replaces emoji avatars across Header, ChatPage, FriendsHubModal, UserProfileModal, AuthModal.
 */
export function AvatarGlyph({
  kind,
  size = 20,
  className,
  decorative = true,
  ariaLabel,
}: AvatarGlyphProps) {
  const Comp = GLYPH_MAP[kind] || GLYPH_MAP.default;
  const sizeMap: Record<number, string> = {
    14: 'w-3.5 h-3.5',
    16: 'w-4 h-4',
    20: 'w-5 h-5',
    24: 'w-6 h-6',
    32: 'w-8 h-8',
  };
  return (
    <Comp
      className={[
        sizeMap[size] || sizeMap[20],
        'text-[var(--text-secondary)] shrink-0',
        className || '',
      ].join(' ').trim()}
      aria-hidden={decorative}
      aria-label={decorative ? undefined : ariaLabel}
    />
  );
}

/** Avatar coin slot — raised/recessed circular or square container for an avatar glyph. */
export interface AvatarCoinProps extends Omit<AvatarGlyphProps, 'size'> {
  variant?: 'raised' | 'recessed' | 'circle';
  size?: 14 | 16 | 20 | 24 | 32;
  className?: string;
}

export function AvatarCoin({ kind, variant = 'raised', size = 20, className, ...rest }: AvatarCoinProps) {
  const sizeMap: Record<number, string> = {
    14: 'w-8 h-8',
    16: 'w-9 h-9',
    20: 'w-10 h-10',
    24: 'w-12 h-12',
    32: 'w-16 h-16',
  };
  const base =
    variant === 'circle'
      ? 'rounded-full'
      : variant === 'recessed'
        ? 'surface-recessed'
        : 'surface';
  return (
    <span
      className={[
        'inline-flex items-center justify-center',
        sizeMap[size] || sizeMap[20],
        base,
        variant === 'raised' ? 'shadow-[var(--shadow-raised)]' : '',
        className || '',
      ].join(' ').trim()}
    >
      <AvatarGlyph kind={kind} size={size} {...rest} />
    </span>
  );
}
