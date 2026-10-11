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
      primary: '#8b0000',
      primaryHover: '#a00000',
      accent: '#8b0000',
      accentGlow: 'rgba(139, 0, 0, 0.4)',
      bgBase: '#050505',
      bgCard: '#0a0a0a',
      bgHeader: '#0a0a0a',
      border: '#2a1a1a',
      textPrimary: '#e5e5e5',
      textSecondary: '#d1d1d1',
      textMuted: '#7a7a7a',
      selectionBg: '#8b0000',
      selectionText: '#ffffff',
      scrollThumb: '#2a1a1a',
      scrollThumbHover: '#8b0000',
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
      primary: '#00ff41',
      primaryHover: '#33ff66',
      accent: '#00d4ff',
      accentGlow: 'rgba(0, 255, 65, 0.3)',
      bgBase: '#0a0014',
      bgCard: '#110022',
      bgHeader: '#0d001a',
      border: '#1a0040',
      textPrimary: '#e0ffe0',
      textSecondary: '#b0ffb0',
      textMuted: '#4a7a4a',
      selectionBg: '#00ff41',
      selectionText: '#000000',
      scrollThumb: '#1a0040',
      scrollThumbHover: '#00ff41',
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
      primary: '#7c3aed',
      primaryHover: '#8b5cf6',
      accent: '#fbbf24',
      accentGlow: 'rgba(124, 58, 237, 0.4)',
      bgBase: '#0a0520',
      bgCard: '#120830',
      bgHeader: '#0e0628',
      border: '#2a1660',
      textPrimary: '#e8e0ff',
      textSecondary: '#c8b8ff',
      textMuted: '#6a5a9a',
      selectionBg: '#7c3aed',
      selectionText: '#ffffff',
      scrollThumb: '#2a1660',
      scrollThumbHover: '#7c3aed',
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
      primary: '#2563eb',
      primaryHover: '#3b82f6',
      accent: '#f59e0b',
      accentGlow: 'rgba(37, 99, 235, 0.3)',
      bgBase: '#0f172a',
      bgCard: '#1e293b',
      bgHeader: '#0f172a',
      border: '#334155',
      textPrimary: '#f1f5f9',
      textSecondary: '#e2e8f0',
      textMuted: '#64748b',
      selectionBg: '#2563eb',
      selectionText: '#ffffff',
      scrollThumb: '#334155',
      scrollThumbHover: '#2563eb',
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
      primary: '#222222',
      primaryHover: '#444444',
      accent: '#555555',
      accentGlow: 'rgba(0, 0, 0, 0.2)',
      bgBase: '#f5f5f0',
      bgCard: '#ffffff',
      bgHeader: '#fafaf5',
      border: '#cccccc',
      textPrimary: '#111111',
      textSecondary: '#333333',
      textMuted: '#888888',
      selectionBg: '#222222',
      selectionText: '#ffffff',
      scrollThumb: '#cccccc',
      scrollThumbHover: '#222222',
    },
  },
};

export const THEME_ORDER: ThemeId[] = ['gothic', 'gamer', 'magician', 'student', 'cartoon'];
