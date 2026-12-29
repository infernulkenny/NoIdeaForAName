import React from 'react';
import { UserAccount } from '../types';
import { useTheme, ColorMode } from '../themes/ThemeContext';
import { AvatarGlyph } from './ui/AvatarGlyph';
import {
  BookOpen, Skull, Shield, Search, Key, Sparkles, Smartphone, Monitor,
  UserCheck, LogOut, Award, FileText, Compass, Zap, Target, Heart, Gift,
  Swords, Eye, Trophy, Timer, User, Dice1, Bot, Cpu, Code, Menu, X,
  ChevronDown, Users, Link, Pencil, Sword, Sun, Moon, Coins, Gamepad,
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

  // Keep the document title aligned with the active theme's brand title.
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
    <header className="relative border-b border-[var(--border-hairline)] bg-[var(--bg-header)]">
      {/* ROW 1: BRAND | NAV | USER ACTIONS */}
      <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-3.5">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3 lg:gap-4">

          {/* Brand */}
          <div className="flex items-center gap-3 cursor-pointer min-w-0" onClick={() => setActiveTab('library')}>
            <div
              className="w-10 h-10 border-2 flex items-center justify-center shrink-0 rounded-[var(--radius-sm)] shadow-[var(--shadow-raised)]"
              style={{ borderColor: 'var(--accent-primary)', background: 'var(--bg-surface)' }}
            >
              <span style={{ color: 'var(--accent-primary)' }}>
                {(() => {
                  const BrandIcon = BRAND_ICONS[theme.id] || BookOpen;
                  return <BrandIcon className="w-5 h-5" aria-hidden="true" />;
                })()}
              </span>
            </div>
            <div className="hidden sm:flex flex-col items-start min-w-0">
              <h1 className="font-display text-title-sm tracking-tight font-semibold text-[var(--text-primary)] leading-none truncate max-w-full">
                {theme.brandTitle}
              </h1>
              <p className="font-ui text-meta italic text-[var(--text-secondary)] mt-0.5 leading-none truncate max-w-full">
                {theme.brandSubtitle}
              </p>
            </div>
          </div>

          {/* Main Nav Tabs */}
          <nav className="hidden md:flex items-center gap-1 shrink-0">
            {[
              { id: 'library', label: 'Library Archives', icon: BookOpen },
              { id: 'vault', label: 'My Issued Vault', icon: Shield, badge: issuedCount },
              { id: 'ciphers', label: 'Gothic Ciphers', icon: Key },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-[var(--radius-sm)] whitespace-nowrap font-ui text-meta font-medium transition-all border border-transparent ${activeTab === tab.id
                  ? 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)] shadow-[var(--shadow-raised)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] hover:border-[var(--border-hairline)]'
                }`}
              >
                <tab.icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span className="ml-2 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--accent-primary)] text-[var(--text-on-accent)] text-[var(--text-meta-size)] font-medium">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Right: Mode toggle | Villain | User / Coins / Auth */}
          <div className="flex items-center justify-center flex-wrap lg:flex-nowrap gap-2 min-w-0 max-w-full">
            {/* Color mode toggle (persistent) */}
            <button
              type="button"
              onClick={toggleMode}
              className="btn-icon p-0 surface shadow-[var(--shadow-raised)]"
              title={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
              aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
            >
              {mode === 'light' ? (
                <Moon className="w-5 h-5 text-[var(--text-secondary)]" aria-hidden="true" />
              ) : (
                <Sun className="w-5 h-5 text-[var(--text-secondary)]" aria-hidden="true" />
              )}
            </button>

            {isVillain && setIsVillainMode && (
              <button
                type="button"
                onClick={() => setIsVillainMode(!isVillainMode)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-medium transition-all border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)]"
                title="Toggle Villain Mode"
                aria-pressed={isVillainMode}
              >
                <Skull className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline whitespace-nowrap">{isVillainMode ? 'Villain On' : 'Villain'}</span>
              </button>
            )}

            {user ? (
              <div className="flex items-center flex-wrap justify-center gap-2 surface shadow-[var(--shadow-raised)] px-3 py-1.5 rounded-[var(--radius-md,14px)] max-w-full">
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="flex items-center gap-1.5 group/prof hover:opacity-90 transition text-left"
                  title="View & edit Profile"
                >
                  <span className="surface-recessed rounded-[var(--radius-pill)] flex items-center justify-center p-0.5">
                    <AvatarGlyph kind={user.avatar} size={20} decorative className="text-[var(--text-secondary)]" />
                  </span>
                  <div className="hidden sm:flex flex-col">
                    <span className="font-ui text-meta font-medium text-[var(--text-primary)] group-hover/prof:text-[var(--accent-primary)] truncate">{user.username}</span>
                    {user.title && (
                      <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] block truncate max-w-[140px]">{user.title}</span>
                    )}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={onOpenWheel}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-[var(--radius-pill)] text-[var(--text-meta-size)] font-mono font-medium transition-all border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                  title="Obsidian Coins Balance"
                >
                  <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline whitespace-nowrap numeric">{user.coins ?? 200}</span>
                </button>
                {discountPercent > 0 && (
                  <span className="px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--accent-secondary-soft)] border border-[var(--accent-secondary-strong)] text-[var(--accent-secondary-strong)] text-[var(--text-meta-size)] font-mono font-medium whitespace-nowrap">
                    {discountPercent}% off
                  </span>
                )}
                <span className="px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--bg-recessed)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-mono font-medium whitespace-nowrap">
                  Lv {user.level ?? 1}
                </span>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--bg-recessed)] border border-[var(--border-hairline)] text-[var(--text-meta-size)] font-mono font-medium whitespace-nowrap">
                  <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)]" /> {user.readingStreak ?? 0}
                </span>
                <button
                  type="button"
                  onClick={onLogout}
                  className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--status-error)] rounded hover:bg-[var(--bg-recessed)] transition"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="flex items-center gap-2 px-4 py-1.5 rounded-[var(--radius-sm)] bg-[var(--accent-primary)] text-[var(--text-on-accent)] font-ui text-meta font-medium whitespace-nowrap transition shadow-[var(--shadow-raised)]"
              >
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline whitespace-nowrap">Enter Vault</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ROW 2: SEARCH + CATEGORY PILLS — shown on non-library tabs; library has its own
           search/category surface inside PremiumLibrary to avoid duplication. */}
      {activeTab !== 'library' && (
        <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-3">
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 w-full min-w-0">
            <div className="relative flex-1 w-full min-w-0 md:min-w-[200px] md:max-w-xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles, authors, themes…"
                aria-label="Search titles, authors, themes"
                className="input pl-9 w-full min-w-0"
              />
            </div>
            {setShowFavoritesOnly && (
              <button
                type="button"
                onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                className={`btn btn-secondary px-3 whitespace-nowrap shrink-0 self-start md:self-auto ${showFavoritesOnly
                  ? 'bg-[var(--status-error-soft)] border-[var(--status-error)] text-[var(--status-error)]'
                  : ''
                }`}
                title="Show Favorites"
                aria-pressed={showFavoritesOnly}
              >
                <Heart className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline whitespace-nowrap">{showFavoritesOnly ? 'Showing Favorites' : 'Favorites'}</span>
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 font-ui text-meta tracking-wider whitespace-nowrap w-full min-w-0">
            <span className="flex-shrink-0 text-[var(--text-muted)] ml-[1px]">Realm</span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-[var(--radius-pill)] border border-[var(--border-hairline)] text-xs font-medium whitespace-nowrap transition-all ${selectedCategory === cat
                  ? 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)] shadow-[var(--shadow-raised)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] hover:border-[var(--border-hairline)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TOOLS DROPDOWN (secondary features) */}
      {(onOpenCrazyQuizzes || onOpenWheel || onOpenBossBattle || onOpenTarot || onOpenLeaderboard ||
        onOpenSpeedRun || onOpenNumberGuess || onOpenCodingTutor || onOpenQuiz || onOpenGoals ||
        onOpenNotes || onOpenAchievements || onOpenFriends || onOpenBookTrade ||
        onOpenAlternateEnding || onOpenOverseer || onOpenGossip) && (
        <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8">
          <div className="flex items-center justify-between gap-3 mb-2">
            <button
              type="button"
              onClick={() => setToolsOpen(!toolsOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-meta-size)] font-medium uppercase tracking-wider transition-all shadow-[var(--shadow-raised)] group"
              aria-expanded={toolsOpen}
              aria-controls="scholars-tools"
            >
              <Menu className={`w-4 h-4 ${toolsOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Scholar's Tools</span>
              <ChevronDown className="w-3 h-3" aria-hidden="true" />
            </button>

            {onOpenFriends && (
              <button
                type="button"
                onClick={onOpenFriends}
                className="flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--text-meta-size)] font-medium whitespace-nowrap transition-all"
              >
                <Users className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span className="hidden sm:inline whitespace-nowrap">Lounge</span>
              </button>
            )}
          </div>

          {toolsOpen && (
            <div id="scholars-tools" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 mb-4" role="menu">
              {SECONDARY_TOOLS.map((tool) => {
                const handler = toolHandlers[tool.onOpen];
                if (!handler) return null;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => { handler(); setToolsOpen(false); }}
                    className="flex flex-col items-center gap-1.5 px-2 py-2 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-meta-size)] font-medium transition-all shadow-[var(--shadow-raised)] hover:bg-[var(--bg-elevated)] hover:border-[var(--border-hairline)]"
                    role="menuitem"
                  >
                    <tool.icon className="w-5 h-5 mb-0.5 text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)]" aria-hidden="true" />
                    <span className="whitespace-nowrap">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MOBILE MENU TRIGGER */}
      <div className="md:hidden w-full max-w-[1440px] mx-auto px-4 md:px-8 py-2 border-t border-[var(--border-hairline)]">
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="flex items-center justify-between w-full px-3 py-2 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium text-sm transition-all shadow-[var(--shadow-raised)]"
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-header-menu"
        >
          <span className="whitespace-nowrap">More Options</span>
          <ChevronDown className="w-4 h-4 transition-transform" aria-hidden="true" />
        </button>

        {isMobileMenuOpen && (
          <div id="mobile-header-menu" className="mt-2 space-y-1 surface shadow-[var(--shadow-floating)]" role="menu">
            <div className="grid grid-cols-2 gap-2 p-3">
              {SECONDARY_TOOLS.map((tool) => {
                const handler = toolHandlers[tool.onOpen];
                if (!handler) return null;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => { handler(); setIsMobileMenuOpen(false); }}
                    className="flex items-center justify-between px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium text-sm transition-all"
                    role="menuitem"
                  >
                    <span className="whitespace-nowrap">{tool.label}</span>
                    <tool.icon className="w-4 h-4" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            {onOpenFriends && (
              <button
                type="button"
                onClick={() => { onOpenFriends(); setIsMobileMenuOpen(false); }}
                className="flex items-center gap-2 px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--text-meta-size)] font-medium whitespace-nowrap transition-all"
                role="menuitem"
              >
                <Users className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Lounge</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
