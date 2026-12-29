// ============================================================
// Theme Configuration — The Obsidian Athenaeum
// Each theme transforms visuals & ADDS unique bonus features.
// NO features are removed — every theme has everything + extras.
// ============================================================

export type ThemeId = 'gothic' | 'gamer' | 'magician' | 'student' | 'cartoon';

/** Bonus features that are ADDED by specific themes (on top of all existing features) */
export interface ThemeBonusFeatures {
  /** Gamer: Speed Run quiz mode with timer pressure */
  showSpeedRunQuiz: boolean;
  /** Gamer: Leaderboard ranking display */
  showLeaderboard: boolean;
  /** Magician: Mystical particle effects */
  showMysticalParticles: boolean;
  /** Magician: Enchantment-styled discount tokens */
  showEnchantments: boolean;
  /** Student: Pomodoro study timer */
  showPomodoroTimer: boolean;
  /** Student: Flashcard quiz mode */
  showFlashcards: boolean;
  /** Student: Study streak calendar */
  showStudyCalendar: boolean;
  /** Cartoon: Comic strip reading mode */
  showComicMode: boolean;
  /** Cartoon: Doodle notes with sketch styling */
  showDoodleNotes: boolean;
}

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  icon: string;
  subtitle: string;
  brandTitle: string;
  brandSubtitle: string;
  logoSymbol: string;
  archivesLabel: (count: number) => string;
  /** Wheel luck multiplier for this theme */
  wheelLuckMultiplier: number;
  wheelLuckLabel: string;
  /** Bonus features unique to this theme (additive only) */
  bonusFeatures: ThemeBonusFeatures;
  /** CSS class applied to <html> */
  cssClass: string;
  /** Villain mode only available in gothic */
  supportsVillainMode: boolean;
  /** Color tokens */
  colors: {
    primary: string;
    primaryHover: string;
    accent: string;
    accentGlow: string;
    bgBase: string;
    bgCard: string;
    bgHeader: string;
    border: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    selectionBg: string;
    selectionText: string;
    scrollThumb: string;
    scrollThumbHover: string;
  };
}

const NO_BONUS: ThemeBonusFeatures = {
  showSpeedRunQuiz: false,
  showLeaderboard: false,
  showMysticalParticles: false,
  showEnchantments: false,
  showPomodoroTimer: false,
  showFlashcards: false,
  showStudyCalendar: false,
  showComicMode: false,
  showDoodleNotes: false,
};

