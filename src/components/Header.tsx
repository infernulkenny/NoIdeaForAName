import React from 'react';
import { UserAccount } from '../types';
import { useTheme } from '../themes/ThemeContext';
import {
  BookOpen, Skull, Shield, Search, Key, Sparkles, Smartphone, Monitor,
  UserCheck, LogOut, Award, FileText, Compass, Zap, Target, Heart, Gift,
  Swords, Eye, Trophy, Timer, User, Dice1, Bot, Cpu, Code, Menu, X,
  ChevronDown, Users, Link, Pencil, Sword,
} from 'lucide-react';

interface HeaderProps {
  user: UserAccount | null;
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
  { id: 'wheel', label: 'Wheel 🎡', icon: Gift, onOpen: 'onOpenWheel' },
  { id: 'tarot', label: 'Tarot 🔮', icon: Eye, onOpen: 'onOpenTarot' },
  { id: 'leaderboard', label: 'Leaderboard 🏆', icon: Trophy, onOpen: 'onOpenLeaderboard' },
  { id: 'speedrun', label: 'Speed Run ⚡', icon: Timer, onOpen: 'onOpenSpeedRun' },
  { id: 'number', label: 'Number Game 🎲', icon: Dice1, onOpen: 'onOpenNumberGuess' },
  { id: 'coding', label: 'AI Coder 💻', icon: Code, onOpen: 'onOpenCodingTutor' },
  { id: 'quiz', label: 'Vibe Quiz 🧭', icon: Compass, onOpen: 'onOpenQuiz' },
  { id: 'goals', label: 'Goals 🎯', icon: Target, onOpen: 'onOpenGoals' },
  { id: 'notes', label: 'Notes 📝', icon: FileText, onOpen: 'onOpenNotes' },
  { id: 'achievements', label: 'Badges 🏅', icon: Award, onOpen: 'onOpenAchievements' },
  { id: 'booktrade', label: 'Book Trade 📖', icon: BookOpen, onOpen: 'onOpenBookTrade' },
  { id: 'alternateending', label: 'Alt. Ending ✍️', icon: Pencil, onOpen: 'onOpenAlternateEnding' },
  { id: 'overseer', label: 'Overseer 👁️', icon: Shield, onOpen: 'onOpenOverseer' },
  { id: 'gossip', label: 'Tea & Gossip ☕', icon: Users, onOpen: 'onOpenGossip' },
  { id: 'bossbattle', label: 'Boss Battle ⚔️', icon: Sword, onOpen: 'onOpenBossBattle' },
] as const;

