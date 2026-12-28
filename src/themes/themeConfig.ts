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
    wheelLuckLabel: '🦇 1.5x Dark Alchemy Luck',
    supportsVillainMode: true,
    bonusFeatures: { ...NO_BONUS },
    cssClass: 'theme-gothic',
    colors: {
      primary: '#0F6E68',
      primaryHover: '#0F5A56',
      accent: '#0F6E68',
      accentGlow: 'rgba(15, 110, 104, 0.15)',
      bgBase: '#E9EDF0',
      bgCard: '#FFFFFF',
      bgHeader: '#F8FAFC',
      border: '#D1D5DB',
      textPrimary: '#1F2A33',
      textSecondary: '#4A5568',
      textMuted: '#718096',
      selectionBg: '#0F6E68',
      selectionText: '#FFFFFF',
      scrollThumb: '#D1D5DB',
      scrollThumbHover: '#0F6E68',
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
    wheelLuckLabel: '🎮 2.0x Gamer Jackpot Luck (MAX LUCK)',
    supportsVillainMode: false,
    bonusFeatures: {
      ...NO_BONUS,
      showSpeedRunQuiz: true,
      showLeaderboard: true,
    },
    cssClass: 'theme-gamer',
    colors: {
      primary: '#5CC8BC',
      primaryHover: '#2B6B6B',
      accent: '#5CC8BC',
      accentGlow: 'rgba(92, 200, 188, 0.15)',
      bgBase: '#1B2126',
      bgCard: '#1E293B',
      bgHeader: '#0F172A',
      border: '#374151',
      textPrimary: '#E8EDF0',
      textSecondary: '#A0A8B8',
      textMuted: '#718096',
      selectionBg: '#5CC8BC',
      selectionText: '#000000',
      scrollThumb: '#374151',
      scrollThumbHover: '#5CC8BC',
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
    wheelLuckLabel: '🧙 1.8x Arcane Divination Luck',
    supportsVillainMode: false,
    bonusFeatures: {
      ...NO_BONUS,
      showMysticalParticles: true,
      showEnchantments: true,
    },
    cssClass: 'theme-magician',
    colors: {
      primary: '#8B5CF6',
      primaryHover: '#A78BFA',
      accent: '#FBBF24',
      accentGlow: 'rgba(124, 58, 237, 0.3)',
      bgBase: '#0F172A',
      bgCard: '#1E293B',
      bgHeader: '#0E1028',
      border: '#2A1660',
      textPrimary: '#F1F5F9',
      textSecondary: '#C8B8FF',
      textMuted: '#6A5A9A',
      selectionBg: '#8B5CF6',
      selectionText: '#FFFFFF',
      scrollThumb: '#2A1660',
      scrollThumbHover: '#8B5CF6',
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
    wheelLuckLabel: '📚 1.2x Scholar Focus Luck',
    supportsVillainMode: false,
    bonusFeatures: {
      ...NO_BONUS,
      showPomodoroTimer: true,
      showFlashcards: true,
      showStudyCalendar: true,
    },
    cssClass: 'theme-student',
    colors: {
      primary: '#F59E0B',
      primaryHover: '#EAB308',
      accent: '#F59E0B',
      accentGlow: 'rgba(37, 99, 235, 0.3)',
      bgBase: '#F8FAFC',
      bgCard: '#FFFFFF',
      bgHeader: '#F1F5F9',
      border: '#E2E8F0',
      textPrimary: '#1E293B',
      textSecondary: '#64748B',
      textMuted: '#94A3B8',
      selectionBg: '#F59E0B',
      selectionText: '#1E293B',
      scrollThumb: '#334155',
      scrollThumbHover: '#F59E0B',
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
    wheelLuckLabel: '🖊️ 1.4x Comic Doodle Luck',
    supportsVillainMode: false,
    bonusFeatures: {
      ...NO_BONUS,
      showComicMode: true,
      showDoodleNotes: true,
    },
    cssClass: 'theme-cartoon',
    colors: {
      primary: '#1F2A33',
      primaryHover: '#4A5568',
      accent: '#6B7280',
      accentGlow: 'rgba(0, 0, 0, 0.1)',
      bgBase: '#FEFEF9',
      bgCard: '#FFFFFF',
      bgHeader: '#F9FAF6',
      border: '#E5E7EB',
      textPrimary: '#111111',
      textSecondary: '#333333',
      textMuted: '#888888',
      selectionBg: '#1F2A33',
      selectionText: '#FFFFFF',
      scrollThumb: '#CCCCCC',
      scrollThumbHover: '#1F2A33',
    },
  },
};

export const THEME_ORDER: ThemeId[] = ['gothic', 'gamer', 'magician', 'student', 'cartoon'];