export const THEME_CONFIGS: Record<ThemeId, ThemeConfig> = {
  // ─── GOTHIC SCHOLAR (Default) ────────────────────────────
  gothic: {
    id: 'gothic',
    name: 'Gothic Scholar',
    icon: '🦇',
    subtitle: 'Dark academia & forbidden tomes',
    brandTitle: 'The Obsidian Athenaeum',
    brandSubtitle: 'Gothic Library Portal & Analytical Codex',
    logoSymbol: 'Ω',
    archivesLabel: (n) => `Gothic Archives (${n} Tomes)`,
    wheelLuckMultiplier: 1.5,
    wheelLuckLabel: '1.5x Dark Alchemy Luck',
    supportsVillainMode: true,
    bonusFeatures: { ...NO_BONUS },
    cssClass: 'theme-gothic',
    colors: {
      primary: 'var(--accent-primary)',
      primaryHover: 'var(--accent-primary-hover)',
      accent: 'var(--accent-primary)',
      accentGlow: 'var(--accent-primary-soft)',
      bgBase: 'var(--bg-canvas)',
      bgCard: 'var(--bg-surface)',
      bgHeader: 'var(--bg-header)',
      border: 'var(--border-hairline)',
      textPrimary: 'var(--text-primary)',
      textSecondary: 'var(--text-secondary)',
      textMuted: 'var(--text-muted)',
      selectionBg: 'var(--selection-bg)',
      selectionText: 'var(--selection-text)',
      scrollThumb: 'var(--scrollbar-thumb)',
      scrollThumbHover: 'var(--scrollbar-thumb-hover)',
    },
  },

  // ─── GAMER ───────────────────────────────────────────────
  gamer: {
    id: 'gamer',
    name: 'Gamer',
    icon: '🎮',
    subtitle: 'Neon-lit power-ups & boss fights',
    brandTitle: 'The Pixel Vault',
    brandSubtitle: 'Ultimate Game Library & Achievement Hub',
    logoSymbol: '⚔',
    archivesLabel: (n) => `Game Library (${n} Titles)`,
    wheelLuckMultiplier: 2.0,
    wheelLuckLabel: '2.0x Gamer Jackpot Luck (MAX LUCK)',
    supportsVillainMode: false,
    bonusFeatures: {
      ...NO_BONUS,
      showSpeedRunQuiz: true,
      showLeaderboard: true,
    },
    cssClass: 'theme-gamer',
    colors: {
      primary: 'var(--accent-primary)',
      primaryHover: 'var(--accent-primary-hover)',
      accent: 'var(--accent-primary)',
      accentGlow: 'var(--accent-primary-soft)',
      bgBase: 'var(--bg-canvas)',
      bgCard: 'var(--bg-surface)',
      bgHeader: 'var(--bg-header)',
      border: 'var(--border-hairline)',
      textPrimary: 'var(--text-primary)',
      textSecondary: 'var(--text-secondary)',
      textMuted: 'var(--text-muted)',
      selectionBg: 'var(--selection-bg)',
      selectionText: 'var(--selection-text)',
      scrollThumb: 'var(--scrollbar-thumb)',
      scrollThumbHover: 'var(--scrollbar-thumb-hover)',
    },
  },

  // ─── ARCANE MAGICIAN ─────────────────────────────────────
  magician: {
    id: 'magician',
    name: 'Arcane Magician',
    icon: '🧙',
    subtitle: 'Mystical grimoires & divination',
    brandTitle: 'The Arcane Grimoire',
    brandSubtitle: 'Mystical Compendium of Forbidden Knowledge',
    logoSymbol: '✦',
    archivesLabel: (n) => `Arcane Scrolls (${n} Grimoires)`,
    wheelLuckMultiplier: 1.8,
    wheelLuckLabel: '1.8x Arcane Divination Luck',
    supportsVillainMode: false,
    bonusFeatures: {
      ...NO_BONUS,
      showMysticalParticles: true,
      showEnchantments: true,
    },
    cssClass: 'theme-magician',
    colors: {
      primary: 'var(--accent-primary)',
      primaryHover: 'var(--accent-primary-hover)',
      accent: 'var(--accent-primary)',
      accentGlow: 'var(--accent-primary-soft)',
      bgBase: 'var(--bg-canvas)',
      bgCard: 'var(--bg-surface)',
      bgHeader: 'var(--bg-header)',
      border: 'var(--border-hairline)',
      textPrimary: 'var(--text-primary)',
      textSecondary: 'var(--text-secondary)',
      textMuted: 'var(--text-muted)',
      selectionBg: 'var(--selection-bg)',
      selectionText: 'var(--selection-text)',
      scrollThumb: 'var(--scrollbar-thumb)',
      scrollThumbHover: 'var(--scrollbar-thumb-hover)',
    },
  },

  // ─── STUDENT ─────────────────────────────────────────────
  student: {
    id: 'student',
    name: 'Student',
    icon: '📚',
    subtitle: 'Clean study tools & progress tracking',
    brandTitle: 'StudyShelf',
    brandSubtitle: 'Smart Study Companion & Knowledge Tracker',
    logoSymbol: '📖',
    archivesLabel: (n) => `Study Materials (${n} Books)`,
    wheelLuckMultiplier: 1.2,
    wheelLuckLabel: '1.2x Scholar Focus Luck',
    supportsVillainMode: false,
    bonusFeatures: {
      ...NO_BONUS,
      showPomodoroTimer: true,
      showFlashcards: true,
      showStudyCalendar: true,
    },
    cssClass: 'theme-student',
    colors: {
      primary: 'var(--accent-primary)',
      primaryHover: 'var(--accent-primary-hover)',
      accent: 'var(--accent-primary)',
      accentGlow: 'var(--accent-primary-soft)',
      bgBase: 'var(--bg-canvas)',
      bgCard: 'var(--bg-surface)',
      bgHeader: 'var(--bg-header)',
      border: 'var(--border-hairline)',
      textPrimary: 'var(--text-primary)',
      textSecondary: 'var(--text-secondary)',
      textMuted: 'var(--text-muted)',
      selectionBg: 'var(--selection-bg)',
      selectionText: 'var(--selection-text)',
      scrollThumb: 'var(--scrollbar-thumb)',
      scrollThumbHover: 'var(--scrollbar-thumb-hover)',
    },
  },

  // ─── CARTOON (B&W) ──────────────────────────────────────
  cartoon: {
    id: 'cartoon',
    name: 'Cartoon',
    icon: '🖊️',
    subtitle: 'Hand-drawn B&W comic book vibes',
    brandTitle: 'The Sketch Library',
    brandSubtitle: 'Hand-Drawn Comics & Doodle Knowledge',
    logoSymbol: '✏',
    archivesLabel: (n) => `Sketchbook (${n} Strips)`,
    wheelLuckMultiplier: 1.4,
    wheelLuckLabel: '1.4x Comic Doodle Luck',
    supportsVillainMode: false,
    bonusFeatures: {
      ...NO_BONUS,
      showComicMode: true,
      showDoodleNotes: true,
    },
    cssClass: 'theme-cartoon',
    colors: {
      primary: 'var(--accent-primary)',
      primaryHover: 'var(--accent-primary-hover)',
      accent: 'var(--accent-primary)',
      accentGlow: 'var(--accent-primary-soft)',
      bgBase: 'var(--bg-canvas)',
      bgCard: 'var(--bg-surface)',
      bgHeader: 'var(--bg-header)',
      border: 'var(--border-hairline)',
      textPrimary: 'var(--text-primary)',
      textSecondary: 'var(--text-secondary)',
      textMuted: 'var(--text-muted)',
      selectionBg: 'var(--selection-bg)',
      selectionText: 'var(--selection-text)',
      scrollThumb: 'var(--scrollbar-thumb)',
      scrollThumbHover: 'var(--scrollbar-thumb-hover)',
    },
  },
};

export const THEME_ORDER: ThemeId[] = ['gothic', 'gamer', 'magician', 'student', 'cartoon'];
