import React, { useCallback, useEffect, useState } from 'react';
import { useTheme } from '../themes/ThemeContext';
import { GlitchText, MagneticButton, Card3DTilt, RevealOnScroll, SectionWipe, GlowOrb } from './CrazyTransitions';
import { SquashToggle, ProgressActionButton, StackingActionMenu, LiquidHeartButton, GlidingTabs } from './MotionPrimitives';
import { MountainBackground } from './MountainBackground';
import { SparkleTrail } from './SparkleTrail';
import { DailyQuestion } from './DailyQuestion';
import { Book } from '../types';
import { BOOKS_DATA } from '../data/books';
import { BookOpen, Play, ChevronRight, Users, Trophy, Shield, Code, Users as UsersIcon, Plus } from 'lucide-react';
import { BlindDateBento } from './BlindDateBento';
import { SoundtrackBento } from './SoundtrackBento';
import { ReaderPassCard } from './ReaderPassCard';
import { CommandPalette } from './CommandPalette';

interface HomePageProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  mode: 'light' | 'dark';
  toggleMode: () => void;
  user: { username: string; avatar: string } | null;
  onOpenProfile?: () => void;
  onOpenFriends?: () => void;
  onOpenOverseer?: () => void;
  onOpenAuth?: () => void;
  onContinueReading?: (book: Book | null) => void;
  featuredBook?: Book | null;
  onEnterBookstore: () => void;
  onToggleFavorite: (bookId: string) => void;
  onReadPdf: (b: Book) => void;
}

const QUICK_LAUNCH = [
  { label: 'Friends Hub', icon: UsersIcon, color: '#3B82F6' },
  { label: 'Achievements', icon: Trophy, color: '#8B5CF6' },
  { label: 'Book Trade', icon: Shield, color: '#14B8A6' },
  { label: 'AI Tutor', icon: Code, color: '#F43F5E' },
  { label: 'Overseer', icon: BookOpen, color: '#6852EB' },
];

