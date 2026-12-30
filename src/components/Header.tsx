import React from 'react';
import { UserAccount } from '../types';
import { useTheme, ColorMode } from '../themes/ThemeContext';
import { AvatarGlyph } from './ui/AvatarGlyph';
import {
  BookOpen, Skull, Shield, Search, Key, Sun, Moon, UserCheck, LogOut, Coins,
  Menu, ChevronDown, Users, Trophy, Timer, Dice1, Code, Compass, Target,
  FileText, Award, Pencil, Sword, Gift, Eye, Gamepad, Sparkles,
} from 'lucide-react';

const BRAND_ICONS: Record<string, React.ElementType> = {
  gothic: BookOpen,
  gamer: Gamepad,
  magician: Sparkles,
  student: BookOpen,
  cartoon: Pencil,
};

interface HeaderProps {
  user: UserAccount | null;
  mode: ColorMode;
  toggleMode: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  categories: string[];
  activeTab: 'library' | 'vault' | 'ciphers';
  setActiveTab: (tab: 'library' | 'vault' | 'ciphers') => void;
  issuedCount: number;
  isMobileFrame: boolean;
  setIsMobileFrame: (val: boolean) => void;
  onOpenQuiz: () => void;
  onOpenCrazyQuizzes: () => void;
  onOpenGoals: () => void;
  onOpenNotes: () => void;
  onOpenAchievements: () => void;
  onOpenWheel?: () => void;
  onOpenTarot?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenSpeedRun?: () => void;
  onOpenProfile?: () => void;
  onOpenFriends?: () => void;
  showFavoritesOnly?: boolean;
  setShowFavoritesOnly?: (val: boolean) => void;
  isVillainMode?: boolean;
  setIsVillainMode?: (val: boolean) => void;
  onOpenNumberGuess?: () => void;
  onOpenCodingTutor?: () => void;
  onOpenBookTrade?: () => void;
  onOpenAlternateEnding?: () => void;
  onOpenOverseer?: () => void;
  onOpenGossip?: () => void;
  onOpenBossBattle?: () => void;
}

const SECONDARY_TOOLS = [
  { id: 'wheel', label: 'Wheel of Fate', icon: Gift, onOpen: 'onOpenWheel' },
  { id: 'tarot', label: 'Tarot', icon: Eye, onOpen: 'onOpenTarot' },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy, onOpen: 'onOpenLeaderboard' },
  { id: 'speedrun', label: 'Speed Run', icon: Timer, onOpen: 'onOpenSpeedRun' },
  { id: 'number', label: 'Number Game', icon: Dice1, onOpen: 'onOpenNumberGuess' },
  { id: 'coding', label: "AI Coder's Desk", icon: Code, onOpen: 'onOpenCodingTutor' },
  { id: 'quiz', label: 'Quiz', icon: Compass, onOpen: 'onOpenQuiz' },
  { id: 'goals', label: 'Reading Goals', icon: Target, onOpen: 'onOpenGoals' },
  { id: 'notes', label: 'Notes', icon: FileText, onOpen: 'onOpenNotes' },
  { id: 'achievements', label: 'Badges', icon: Award, onOpen: 'onOpenAchievements' },
  { id: 'booktrade', label: 'Book Trade', icon: BookOpen, onOpen: 'onOpenBookTrade' },
  { id: 'alternateending', label: 'Alternate Ending', icon: Pencil, onOpen: 'onOpenAlternateEnding' },
  { id: 'overseer', label: 'Overseer', icon: Shield, onOpen: 'onOpenOverseer' },
  { id: 'gossip', label: 'Tea & Gossip', icon: Users, onOpen: 'onOpenGossip' },
  { id: 'bossbattle', label: 'Boss Battle', icon: Sword, onOpen: 'onOpenBossBattle' },
] as const;