export const Header: React.FC<HeaderProps> = ({
  user,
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
  const [isLightMode, setIsLightMode] = React.useState(false);
  const [toolsOpen, setToolsOpen] = React.useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const toolHandlers: Record<string, () => void | undefined> = {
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

  React.useEffect(() => {
    const root = document.documentElement;
    if (isLightMode) {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
    }
  }, [isLightMode]);

  const getAvatarEmoji = (avatar?: string) => {
    switch (avatar) {
      case 'raven': return '🐦‍⬛';
      case 'gargoyle': return '🗿';
      case 'phantom': return '👻';
      case 'alchemist': return '⚗️';
      case 'vampire': return '🧛';
      default: return '📜';
    }
  };

  return (
    <header
      className={`relative border-b transition-colors duration-300 ${isVillainMode
        ? 'bg-gradient-to-r from-red-950 via-black to-purple-950 border-red-800 shadow-2xl shadow-red-950/80 text-red-100'
        : ''}
        data-[theme='dark']:dark:bg-gray-800`}
      style={{
        background: isVillainMode ? undefined : 'var(--bg-header)',
        borderColor: isVillainMode ? undefined : 'var(--border)',
        color: isVillainMode ? undefined : 'var(--text-primary)',
      }}
    >
      {/* ════════════════════════════════════════════════════════════
         ROW 1: BRAND | NAV | USER ACTIONS
         ═════════════════════════════════════════════════════════ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">

          {/* Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('library')}>
            <div
              className={`w-10 h-10 border-2 rotate-45 flex items-center justify-center bg-black shrink-0 ${isVillainMode ? 'border-red-500 villain-glow-red' : 'gothic-glow-crimson'
                }`}
              style={{ borderColor: isVillainMode ? undefined : theme.colors.primary }}
            >
              <span
                className={`font-bold text-lg -rotate-45 font-cinzel ${isVillainMode ? 'text-red-500 animate-pulse' : ''
                  }`}
                style={{ color: isVillainMode ? undefined : theme.colors.primary }}
              >
                {isVillainMode ? '💀' : theme.logoSymbol}
              </span>
            </div>
            <div className="hidden sm:flex flex-col items-start">
              <h1 className={`font-cinzel text-xl sm:text-2xl tracking-[0.2em] font-light uppercase transition ${isVillainMode ? 'text-red-100 font-bold drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]' : 'text-[#e5e5e5]'
                }`}>
                {isVillainMode ? 'The Villainous Athenaeum' : theme.brandTitle}
              </h1>
              <p className="font-garamond italic text-[10px] text-[#7a7a7a] mt-0.5">
                {isVillainMode ? '⚡ Realm of Dark Overlords' : theme.brandSubtitle}
              </p>
            </div>
          </div>

          {/* Main Nav Tabs */}
          <nav className="hidden md:flex items-center gap-1">
            {[
              { id: 'library', label: 'Library Archives', icon: BookOpen },
              { id: 'vault', label: 'My Issued Vault', icon: Shield, badge: issuedCount },
              { id: 'ciphers', label: 'Gothic Ciphers', icon: Key },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 font-mono text-[10px] uppercase tracking-wider transition-all border-b-2 ${activeTab === tab.id
                  ? 'text-[#8b0000] border-[#8b0000] bg-[#050505]/50'
                  : 'text-[#7a7a7a] border-transparent hover:text-white'
                }`}
              >
                <tab.icon className={`w-3.5 h-3.5 ${activeTab === tab.id ? 'text-[#8b0000]' : ''}`} />
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span className="ml-1 px-1 py-0.5 bg-[#8b0000] text-white text-[9px] font-mono rounded">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Right: User / Coins / Auth */}
          <div className="flex items-center gap-2">
            {setIsVillainMode && (theme.supportsVillainMode || isVillainMode) && (
              <button
                onClick={() => setIsVillainMode(!isVillainMode)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono font-bold transition-all uppercase tracking-wider ${isVillainMode
                  ? 'bg-red-600 text-white border-2 border-red-400 villain-glow-red animate-pulse'
                  : 'bg-gradient-to-r from-red-950 to-purple-950 border border-red-800 text-red-400 hover:text-red-200 hover:border-red-500 shadow-md'
                }`}
                title="Toggle Villain Mode Theme"
              >
                <Skull className={`w-3.5 h-3.5 ${isVillainMode ? 'text-white animate-spin' : 'text-red-400'}`} />
                <span className="hidden sm:inline">{isVillainMode ? '💀 VILLAIN ON' : '😈 VILLAIN'}</span>
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-2 bg-black/60 border border-[#2a1a1a] px-3 py-1.5 rounded-xl">
                <button
                  onClick={onOpenProfile}
                  className="flex items-center gap-1.5 group/prof hover:opacity-90 transition text-left"
                  title="View & edit Profile"
                >
                  <span className="text-base group-hover/prof:scale-110 transition-transform">{getAvatarEmoji(user.avatar)}</span>
                  <div className="hidden sm:flex flex-col">
                    <span className="font-mono text-xs font-bold tracking-wider text-[#e5e5e5] group-hover/prof:text-amber-300">{user.username}</span>
                    {user.title && (
                      <span className="text-[9px] font-mono text-amber-300/80 block truncate max-w-[120px]">👑 {user.title}</span>
                    )}
                  </div>
                </button>
                <button
                  onClick={onOpenWheel}
                  className="flex items-center gap-1 bg-amber-950/70 border border-amber-500/80 text-amber-300 hover:bg-amber-900 px-2 py-1 rounded-lg text-[10px] font-mono font-bold shadow-inner transition animate-pulse"
                  title="Obsidian Coins Balance"
                >
                  <span className="text-xs">🪙</span>
                  <span>{user.coins ?? 200}</span>
                </button>
                {discountPercent > 0 && (
                  <span className="bg-[#8b0000]/20 border border-[#8b0000] text-[#8b0000] text-[10px] px-2 py-0.5 rounded font-mono font-bold">
                    {discountPercent}% OFF
                  </span>
                )}
                {/* XP Level Badge */}
                <span className="bg-purple-950/40 border border-purple-600/50 text-purple-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">
                  LV {user.level ?? 1}
                </span>
                {/* Reading Streak */}
                <span className="bg-emerald-950/40 border border-emerald-600/50 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  🔥 {(user.readingStreak ?? 0)}
                </span>
                <button
                  onClick={onLogout}
                  className="text-[#7a7a7a] hover:text-[#8b0000] p-1 transition"
                  title="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-2 px-4 py-1.5 bg-[#8b0000] hover:bg-[#a00000] text-white font-mono text-xs uppercase tracking-[0.15em] transition shadow"
              >
                <UserCheck className="w-3.5 h-3.5 text-white" />
                <span className="hidden sm:inline">Enter Vault</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════
         ROW 2: SEARCH + CATEGORY PILLS (Library tab only)
         ═════════════════════════════════════════════════════════ */}
      {activeTab === 'library' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2">
          <div className="flex items-center gap-3">
            <div className="relative flex-grow max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7a7a7a]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles, authors, themes…"
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#2a1a1a] bg-[#050505] text-xs text-[#e5e5e5] placeholder-[#4a4a4a] font-mono focus:outline-none focus:border-[#8b0000] focus:ring-1 focus:ring-[#8b0000] transition-all"
              />
            </div>
            {setShowFavoritesOnly && (
              <button
                onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                className={`px-3 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all ${showFavoritesOnly
                  ? 'bg-rose-950/80 border-rose-500 text-rose-300 shadow-md'
                  : 'bg-[#080808] border-[#2a1a1a] text-purple-400 hover:border-purple-600'
                }`}
                title="Show Favorites"
              >
                <Heart className={`w-3.5 h-3.5 ${showFavoritesOnly ? 'fill-rose-400 text-rose-400' : 'text-purple-400'}`} />
              </button>
            )}
          </div>

          <div className="mt-2 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none font-mono text-[10px] tracking-widest uppercase">
            <span className="flex-shrink-0 text-[#7a7a7a] ml-[1px]">Realm</span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full whitespace-nowrap border text-xs font-mono tracking-wider transition-all ${selectedCategory === cat
                  ? `bg-[#8b0000] text-white border-[#8b0000] shadow-lg shadow-[#7b1f2e]/25`
                  : `bg-white/5 text-[#7a7a7a] border-[#2a1a1a] hover:bg-white/10 hover:border-[#8b0000]/50 hover:text-white`
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
         TOOLS DROPDOWN (secondary features)
         ═════════════════════════════════════════════════════════ */}
      {(onOpenCrazyQuizzes || onOpenWheel || onOpenBossBattle || onOpenTarot || onOpenLeaderboard ||
        onOpenSpeedRun || onOpenNumberGuess || onOpenCodingTutor || onOpenQuiz || onOpenGoals ||
        onOpenNotes || onOpenAchievements || onOpenFriends || onOpenBookTrade ||
        onOpenAlternateEnding || onOpenOverseer || onOpenGossip) && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 mb-2">
            <button
              onClick={() => setToolsOpen(!toolsOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#2a1a1a] bg-black/40 text-xs font-mono font-bold uppercase tracking-wider hover:bg-white/10 transition-all group"
            >
              <Menu className={`w-3.5 h-3.5 ${toolsOpen ? 'rotate-180' : ''}`} />
              <span>Scholar's Tools</span>
              <ChevronDown className="w-3 h-3 transition-transform" style={{ transform: toolsOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
            </button>

            {onOpenFriends && (
              <button
                onClick={onOpenFriends}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-teal-500/60 bg-teal-950/10 text-teal-300 text-xs font-mono font-bold uppercase tracking-wider hover:bg-teal-950/20 hover:border-teal-500 transition-all"
              >
                <Users className="w-3.5 h-3.5 text-teal-400" />
                <span className="hidden sm:inline">Lounge 💬</span>
              </button>
            )}
          </div>

          {toolsOpen && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 mb-4">
              {SECONDARY_TOOLS.map((tool) => {
                const handler = toolHandlers[tool.onOpen];

                if (!handler) return null;

                return (
                  <button
                    key={tool.id}
                    onClick={() => { handler(); setToolsOpen(false); }}
                    className={`flex flex-col items-center gap-1 px-2 py-2 rounded-xl border border-[#2a1a1a] bg-white/5 text-[10px] font-mono font-bold uppercase tracking-wider transition-all group ${
                      tool.id === 'coding' ? 'text-purple-400' : tool.id === 'speedrun' ? 'text-emerald-400' : tool.id === 'number' ? 'text-pink-400' : tool.id === 'leaderboard' ? 'text-amber-400' : tool.id === 'tarot' ? 'text-indigo-400' : tool.id === 'quiz' ? 'text-purple-400' : tool.id === 'goals' ? 'text-emerald-400' : tool.id === 'notes' ? 'text-indigo-400' : tool.id === 'achievements' ? 'text-amber-400' : tool.id === 'gossip' ? 'text-amber-400' : tool.id === 'bossbattle' ? 'text-red-400' : 'text-[#7a7a7a]'
                    } hover:bg-white/10 hover:border-[#8b0000]/50 hover:text-white`}
                  >
                    <tool.icon className="w-4 h-4 mb-0.5" />
                    <span>{tool.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
         MOBILE MENU TRIGGER
         ═════════════════════════════════════════════════════════ */}
      <div className="md:hidden max-w-7xl mx-auto px-4 py-2 border-t border-[#2a1a1a]">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="flex items-center justify-between w-full px-4 py-2 rounded-xl border border-[#2a1a1a] bg-black/40 text-[#e5e5e5] font-mono text-xs font-bold uppercase tracking-wider transition-all hover:bg-white/10"
        >
          <span>More Options</span>
          <ChevronDown className="w-3.5 h-3.5 transition-transform" style={{ transform: isMobileMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)' }} />
        </button>

        {isMobileMenuOpen && (
          <div className="mt-2 space-y-1">
            <div className="grid grid-cols-2 gap-2">
              {SECONDARY_TOOLS.map((tool) => {
                const handler = toolHandlers[tool.onOpen];

                if (!handler) return null;

                return (
                  <button
                    key={tool.id}
                    onClick={() => { handler(); setIsMobileMenuOpen(false); }}
                    className="flex items-center justify-between px-3 py-2 rounded-lg border border-[#2a1a1a] bg-black/40 text-xs font-mono font-bold text-[#e5e5e5] transition-all hover:bg-white/10"
                  >
                    <span>{tool.label}</span>
                    <tool.icon className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>
            {onOpenFriends && (
              <button
                onClick={() => { onOpenFriends(); setIsMobileMenuOpen(false); }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-teal-500/60 bg-teal-950/10 text-teal-300 text-xs font-mono font-bold hover:bg-teal-950/20 transition-all"
              >
                <Users className="w-3.5 h-3.5 text-teal-400" />
                <span>Lounge 💬</span>
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