export const HomePage: React.FC<HomePageProps> = ({
  searchQuery,
  setSearchQuery,
  mode,
  toggleMode,
  user,
  onOpenProfile,
  onOpenFriends,
  onOpenOverseer,
  onOpenAuth,
  onContinueReading,
  featuredBook = null,
  onEnterBookstore,
  onToggleFavorite,
  onReadPdf,
}) => {
  const { theme } = useTheme();
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleExploreBookstore = useCallback(() => {
    onEnterBookstore();
  }, [onEnterBookstore]);

  const handleContinueReading = useCallback(() => {
    if (onContinueReading) onContinueReading(featuredBook || null);
  }, [onContinueReading, featuredBook]);

  const glowColor = mode === 'dark'
    ? 'radial-gradient(600px 400px at 20% 20%, rgba(104,82,235,0.35), transparent 60%)'
    : 'radial-gradient(600px 400px at 20% 20%, rgba(139,92,246,0.25), transparent 60%)';

  return (
    <section className="min-h-screen w-full overflow-x-hidden relative" style={{
      backgroundColor: mode === 'dark' ? '#070609' : '#F4F2ED',
      color: mode === 'dark' ? '#F8F9F4' : '#141318',
    }}>
      <MountainBackground />
      <GlowOrb />
      <SparkleTrail />

      {/* Aurora glow layer */}
      <div className="fixed inset-0 z-[-10] pointer-events-none" style={{ background: glowColor }} aria-hidden="true" />

        <div className="w-full min-w-0 overflow-x-hidden">
          {/* ── WEBPAGE 2: HOME PAGE ── */}
          <main className="w-full min-w-0 flex flex-col overflow-x-hidden">

            {/* Top Section — DarkEditorialHero (NOT a Bento Grid) */}
            <section className="relative min-h-[72vh] flex flex-col justify-between overflow-hidden text-center">
              <div className="absolute inset-0 z-0 pointer-events-none" style={{
                background: mode === 'dark'
                  ? 'linear-gradient(to bottom, rgba(7,6,9,0.35) 0%, rgba(7,6,9,0.75) 70%, rgba(7,6,9,0.92) 100%)'
                  : 'linear-gradient(to bottom, rgba(244,242,237,0.35) 0%, rgba(244,242,237,0.75) 70%, rgba(244,242,237,0.92) 100%)',
              }} aria-hidden="true" />

              <div className="relative z-20">
                {/* Top nav bar */}
                <nav className="relative z-30 border-b border-white/10 bg-[#070609]/80 backdrop-blur-sm sticky top-0" style={{
                  borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DDD9CE',
                  backgroundColor: mode === 'dark' ? 'rgba(7,6,9,0.8)' : 'rgba(244,242,237,0.8)',
                  color: mode === 'dark' ? '#F8F9F4' : '#141318',
                }}>
                  <div className="max-w-[1440px] mx-auto px-6 py-4 min-w-0">
                    <div className="flex items-center justify-between gap-4 flex-wrap min-w-0">
                      <div className="flex items-center gap-2 min-w-0 cursor-pointer shrink-0" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} role="button" tabIndex={-1} aria-label="Home">
                        <div className="w-8 h-8 rounded-full bg-[#6852EB] flex items-center justify-center shrink-0 pulse-glow">
                          <span className="text-xs font-bold text-white">Ω</span>
                        </div>
                        <div className="hidden sm:block min-w-0">
                          <h1 className="font-display text-xl font-bold tracking-tight leading-none truncate max-w-full">THE OBSIDIAN ATHENAEUM</h1>
                          <p className="text-[var(--text-meta-size)] leading-none truncate max-w-full" style={{ color: mode === 'dark' ? '#9E9CAC' : '#474552' }}>
                            Curated sanctuary for timeless books &amp; nocturnal reading
                          </p>
                        </div>
                      </div>

                      <div className="hidden md:flex items-center gap-6 text-xs font-medium uppercase tracking-wider min-w-0">
                        {[
                          { id: 'home', label: 'Home', onClick: () => {} },
                          { id: 'bookstore', label: 'Bookstore', onClick: handleExploreBookstore },
                          { id: 'community', label: 'Community', onClick: () => onOpenFriends?.() },
                        ].map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={item.onClick}
                            className="text-[#F8F9F4] hover:text-[#8B5CF6] transition-colors whitespace-nowrap"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-3 shrink-0 min-w-0">
                        <button
                          type="button"
                          onClick={toggleMode}
                          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#111015] border border-white/10 text-xs font-medium text-[#F8F9F4] hover:bg-[#1A1821] transition-colors shrink-0 whitespace-nowrap"
                          style={{ borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC' }}
                          aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}
                        >
                          {mode === 'light' ? <span className="w-4 h-4" aria-hidden="true">☾</span> : <span className="w-4 h-4" aria-hidden="true">☀</span>}
                          <span className="whitespace-nowrap">{mode === 'light' ? 'Dark' : 'Light'}</span>
                        </button>
                        {user && onOpenProfile && (
                          <button
                            type="button"
                            onClick={onOpenProfile}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#111015] border border-white/10 text-xs font-medium text-[#F8F9F4] hover:bg-[#1A1821] transition-colors shrink-0 whitespace-nowrap"
                            style={{ borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC' }}
                          >
                            <div className="w-6 h-6 rounded-full bg-[#6852EB] flex items-center justify-center shrink-0">
                              <span className="text-[10px] font-bold text-white">{user.username.charAt(0).toUpperCase()}</span>
                            </div>
                            <span className="hidden sm:inline whitespace-nowrap">{user.username}</span>
                          </button>
                        )}
                        {!user && onOpenAuth && (
                          <button
                            type="button"
                            onClick={onOpenAuth}
                            className="px-4 py-2 rounded-full bg-[#6852EB] text-xs font-bold text-white hover:bg-[#5B46D4] transition-colors shrink-0 whitespace-nowrap shadow-[var(--shadow-violet)]"
                          >
                            Enter Vault
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </nav>

                {/* Centered Hero Focal Point */}
                <RevealOnScroll delay={0} y={60}>
                  <div className="relative z-30 flex-1 flex flex-col items-center justify-center px-6 text-center min-h-[48vh] max-w-3xl mx-auto pt-20">
                    <h2 className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] text-[#F8F9F4] max-w-3xl mx-auto leading-[1.05] mb-6 drop-shadow-lg">
                      <GlitchText delay={200}>A curated sanctuary for timeless books</GlitchText>
                      <span className="text-[#F8F9F4]"> and nocturnal reading.</span>
                    </h2>
                    <p className="text-base sm:text-lg max-w-xl mx-auto mt-4 leading-relaxed" style={{ color: mode === 'dark' ? '#B2B0C2' : '#474552' }}>
                      Discover, read, and collect the finest literary works across every genre.
                    </p>

                    {/* Integrated Hero Search Pill + Dual CTA Row */}
                    <form className="mt-10 w-full max-w-lg mx-auto flex flex-col sm:flex-row gap-3 items-center" onSubmit={(e) => e.preventDefault()}>
                      <div className="relative flex-1 min-w-0">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: mode === 'dark' ? '#9E9CAC' : '#474552' }} aria-hidden="true">🔍</span>
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search the catalog…"
                          aria-label="Search catalog"
                          className="w-full px-5 py-3.5 rounded-full bg-[#111015]/90 border border-white/15 text-[#F8F9F4] placeholder-[#9E9CAC] focus:outline-none focus:border-[#8B5CF6] transition-colors min-w-0"
                          style={{
                            borderColor: mode === 'dark' ? 'rgba(255,255,255,0.15)' : '#DCD8CC',
                            backgroundColor: mode === 'dark' ? '#111015' : '#F4F2ED',
                            color: mode === 'dark' ? '#F8F9F4' : '#141318',
                          }}
                        />
                      </div>
                      <MagneticButton strength={0.4} className="flex-1 sm:flex-none px-6 py-3.5 rounded-full bg-[#6852EB] text-xs font-bold text-white uppercase tracking-wider hover:bg-[#5B46D4] transition-colors whitespace-nowrap magnetic pulse-glow shadow-[var(--shadow-violet)]">
                        <button type="button" onClick={handleExploreBookstore} className="flex items-center gap-2">
                          Explore Bookstore <Play className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </MagneticButton>
                      <MagneticButton strength={0.3} className="flex-1 sm:flex-none px-6 py-3.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-[#F8F9F4] hover:bg-white/10 transition-colors whitespace-nowrap magnetic" style={{ borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC' }}>
                        <button type="button" onClick={handleContinueReading} className="flex items-center gap-2">
                          <span className="w-3.5 h-3.5 mr-1.5" aria-hidden="true">▶</span>
                          Continue Reading
                        </button>
                      </MagneticButton>
                    </form>
                  </div>
                </RevealOnScroll>
              </div>
            </section>

            {/* Middle Section — DailyQuestion */}
            <section className="w-full max-w-[1440px] mx-auto px-6 py-8 min-w-0 overflow-x-hidden">
              <RevealOnScroll delay={100} y={40}>
                <div className="w-full min-w-0">
                  <DailyQuestion />
                </div>
              </RevealOnScroll>
            </section>

            {/* Blind Date with a Book */}
            <section className="w-full max-w-[1440px] mx-auto px-6 py-8 min-w-0 overflow-x-hidden">
              <BlindDateBento
                books={BOOKS_DATA}
                mode={mode}
                onReadPdf={onReadPdf}
                onToggleFavorite={onToggleFavorite}
                className="w-full min-w-0"
              />
            </section>

            {/* Bottom Section — Curated Editorial Highlights & Community Strip */}
            <section className="w-full max-w-[1440px] mx-auto px-6 py-12 min-w-0 overflow-x-hidden">
              <SectionWipe className="w-full min-w-0">
                <div className="flex flex-col gap-8 min-w-0">
                  {/* Featured Spotlight Book split card */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
                    <Card3DTilt intensity={10} className="group relative overflow-hidden rounded-[28px] border bg-[#111015] aspect-[2/3]" style={{
                      borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC',
                    }} onClick={() => { if (featuredBook) onContinueReading?.(featuredBook); }}>
                      <div className="absolute inset-0 z-0">
                        {featuredBook && (
                          <img
                            src={featuredBook.image}
                            alt={featuredBook.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                        )}
                        <div className="card-scrim" />
                        <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111015]/90 border border-white/10 text-[var(--text-meta-size)] font-medium text-[#F5B942]">
                          RECOMMENDATION
                        </div>
                      </div>
                      <div className="absolute inset-0 z-20 p-6 flex flex-col justify-between h-full">
                        <div>
                          {featuredBook && (
                            <>
                              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F8F9F4] leading-tight mb-2 line-clamp-2">{featuredBook.title}</h3>
                              <p className="text-[#B2B0C2] text-sm leading-relaxed line-clamp-2 mb-4 flex-1">{featuredBook.description}</p>
                              <div className="flex items-center gap-2 mb-4">
                                <LiquidHeartButton
                                  isFilled={false}
                                  size={20}
                                  onToggle={() => {}}
                                  className="shrink-0"
                                />
                                <span className="font-mono text-xs text-[#F8F9F4] numeric whitespace-nowrap">{featuredBook.rating.toFixed(1)}</span>
                              </div>
                            </>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); if (featuredBook) onContinueReading(featuredBook); }}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#6852EB] text-xs font-bold text-white hover:bg-[#5B46D4] transition-colors whitespace-nowrap shadow-[var(--shadow-violet)]"
                        >
                          Read Now <Play className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </Card3DTilt>

                    {/* Community quick-launch cards */}
                    <div className="grid grid-cols-2 gap-4 min-w-0">
                      {QUICK_LAUNCH.map((item) => (
                        <Card3DTilt
                          key={item.label}
                          intensity={8}
                          className="relative overflow-hidden rounded-[20px] border bg-[#111015] aspect-[4/3] group cursor-pointer"
                          style={{
                            borderColor: mode === 'dark' ? 'rgba(255,255,255,0.10)' : '#DCD8CC',
                          }}
                          onClick={() => {
                            if (item.label === 'Friends Hub' && onOpenFriends) onOpenFriends();
                            if (item.label === 'AI Tutor' && onOpenOverseer) onOpenOverseer();
                          }}
                        >
                          <div className="absolute inset-0 z-0" style={{
                            background: `linear-gradient(135deg, ${item.color}20, ${item.color}10)`,
                          }} aria-hidden="true" />
                          <div className="relative z-10 p-5 h-full flex flex-col">
                            <div className="flex items-center justify-between mb-3">
                              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${item.color}20` }}>
                                <item.icon className="w-4 h-4" style={{ color: item.color }} aria-hidden="true" />
                              </div>
                              <ChevronRight className="w-3 h-3 text-[#9E9CAC] group-hover:text-[#F8F9F4] transition-colors" aria-hidden="true" />
                            </div>
                            <h4 className="font-display text-sm font-bold text-[#F8F9F4] line-clamp-2">{item.label}</h4>
                            <p className="text-[#9E9CAC] text-xs mt-1 line-clamp-2 flex-1">
                              Community feature for Athenaeum readers.
                            </p>
                            <button
                              type="button"
                              className="mt-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#6852EB] text-[10px] font-bold text-white hover:bg-[#5B46D4] transition-colors whitespace-nowrap"
                              onClick={(e) => { e.stopPropagation(); if (item.label === 'Friends Hub' && onOpenFriends) onOpenFriends(); if (item.label === 'AI Tutor' && onOpenOverseer) onOpenOverseer(); }}
                            >
                              Open <span className="w-3 h-3" aria-hidden="true">→</span>
                            </button>
                          </div>
                        </Card3DTilt>
                      ))}
                    </div>
                  </div>

                  {/* Stacking Action Menu */}
                  <div className="flex justify-center min-w-0">
                    <StackingActionMenu
                      trigger={
                        <button type="button" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#6852EB] text-xs font-bold text-white uppercase tracking-wider shadow-[var(--shadow-violet)] whitespace-nowrap">
                          <Plus className="w-3 h-3" aria-hidden="true" />
                          Quick Menu
                        </button>
                      }
                      actions={[
                        { id: 'friends', label: 'Friends Hub', icon: <UsersIcon className="w-4 h-4" style={{ color: '#3B82F6' }} />, onClick: () => onOpenFriends?.() },
                        { id: 'achievements', label: 'Achievements', icon: <Trophy className="w-4 h-4" style={{ color: '#8B5CF6' }} />, onClick: () => {} },
                        { id: 'booktrade', label: 'Book Trade', icon: <Shield className="w-4 h-4" style={{ color: '#14B8A6' }} />, onClick: () => {} },
                        { id: 'ai-tutor', label: 'AI Tutor / Overseer', icon: <Code className="w-4 h-4" style={{ color: '#F43F5E' }} />, onClick: () => onOpenOverseer?.() },
                        { id: 'gossip', label: 'Gossip Feed', icon: <UsersIcon className="w-4 h-4" style={{ color: '#E04F8A' }} />, onClick: () => {} },
                      ]}
                    />
                  </div>
                </div>
              </SectionWipe>
              {/* Soundtrack Bento */}
              <SoundtrackBento mode={mode} className="mt-8 min-w-0" />
              {/* Reader Pass Card */}
              <ReaderPassCard
                mode={mode}
                user={user}
                readingStreak={user?.readingStreak ?? 0}
                booksRead={user?.booksCompleted?.length ?? 0}
                favoritesCount={user?.favorites?.length ?? 0}
                className="mt-8 min-w-0"
              />
            </section>
          </main>
        </div>
    </section>
  );
};
