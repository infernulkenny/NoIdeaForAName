import React from 'react';
import { UserAccount } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { BookOpen, Skull, Shield, Search, Key, Sparkles, Smartphone, Monitor, Feather, UserCheck, LogOut, Award, FileText, Compass, Zap, Target, Heart, Gift, Swords, Eye, Trophy, Timer, User, Dice1, Bot, Cpu, Code } from 'lucide-react';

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
  onOpenBossBattle?: () => void;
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
}

export const Header: React.FC<HeaderProps> = ({
  user,
  onOpenAuth,
  onLogout,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  activeTab,
  setActiveTab,
  categories,
  issuedCount,
  isMobileFrame,
  setIsMobileFrame,
  onOpenQuiz,
  onOpenCrazyQuizzes,
  onOpenGoals,
  onOpenNotes,
  onOpenAchievements,
  onOpenWheel,
  onOpenBossBattle,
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
}) => {
  const { theme } = useTheme();
  const discountPercent = user ? Math.round((1 - user.discountRate) * 100) : 0;
  const [isLightMode, setIsLightMode] = React.useState(false);

  // Apply light/dark class to document root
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
      case 'raven': return '🐦‍⬛ Raven';
      case 'gargoyle': return '🗿 Gargoyle';
      case 'phantom': return '👻 Phantom';
      case 'alchemist': return '🧪 Alchemist';
      case 'vampire': return '🧛 Vampire';
      default: return '📜 Scholar';
    }
  };

  return (
    <header
      className={`relative border-b pb-4 pt-5 px-4 sm:px-8 transition-colors duration-300 ${isVillainMode
        ? 'bg-gradient-to-r from-red-950 via-black to-purple-950 border-red-800 shadow-2xl shadow-red-950/80 text-red-100'
        : ''
        }`}
      style={{
        background: isVillainMode ? undefined : theme.colors.bgHeader,
        borderColor: isVillainMode ? undefined : theme.colors.border,
        color: isVillainMode ? undefined : theme.colors.textPrimary,
      }}
    >
      {/* Top Banner Accent */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">

        {/* Brand & Title */}
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => setActiveTab('library')}>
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
          <div>
            <div className="flex items-center gap-3">
              <h1 className={`font-cinzel text-xl sm:text-2xl tracking-[0.2em] font-light uppercase transition ${isVillainMode ? 'text-red-100 font-bold drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]' : 'text-[#e5e5e5]'
                }`}>
                {isVillainMode ? 'The Villainous Athenaeum' : theme.brandTitle}
              </h1>

              {/* Cute Mascot Bubble for Cartoon Theme */}
              {theme.id === 'cartoon' && (
                <div className="hidden sm:flex items-center gap-1.5 bg-white text-black border-2 border-black px-2.5 py-0.5 rounded-full shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] text-[11px] font-bold animate-bounce">
                  <span>(⁠ฅ⁠^⁠•⁠ﻌ⁠•⁠^⁠ฅ)</span>
                  <span>"Doodle Mode Active!" ✏️✨</span>
                </div>
              )}
            </div>
            <p className="font-garamond italic text-xs text-[#7a7a7a]">
              {isVillainMode ? '⚡ Realm of Dark Overlords, Forbidden Arcana & Phonk Beats' : theme.brandSubtitle}
            </p>
          </div>
        </div>

        {/* User Account Bar & Frame Toggle & Feature Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* VILLAIN MODE TOGGLE BUTTON (Only if supported by theme or villain mode active) */}
          {setIsVillainMode && (theme.supportsVillainMode || isVillainMode) && (
            <button
              onClick={() => setIsVillainMode(!isVillainMode)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-mono font-bold transition-all uppercase tracking-wider ${isVillainMode
                ? 'bg-red-600 text-white border-2 border-red-400 villain-glow-red animate-pulse'
                : 'bg-gradient-to-r from-red-950 to-purple-950 border border-red-800 text-red-400 hover:text-red-200 hover:border-red-500 shadow-md'
                }`}
              title="Toggle Villain Mode Theme"
            >
              <Skull className={`w-4 h-4 ${isVillainMode ? 'text-white animate-spin' : 'text-red-400'}`} />
              <span>{isVillainMode ? '💀 VILLAIN MODE ON' : '😈 VILLAIN MODE'}</span>
            </button>
          )}

          {/* Speed Run Quiz Button */}
          {onOpenSpeedRun && (
            <button
              onClick={onOpenSpeedRun}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-emerald-950/60 border border-emerald-500/60 text-emerald-300 hover:bg-emerald-900/60 transition uppercase tracking-wider shadow"
              title="Speed Run Trivia Challenge"
            >
              <Timer className="w-3.5 h-3.5 text-emerald-400" />
              <span>Speed Run ⚡</span>
            </button>
          )}

          {/* 🎯 Number Guessing Game */}
          {onOpenNumberGuess && (
            <button
              onClick={onOpenNumberGuess}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-pink-950/60 border border-pink-500/60 text-pink-300 hover:bg-pink-900/60 transition uppercase tracking-wider shadow animate-pulse"
              title="Number Oracle — Guess the number & earn rewards!"
            >
              <Dice1 className="w-3.5 h-3.5 text-pink-400" />
              <span>Number Game 🎲</span>
            </button>
          )}

          {/* ⚡ CYBER CODER IDE (Gamer Theme) */}
          {onOpenCodingTutor && theme.id === 'gamer' && (
            <button
              onClick={onOpenCodingTutor}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono font-bold uppercase tracking-wider bg-black/90 border border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(0,212,255,0.4)] hover:shadow-[0_0_25px_rgba(0,255,65,0.6)] hover:border-emerald-400 hover:text-emerald-300 transition-all hover:scale-105 active:scale-95"
              title="CYBER CODER IDE — Faster than Antigravity IDE with Full Multi-File Project Coding!"
            >
              <Cpu className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent font-bold">
                CYBER CODER IDE ⚡
              </span>
              <span className="text-[9px] px-1 py-0.5 rounded bg-cyan-950 border border-cyan-500/50 text-cyan-200">
                PRO
              </span>
            </button>
          )}

          {/* 🤖 AI Coding Tutor (Cartoon Theme) */}
          {onOpenCodingTutor && theme.id === 'cartoon' && (
            <button
              onClick={onOpenCodingTutor}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-marker bg-white border-2 border-black text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-yellow-100 transition uppercase tracking-wider"
              title="Doodle Bot — Free AI Coding Tutor & Project Studio!"
            >
              <Bot className="w-3.5 h-3.5 text-purple-600" />
              <span>Coding Tutor 🤖</span>
            </button>
          )}

          {/* 💻 AI Coder Studio (Other Themes) */}
          {onOpenCodingTutor && theme.id !== 'cartoon' && theme.id !== 'gamer' && (
            <button
              onClick={onOpenCodingTutor}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-purple-950/60 border border-purple-500/60 text-purple-300 hover:bg-purple-900/60 transition uppercase tracking-wider shadow"
              title="AI Coding Tutor & Project Studio"
            >
              <Code className="w-3.5 h-3.5 text-purple-400" />
              <span>AI Coder 💻</span>
            </button>
          )}

          {/* Leaderboard Button */}
          {onOpenLeaderboard && (
            <button
              onClick={onOpenLeaderboard}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-amber-950/60 border border-amber-500/60 text-amber-300 hover:bg-amber-900/60 transition uppercase tracking-wider shadow"
              title="Leaderboard & Rankings"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Leaderboard 🏆</span>
            </button>
          )}

          {/* Scholar Lounge & Friends Hub Button */}
          {onOpenFriends && (
            <button
              onClick={onOpenFriends}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-teal-950/60 border border-teal-500/60 text-teal-300 hover:bg-teal-900/60 transition uppercase tracking-wider shadow"
              title="Scholar Lounge, Friends & Book Gifting Hub"
            >
              <user className="w-3.5 h-3.5 text-teal-400" />
              <span>Lounge 💬</span>
            </button>
          )}

          {onOpenWheel && (
            <button
              onClick={onOpenWheel}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-red-950/60 border border-red-500/60 text-red-300 hover:bg-red-900/60 transition uppercase tracking-wider shadow"
              title="Dark Alchemy Wheel of Fate"
            >
              <Gift className="w-3.5 h-3.5 text-red-400" />
              <span>Wheel 🎡</span>
            </button>
          )}

          {/* Boss Battle Arena */}
          {onOpenBossBattle && (
            <button
              onClick={onOpenBossBattle}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-purple-950/60 border border-purple-500/60 text-purple-300 hover:bg-purple-900/60 transition uppercase tracking-wider shadow"
              title="Boss Battle Arena"
            >
              <Swords className="w-3.5 h-3.5 text-amber-400" />
              <span>Boss Arena ⚔️</span>
            </button>
          )}

          {/* Gothic Tarot Reading */}
          {onOpenTarot && (
            <button
              onClick={onOpenTarot}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-indigo-950/60 border border-indigo-500/60 text-indigo-300 hover:bg-indigo-900/60 transition uppercase tracking-wider shadow"
              title="Tarot Reading & Divination"
            >
              <Eye className="w-3.5 h-3.5 text-indigo-400" />
              <span>Tarot 🔮</span>
            </button>
          )}

          {/* Crazy Quizzes */}
          <button
            onClick={onOpenCrazyQuizzes}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-amber-950/40 border border-amber-500/50 text-amber-300 hover:bg-amber-900/50 transition uppercase tracking-wider shadow"
            title="Gothic Crazy Quizzes & Trivia Arena"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Crazy Quizzes</span>
          </button>

          {/* Reading Goals & Timer */}
          <button
            onClick={onOpenGoals}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-emerald-950/40 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/50 transition uppercase tracking-wider shadow"
            title="Reading Goals & Focus Timer"
          >
            <Target className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Goals & Timer</span>
          </button>

          {/* Favorites Toggle Filter */}
          {setShowFavoritesOnly && (
            <button
              onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code border transition uppercase tracking-wider ${showFavoritesOnly
                ? 'bg-rose-950/80 border-rose-500 text-rose-300 shadow-md'
                : 'bg-[#080808] border-[#2a1a1a] text-purple-400 hover:border-purple-600'
                }`}
              title="Show Favorites"
            >
              <Heart className={`w-3.5 h-3.5 ${showFavoritesOnly ? 'fill-rose-400 text-rose-400' : 'text-purple-400'}`} />
              <span className="hidden sm:inline">Favorites</span>
            </button>
          )}

          {/* Sorting Ceremony Quiz */}
          <button
            onClick={onOpenQuiz}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-[#080808] border border-[#2a1a1a] text-purple-400 hover:text-purple-200 hover:border-purple-600 transition uppercase tracking-wider shadow-sm"
            title="Oracle Sorting Ceremony Quiz"
          >
            <Compass className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">Vibe Quiz</span>
          </button>

          {/* Scriptorium Notes */}
          <button
            onClick={onOpenNotes}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-[#080808] border border-[#2a1a1a] text-indigo-400 hover:text-indigo-200 hover:border-indigo-600 transition uppercase tracking-wider shadow-sm"
            title="Scriptorium Book Notes"
          >
            <FileText className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Notes</span>
          </button>

          {/* Scholar Achievements */}
          <button
            onClick={onOpenAchievements}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-[#080808] border border-[#2a1a1a] text-amber-400 hover:text-amber-200 hover:border-amber-600 transition uppercase tracking-wider shadow-sm"
            title="Scholar's Badges & Achievements"
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Badges</span>
          </button>

          {/* Mobile Frame Preview Toggle */}
          <button
            onClick={() => setIsMobileFrame(!isMobileFrame)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code bg-[#080808] border border-[#2a1a1a] text-[#7a7a7a] hover:text-[#e5e5e5] hover:border-[#8b0000] transition uppercase tracking-wider"
            title="Toggle App Frame View"
          >
            {isMobileFrame ? <Monitor className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
            <span>{isMobileFrame ? 'Desktop' : 'App Frame'}</span>
          </button>

          {/* User Auth Info & Obsidian Coins Balance */}
          {user ? (
            <div className="flex items-center gap-3 bg-black/60 border border-[#2a1a1a] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm">
              {/* Clickable Profile Card */}
              <button
                onClick={onOpenProfile}
                className="flex items-center gap-2 group/prof hover:opacity-90 transition text-left"
                title="Click to view & edit Profile, Title, Avatar & Google Account"
              >
                <span className="text-base group-hover/prof:scale-110 transition-transform">{getAvatarEmoji(user.avatar)}</span>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold tracking-wider text-[#e5e5e5] group-hover/prof:text-amber-300">{user.username}</span>
                    {user.googleAccount && (
                      <span className="text-[10px] text-emerald-400" title="Google Account Synced">✓</span>
                    )}
                  </div>
                  {user.title && (
                    <span className="text-[9px] font-mono text-amber-300/80 block truncate max-w-[110px]">
                      👑 {user.title}
                    </span>
                  )}
                </div>
              </button>

              {/* Obsidian Coins Currency Badge */}
              <button
                onClick={onOpenWheel}
                className="flex items-center gap-1 bg-amber-950/70 border border-amber-500/80 text-amber-300 hover:bg-amber-900 px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold shadow-inner transition animate-pulse"
                title="Obsidian Coins Balance - Click to spin wheel & earn more!"
              >
                <span className="text-sm">🪙</span>
                <span>{user.coins ?? 200}</span>
              </button>

              {discountPercent > 0 && (
                <span className="bg-[#8b0000]/20 border border-[#8b0000] text-[#8b0000] text-[10px] px-2 py-0.5 rounded font-mono font-bold">
                  {discountPercent}% OFF
                </span>
              )}

              <button
                onClick={onLogout}
                className="text-[#7a7a7a] hover:text-[#8b0000] p-1 transition"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-2 px-5 py-2 bg-[#8b0000] hover:bg-[#a00000] text-white font-mono text-xs uppercase tracking-[0.15em] transition shadow"
            >
              <UserCheck className="w-4 h-4 text-white" />
              <span>Enter Vault (Login / Register)</span>
            </button>
          )}
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="max-w-7xl mx-auto mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#2a1a1a] pt-4 font-mono text-[11px] uppercase tracking-widest">
        <nav className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-2 px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] transition border-b-2 ${activeTab === 'library'
              ? 'text-[#8b0000] border-[#8b0000] bg-[#050505]'
              : 'text-[#7a7a7a] border-transparent hover:text-white'
              }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Library Archives</span>
          </button>

          <button
            onClick={() => setActiveTab('vault')}
            className={`flex items-center gap-2 px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] transition border-b-2 relative ${activeTab === 'vault'
              ? 'text-[#8b0000] border-[#8b0000] bg-[#050505]'
              : 'text-[#7a7a7a] border-transparent hover:text-white'
              }`}
          >
            <Shield className="w-4 h-4 text-[#8b0000]" />
            <span>My Issued Vault</span>
            {issuedCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-[#8b0000] text-white text-[10px] font-mono">
                {issuedCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('ciphers')}
            className={`flex items-center gap-2 px-4 py-2 font-mono text-xs uppercase tracking-[0.15em] transition border-b-2 ${activeTab === 'ciphers'
              ? 'text-[#8b0000] border-[#8b0000] bg-[#050505]'
              : 'text-[#7a7a7a] border-transparent hover:text-white'
              }`}
          >
            <Key className="w-4 h-4 text-amber-500" />
            <span>Gothic Ciphers</span>
          </button>
        </nav>

        {/* Search Bar */}
        {activeTab === 'library' && (
          <div className="relative flex-grow max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7a7a7a]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, author, or theme..."
              className="w-full bg-[#050505] border border-[#2a1a1a] rounded pl-9 pr-4 py-2 text-xs text-[#e5e5e5] placeholder-[#4a4a4a] focus:outline-none focus:border-[#8b0000] font-mono"
            />
          </div>
        )}
      </div>

      {/* Category Pills */}
      {activeTab === 'library' && (
        <div className="max-w-7xl mx-auto mt-3 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none font-mono text-[10px] tracking-wider uppercase">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-sm whitespace-nowrap border transition ${selectedCategory === cat
                ? 'bg-[#8b0000] text-white border-[#8b0000]'
                : 'bg-[#080808] text-[#7a7a7a] border-[#2a1a1a] hover:text-white hover:border-[#8b0000]'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