export const Header: React.FC<HeaderProps> = ({
  user,
  mode,
  toggleMode,
  onOpenAuth,
  onLogout,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  categories,
  activeTab,
  setActiveTab,
  issuedCount,
  isMobileFrame,
  setIsMobileFrame,
  onOpenQuiz,
  onOpenCrazyQuizzes,
  onOpenGoals,
  onOpenNotes,
  onOpenAchievements,
  onOpenWheel,
  onOpenTarot,
  onOpenLeaderboard,
  onOpenSpeedRun,
  onOpenProfile,
  onOpenFriends,
  showFavoritesOnly = false,
  setShowFavoritesOnly,
  isVillainMode = false,
  setIsVillainMode,
  onOpenNumberGuess,
  onOpenCodingTutor,
  onOpenBookTrade,
  onOpenAlternateEnding,
  onOpenOverseer,
  onOpenGossip,
  onOpenBossBattle,
}) => {
  const { theme } = useTheme();
  const discountPercent = user ? Math.round((1 - user.discountRate) * 100) : 0;
  const [toolsOpen, setToolsOpen] = React.useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    document.title = `${theme.brandTitle} — ${theme.brandSubtitle}`;
  }, [theme]);

  const toolHandlers: Record<string, (() => void) | undefined> = {
    onOpenWheel: onOpenWheel,
    onOpenTarot: onOpenTarot,
    onOpenLeaderboard: onOpenLeaderboard,
    onOpenSpeedRun: onOpenSpeedRun,
    onOpenNumberGuess: onOpenNumberGuess,
    onOpenCodingTutor: onOpenCodingTutor,
    onOpenQuiz: onOpenQuiz,
    onOpenGoals: onOpenGoals,
    onOpenNotes: onOpenNotes,
    onOpenAchievements: onOpenAchievements,
    onOpenBookTrade: onOpenBookTrade,
    onOpenAlternateEnding: onOpenAlternateEnding,
    onOpenOverseer: onOpenOverseer,
    onOpenGossip: onOpenGossip,
    onOpenBossBattle: onOpenBossBattle,
  };

  const isVillain = theme.supportsVillainMode && (setIsVillainMode || isVillainMode);

  return (
    <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-header)] sticky top-0 z-[50] backdrop-blur-md supports-[backdrop-filter]:bg-[var(--bg-header)]/90">
      {/* Slim masthead: serif wordmark | nav | recessed search | theme toggle */}
      <div className="w-full max-w-[1440px] mx-auto px-[var(--space-xs)] sm:px-[var(--space-sm)] py-[var(--space-xs)] sm:py-[var(--space-sm)] min-w-0">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-[var(--space-xs)] lg:gap-[var(--space-sm)] min-w-0">

          {/* Brand — serif wordmark */}
          <div className="flex items-center gap-[var(--space-xs)] cursor-pointer min-w-0 shrink-0" onClick={() => setActiveTab('library')} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') setActiveTab('library'); }} aria-label="Go home to The Obsidian Athenaeum">
            <div className="flex items-center justify-center shrink-0 rounded-[var(--radius-sm)] shadow-[var(--shadow-raised)]" style={{ background: 'var(--bg-surface)' }}>
              <span className="font-display text-[var(--text-title-sm-size)] font-semibold text-[var(--accent-primary)] leading-none">Ω</span>
            </div>
            <div className="hidden sm:flex flex-col items-start min-w-0">
              <h1 className="font-display text-[var(--text-title-size)] tracking-tight font-semibold text-[var(--text-primary)] leading-none truncate max-w-full">
                {theme.brandTitle}
              </h1>
              <p className="font-ui text-[var(--text-meta-size)] italic text-[var(--text-secondary)] mt-[0.1rem] leading-none truncate max-w-full">
                {theme.brandSubtitle}
              </p>
            </div>
          </div>

          {/* Main Nav Tabs */}
          <nav className="hidden lg:flex items-center gap-[var(--space-3xs)] shrink-0">
            {[
              { id: 'library', label: 'Library Archives', icon: BookOpen },
              { id: 'vault', label: 'My Issued Vault', icon: Shield, badge: issuedCount },
              { id: 'ciphers', label: 'Gothic Ciphers', icon: Key },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-[var(--space-3xs)] px-[var(--space-xs)] py-[0.15rem] rounded-[var(--radius-sm)] whitespace-nowrap font-ui text-[var(--text-meta-size)] font-medium transition-colors border ${
                  activeTab === tab.id
                    ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--on-accent)] shadow-[var(--shadow-raised)]'
                    : 'border-transparent bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--control-border)] hover:bg-[var(--bg-elevated)]'
                }`}
                aria-current={activeTab === tab.id ? 'page' : undefined}
              >
                <tab.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span className="ml-[var(--space-3xs)] px-[var(--space-3xs)] py-[0.05rem] rounded-[var(--radius-pill)] bg-[var(--accent-secondary)] text-[var(--on-accent)] text-[var(--text-meta-size)] font-medium">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Right: recessed search | user cluster | theme toggle */}
          <div className="flex items-center justify-center flex-wrap lg:flex-nowrap gap-[var(--space-xs)] min-w-0 max-w-full">
            {/* Recessed search */}
            <div className="relative flex-1 w-full min-w-0 lg:w-64">
              <Search className="absolute left-[var(--space-xs)] top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles, authors, themes…"
                aria-label="Search titles, authors, themes"
                className="input pl-10 w-full min-w-0"
              />
            </div>

            {user ? (
              <div className="flex items-center flex-wrap justify-center gap-[var(--space-xs)] surface shadow-[var(--shadow-raised)] px-[var(--space-xs)] py-[0.15rem] rounded-[var(--radius-md)] max-w-full">
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="flex items-center gap-[var(--space-xs)] group/prof hover:opacity-90 transition text-left"
                  title="View & edit Profile"
                  aria-label="View profile"
                >
                  <span className="surface-recessed rounded-[var(--radius-pill)] flex items-center justify-center p-0">
                    <AvatarGlyph kind={user.avatar} size={20} decorative className="text-[var(--text-secondary)]" />
                  </span>
                  <div className="hidden sm:flex flex-col">
                    <span className="font-ui text-[var(--text-meta-size)] font-medium text-[var(--text-primary)] group-hover/prof:text-[var(--accent-primary)] truncate">{user.username}</span>
                    {user.title && (
                      <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] block truncate max-w-[140px]">{user.title}</span>
                    )}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={onOpenWheel}
                  className="flex items-center gap-[var(--space-3xs)] px-[var(--space-xs)] py-[0.15rem] rounded-[var(--radius-pill)] text-[var(--text-meta-size)] font-mono font-medium transition-colors border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                  title="Obsidian Coins Balance"
                  aria-label="Obsidian Coins Balance"
                >
                  <Coins className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline whitespace-nowrap numeric">{user.coins ?? 200}</span>
                </button>
                {discountPercent > 0 && (
                  <span className="px-[var(--space-xs)] py-[0.125rem] rounded-[var(--radius-pill)] bg-[var(--accent-secondary-soft)] border border-[var(--accent-secondary-strong)] text-[var(--accent-secondary-strong)] text-[var(--text-meta-size)] font-mono font-medium whitespace-nowrap">
                    {discountPercent}% off
                  </span>
                )}
                <span className="px-[var(--space-xs)] py-[0.125rem] rounded-[var(--radius-pill)] bg-[var(--bg-recessed)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-mono font-medium whitespace-nowrap">
                  Lv {user.level ?? 1}
                </span>
                <span className="flex items-center gap-[var(--space-3xs)] px-[var(--space-xs)] py-[0.125rem] rounded-[var(--radius-pill)] bg-[var(--bg-recessed)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-mono font-medium whitespace-nowrap">
                  <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)]" /> {user.readingStreak ?? 0}
                </span>
                <button
                  type="button"
                  onClick={onLogout}
                  className="p-[var(--space-3xs)] text-[var(--text-secondary)] hover:text-[var(--status-error)] rounded-[var(--radius-sm)] hover:bg-[var(--bg-recessed)] transition-colors"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="flex items-center gap-[var(--space-xs)] px-4 py-[var(--space-2xs)] rounded-[var(--radius-sm)] bg-[var(--accent-primary)] text-[var(--on-accent)] font-ui text-[var(--text-body-size)] font-medium whitespace-nowrap shadow-[var(--shadow-raised)] transition-colors"
                aria-label="Enter Vault"
              >
                <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline whitespace-nowrap">Enter Vault</span>
              </button>
            )}

            {/* Color mode toggle */}
            <button
              type="button"
              onClick={toggleMode}
              className="p-[var(--space-3xs)] surface shadow-[var(--shadow-raised)] rounded-[var(--radius-sm)]"
              title={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
              aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
            >
              {mode === 'light' ? (
                <Moon className="w-5 h-5 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
              ) : (
                <Sun className="w-5 h-5 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* VILLAIN MODE TICKER BANNER — "Crimson Proscription" (gothic only) */}
      {isVillainMode && (
        <div className="border border-[var(--status-error)] bg-[var(--status-error-soft)] py-[var(--space-xs)] px-[var(--space-xs)] text-center overflow-hidden" role="status" aria-live="polite">
          <div className="flex items-center justify-center gap-[var(--space-xs)] text-[var(--text-meta-size)] font-mono text-[var(--status-error)] uppercase tracking-[0.08em]">
            <Skull className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>VILLAIN MODE ACTIVE:</span>
            <span className="text-[var(--accent-secondary-strong)]">Use secret tokens <code className="bg-[var(--bg-recessed)] px-[var(--space-xs)] py-[0.05rem] border border-[var(--status-error)] rounded-[var(--radius-sm)]">DRACO_666</code> or <code className="bg-[var(--bg-recessed)] px-[var(--space-xs)] py-[0.05rem] border border-[var(--status-error)] rounded-[var(--radius-sm)]">DARKNESS_OVERLORD</code> for 100% free privileges.</span>
          </div>
        </div>
      )}

      {/* Tools dropdown (secondary features) — shown when tools exist */}
      {(onOpenCrazyQuizzes || onOpenWheel || onOpenBossBattle || onOpenTarot || onOpenLeaderboard ||
        onOpenSpeedRun || onOpenNumberGuess || onOpenCodingTutor || onOpenQuiz || onOpenGoals ||
        onOpenNotes || onOpenAchievements || onOpenFriends || onOpenBookTrade ||
        onOpenAlternateEnding || onOpenOverseer || onOpenGossip) && (
        <div className="w-full max-w-[1440px] mx-auto px-[var(--space-xs)] sm:px-[var(--space-sm)]">
          <div className="flex items-center justify-between gap-[var(--space-xs)] mb-[var(--space-3xs)]">
            <button
              type="button"
              onClick={() => setToolsOpen(!toolsOpen)}
              className="flex items-center gap-[var(--space-xs)] px-[var(--space-xs)] py-[var(--space-2xs)] rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-meta-size)] font-medium tracking-[0.08em] uppercase shadow-[var(--shadow-raised)] transition-colors group"
              aria-expanded={toolsOpen}
              aria-controls="scholars-tools"
            >
              <Menu className={`w-4 h-4 ${toolsOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Scholar's Tools</span>
              <ChevronDown className="w-3 h-3 shrink-0" aria-hidden="true" />
            </button>
            {onOpenFriends && (
              <button
                type="button"
                onClick={onOpenFriends}
                className="flex items-center gap-[var(--space-xs)] px-[var(--space-xs)] py-[var(--space-2xs)] rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] text-[var(--text-meta-size)] font-medium whitespace-nowrap transition-colors"
                aria-label="Lounge"
              >
                <Users className="w-4 h-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                <span className="hidden sm:inline whitespace-nowrap">Lounge</span>
              </button>
            )}
          </div>

          {toolsOpen && (
            <div id="scholars-tools" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-[var(--space-xs)] mb-[var(--space-xs)]" role="menu">
              {SECONDARY_TOOLS.map((tool) => {
                const handler = toolHandlers[tool.onOpen];
                if (!handler) return null;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => { handler(); setToolsOpen(false); }}
                    className="flex flex-col items-center gap-[var(--space-3xs)] px-[var(--space-xs)] py-[var(--space-2xs)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-meta-size)] font-medium shadow-[var(--shadow-raised)] hover:bg-[var(--bg-elevated)] hover:border-[var(--control-border)] transition-colors"
                    role="menuitem"
                  >
                    <tool.icon className="w-5 h-5 shrink-0 text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)] transition-colors" aria-hidden="true" />
                    <span className="whitespace-nowrap text-[var(--text-meta-size)]">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Mobile menu trigger */}
      <div className="lg:hidden w-full max-w-[1440px] mx-auto px-[var(--space-xs)] sm:px-[var(--space-sm)] py-[var(--space-2xs)] border-t border-[var(--border-hairline)]">
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="flex items-center justify-between w-full px-[var(--space-xs)] py-[var(--space-2xs)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium text-[var(--text-body-size)] shadow-[var(--shadow-raised)] transition-colors"
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-header-menu"
        >
          <span className="whitespace-nowrap">More Options</span>
          <ChevronDown className="w-4 h-4 shrink-0 transition-transform" aria-hidden="true" />
        </button>
        {isMobileMenuOpen && (
          <div id="mobile-header-menu" className="mt-[var(--space-xs)] space-y-[var(--space-3xs)] surface shadow-[var(--shadow-floating)]" role="menu">
            <div className="grid grid-cols-2 gap-[var(--space-xs)] p-[var(--space-xs)]">
              {SECONDARY_TOOLS.map((tool) => {
                const handler = toolHandlers[tool.onOpen];
                if (!handler) return null;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => { handler(); setIsMobileMenuOpen(false); }}
                    className="flex items-center justify-between px-[var(--space-xs)] py-[var(--space-2xs)] rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium text-[var(--text-body-size)] transition-colors"
                    role="menuitem"
                  >
                    <span className="whitespace-nowrap">{tool.label}</span>
                    <tool.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            {onOpenFriends && (
              <button
                type="button"
                onClick={() => { onOpenFriends(); setIsMobileMenuOpen(false); }}
                className="flex items-center gap-[var(--space-xs)] px-[var(--space-xs)] py-[var(--space-2xs)] rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--text-meta-size)] font-medium whitespace-nowrap transition-colors"
                role="menuitem"
              >
                <Users className="w-4 h-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Lounge</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
