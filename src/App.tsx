import React, { useState, useEffect, useCallback } from 'react';
import { BOOKS_DATA } from './data/books';
import { Book, IssuedBook, UserAccount, BookNote, ReadingSession } from './types';
import { useTheme } from './themes/ThemeContext';
import { Header } from './components/Header';
import { FlagshipHero } from './components/FlagshipHero';
import { DarkBentoGrid } from './components/DarkBentoGrid';
import { MountainBackground } from './components/MountainBackground';
import { PageWarp, GlowOrb, SectionWipe } from './components/CrazyTransitions';
import { SparkleTrail } from './components/SparkleTrail';
import { LightGoldenRatioLayout } from './components/LightGoldenRatioLayout';
import { MobileBentoUI } from './components/MobileBentoUI';
import { BookCard } from './components/BookCard';
import { AuthModal } from './components/AuthModal';
import { PdfReaderModal } from './components/PdfReaderModal';
import { IssuedBooksVault } from './components/IssuedBooksVault';
import { TokenDiscountPanel } from './components/TokenDiscountPanel';
import { CryptogramVault } from './components/CryptogramVault';
import { OracleModal } from './components/OracleModal';
import { AmbientSoundscape } from './components/AmbientSoundscape';
import { OracleQuizModal } from './components/OracleQuizModal';
import { CrazyQuizzesModal } from './components/CrazyQuizzesModal';
import { ReadingGoalsModal } from './components/ReadingGoalsModal';
import { NotesModal } from './components/NotesModal';
import { AchievementsModal } from './components/AchievementsModal';
import { DarkWheelModal } from './components/DarkWheelModal';
import { BossBattleModal } from './components/BossBattleModal';
import { TarotModal } from './components/TarotModal';
import { PaymentModal } from './components/PaymentModal';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { LeaderboardModal } from './components/LeaderboardModal';
import { SpeedRunQuizModal } from './components/SpeedRunQuizModal';
import { UserProfileModal } from './components/UserProfileModal';
import { FriendsHubModal } from './components/FriendsHubModal';
import { ChatPage } from './components/ChatPage';
import { NumberGuessGame } from './components/NumberGuessGame';
import { BookTradeModal } from './components/BookTradeModal';
import { AlternateEndingModal } from './components/AlternateEndingModal';
import { OverseerModal } from './components/OverseerModal';
import { GossipFeedModal } from './components/GossipFeedModal';
import { AICodingTutor } from './components/AICodingTutor';
import { Skull } from 'lucide-react';
import { ToastHost, noticeBus } from './components/ui/ToastHost';

const CATEGORIES = [
  'All Categories',
  'Mythology',
  'Gothic Horror',
  'Dark Fantasy',
  'Dark Academia',
  'Classic Mystery',
  'Sci-Fi Dystopia',
  'Cosmic Horror',
  'Cyberpunk',
  'Analytical Non-Fiction',
  'Adventure',
];

export default function App() {
  const { theme, mode, toggleMode } = useTheme();
  const [user, setUser] = useState<UserAccount | null>(null);
  const [issuedBooks, setIssuedBooks] = useState<IssuedBook[]>([]);
  const [notes, setNotes] = useState<BookNote[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [readingSessions, setReadingSessions] = useState<ReadingSession[]>([]);

  // ─── Calculate Level from XP ─────────────────────────────────────────────
  const calculateLevel = (xp: number) => {
    let level = 1;
    let xpNeeded = 100;
    while (xp >= xpNeeded) {
      level += 1;
      xpNeeded = Math.floor(100 * Math.pow(1.5, level - 1));
    }
    return { level, xpNeededForNext: xpNeeded, xpIntoCurrent: xp };
  };

  // ─── Log Reading Minutes ────────────────────────────────────────────────
  const logReadingMinutes = (bookId: string, bookTitle: string, minutes: number) => {
    if (!user) return;
    const xpEarned = Math.floor(minutes / 2) + 10;
    const session: ReadingSession = {
      id: `session-${Date.now()}`,
      bookId,
      bookTitle,
      minutes,
      date: new Date().toISOString(),
      xpEarned,
    };

    const today = new Date().toDateString();
    const lastRead = user.lastReadDate ? new Date(user.lastReadDate).toDateString() : null;
    let newStreak = user.readingStreak || 0;
    if (lastRead === today) {
    } else if (lastRead) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      if (lastRead === yesterday) {
        newStreak += 1;
      } else {
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }

    const updatedUser: UserAccount = {
      ...user,
      xp: (user.xp || 0) + xpEarned,
      level: calculateLevel((user.xp || 0) + xpEarned).level,
      readingStreak: newStreak,
      lastReadDate: new Date().toISOString(),
      lastSeen: new Date().toISOString(),
      readMinutesTotal: (user.readMinutesTotal || 0) + minutes,
    };

    setUser(updatedUser);
    localStorage.setItem(`user_${updatedUser.username}`, JSON.stringify(updatedUser));
    setReadingSessions((prev) => [session, ...prev].slice(0, 50));
  };

  const handleMarkBookComplete = async (book: Book) => {
    if (!user) return;
    if (user.booksCompleted?.includes(book.id)) return;
    const xpBonus = 300;
    const updatedUser: UserAccount = {
      ...user,
      xp: (user.xp || 0) + xpBonus,
      level: calculateLevel((user.xp || 0) + xpBonus).level,
      lastSeen: new Date().toISOString(),
      booksCompleted: [...(user.booksCompleted || []), book.id],
    };
    setUser(updatedUser);
    localStorage.setItem(`user_${updatedUser.username}`, JSON.stringify(updatedUser));
    syncUserToServer(updatedUser);
    noticeBus.push({
      type: 'success',
      message: `Book Completed — "${book.title}" (+${xpBonus} XP, Level ${updatedUser.level})`,
      ttl: 6000,
    });
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [activeTab, setActiveTab] = useState<'library' | 'vault' | 'ciphers'>('library');
  const [lastReadBook, setLastReadBook] = useState<Book | null>(null);

  // Modal States
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedPdfBook, setSelectedPdfBook] = useState<Book | null>(null);
  const [selectedOracleBook, setSelectedOracleBook] = useState<Book | null>(null);
  const [selectedPaymentBook, setSelectedPaymentBook] = useState<Book | null>(null);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isCrazyQuizzesOpen, setIsCrazyQuizzesOpen] = useState(false);
  const [isGoalsOpen, setIsGoalsOpen] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [isWheelOpen, setIsWheelOpen] = useState(false);
  const [isBossBattleOpen, setIsBossBattleOpen] = useState(false);
  const [isTarotOpen, setIsTarotOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isSpeedRunOpen, setIsSpeedRunOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);
  const [isNumberGuessOpen, setIsNumberGuessOpen] = useState(false);
  const [isCodingTutorOpen, setIsCodingTutorOpen] = useState(false);
  const [isBookTradeOpen, setIsBookTradeOpen] = useState(false);
  const [isAlternateEndingOpen, setIsAlternateEndingOpen] = useState(false);
  const [isOverseerOpen, setIsOverseerOpen] = useState(false);
  const [isGossipOpen, setIsGossipOpen] = useState(false);

  // Dedicated realtime chat page (shareable via #chat-<room> URL)
  const [isChatPage, setIsChatPage] = useState(false);

  // App Layout Frame Mode & Villain Theme
  const [isMobileFrame, setIsMobileFrame] = useState(false);
  const [isVillainMode, setIsVillainMode] = useState(false);

  // Load Active Session on mount
  useEffect(() => {
    const activeUsername = localStorage.getItem('active_gothic_user');
    if (activeUsername) {
      const savedUser = localStorage.getItem(`user_${activeUsername}`);
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          const account: UserAccount = {
            username: activeUsername,
            discountRate: parsed.discountRate ?? 1.0,
            avatar: parsed.avatar || 'raven',
            solvedCiphers: parsed.solvedCiphers || [],
            xp: parsed.xp || 150,
            level: parsed.level || 1,
            coins: parsed.coins ?? 200,
            unlockedBookIds: parsed.unlockedBookIds || [],
            rngBookDiscounts: parsed.rngBookDiscounts || {},
            quizHighScore: parsed.quizHighScore || 0,
            villainResult: parsed.villainResult || '',
            readingStreak: parsed.readingStreak || 0,
            lastReadDate: parsed.lastReadDate || null,
            lastSeen: parsed.lastSeen || null,
            readMinutesTotal: parsed.readMinutesTotal || 0,
            targetBooksYear: parsed.targetBooksYear || 12,
            targetDailyMinutes: parsed.targetDailyMinutes || 30,
            booksCompleted: parsed.booksCompleted || [],
          };
          setUser(account);
          loadIssuedBooks(account.username);
        } catch (e) {
          console.error('Error loading user session', e);
        }
      }
    }
    loadNotes();
    loadFavorites();
  }, []);

  // Hash-based routing for the shareable realtime chat page (#chat-<room>)
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#chat-')) {
        setIsChatPage(true);
      } else if (isChatPage) {
        setIsChatPage(false);
      }
    };
    onHashChange();
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [isChatPage]);

  const loadNotes = () => {
    const data = localStorage.getItem('obsidian_book_notes');
    if (data) {
      try {
        setNotes(JSON.parse(data));
      } catch {
        setNotes([]);
      }
    }
  };

  const loadFavorites = () => {
    const data = localStorage.getItem('obsidian_favorites');
    if (data) {
      try {
        setFavorites(JSON.parse(data));
      } catch {
        setFavorites([]);
      }
    }
  };

  const handleToggleFavorite = (bookId: string) => {
    const updated = favorites.includes(bookId)
      ? favorites.filter((id) => id !== bookId)
      : [...favorites, bookId];
    setFavorites(updated);
    localStorage.setItem('obsidian_favorites', JSON.stringify(updated));
  };

  const handleAddNote = (newNote: Omit<BookNote, 'id' | 'createdAt'>) => {
    const note: BookNote = {
      ...newNote,
      id: `note-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [note, ...notes];
    setNotes(updated);
    localStorage.setItem('obsidian_book_notes', JSON.stringify(updated));
  };

  const handleDeleteNote = (noteId: string) => {
    const updated = notes.filter((n) => n.id !== noteId);
    setNotes(updated);
    localStorage.setItem('obsidian_book_notes', JSON.stringify(updated));
  };

  const loadIssuedBooks = (username: string) => {
    const data = localStorage.getItem(`issuedBooks_${username}`);
    if (data) {
      try {
        setIssuedBooks(JSON.parse(data));
      } catch {
        setIssuedBooks([]);
      }
    } else {
      setIssuedBooks([]);
    }
  };

  const saveIssuedBooks = (username: string, updated: IssuedBook[]) => {
    localStorage.setItem(`issuedBooks_${username}`, JSON.stringify(updated));
    setIssuedBooks(updated);
  };

  const syncUserToServer = async (account: UserAccount) => {
    try {
      await fetch(`/api/users/${encodeURIComponent(account.username)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(account),
      });
    } catch (e) {
      console.debug('Server sync skipped:', e);
    }
  };

  const saveUserData = (account: UserAccount) => {
    setUser(account);
    localStorage.setItem(`user_${account.username}`, JSON.stringify(account));
    syncUserToServer(account);
  };

  const handleLoginSuccess = async (account: UserAccount) => {
    const now = new Date().toISOString();
    const accountWithSeen = { ...account, lastSeen: now };
    setUser(accountWithSeen);
    localStorage.setItem('active_gothic_user', account.username);
    loadIssuedBooks(account.username);
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(account.username)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          const merged = { ...data.user, lastSeen: now };
          setUser(merged);
          localStorage.setItem(`user_${account.username}`, JSON.stringify(merged));
        }
      }
    } catch (e) {
      console.debug('Server user fetch skipped:', e);
    }
    syncUserToServer(accountWithSeen);
  };

  const handleLogout = () => {
    setUser(null);
    setIssuedBooks([]);
    localStorage.removeItem('active_gothic_user');
  };

  const handleAddCoins = (amount: number, _reason?: string) => {
    if (!user) return;
    const currentCoins = user.coins ?? 200;
    const updated = {
      ...user,
      coins: currentCoins + amount,
    };
    saveUserData(updated);
  };

  const handleDeductCoins = (amount: number): boolean => {
    if (!user) {
      setIsAuthOpen(true);
      return false;
    }
    const currentCoins = user.coins ?? 200;
    if (currentCoins < amount) {
      noticeBus.push({
        type: 'error',
        message: `Insufficient Obsidian Coins — you have ${currentCoins}, need ${amount}. Earn more by reading or completing quests.`,
        actionLabel: 'Earn Coins',
        onAction: () => setIsCrazyQuizzesOpen(true),
        ttl: 7000,
      });
      return false;
    }
    const updated = {
      ...user,
      coins: currentCoins - amount,
    };
    saveUserData(updated);
    return true;
  };

  const handleUnlockWithCoins = (book: Book, cost: number) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    const currentUnlocked = user.unlockedBookIds || [];
    if (currentUnlocked.includes(book.id)) {
      noticeBus.push({
        type: 'info',
        message: `"${book.title}" is already unlocked in your library.`,
        ttl: 5000,
      });
      return;
    }
    const currentCoins = user.coins ?? 200;
    if (currentCoins < cost) {
      noticeBus.push({
        type: 'error',
        message: `Insufficient Obsidian Coins — you have ${currentCoins}, unlocking "${book.title}" costs ${cost}.`,
        actionLabel: 'Earn Coins',
        onAction: () => setIsCrazyQuizzesOpen(true),
        ttl: 7000,
      });
      return;
    }

    const updatedUnlocked = [...currentUnlocked, book.id];
    const updatedUser = {
      ...user,
      coins: currentCoins - cost,
      unlockedBookIds: updatedUnlocked,
    };
    saveUserData(updatedUser);
    noticeBus.push({
      type: 'success',
      message: `Unlocked "${book.title}" for ${cost} Obsidian Coins — opening Reader.`,
      actionLabel: 'Open Reader',
      onAction: () => setSelectedPdfBook(book),
      ttl: 6000,
    });
  };

  const handlePaymentSuccess = (book: Book, amountPaid: number, method: string) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    const currentUnlocked = user.unlockedBookIds || [];
    const updatedUnlocked = currentUnlocked.includes(book.id)
      ? currentUnlocked
      : [...currentUnlocked, book.id];

    const updatedUser = {
      ...user,
      unlockedBookIds: updatedUnlocked,
      xp: (user.xp || 0) + 200,
    };
    saveUserData(updatedUser);

    const due = new Date();
    due.setDate(due.getDate() + 30);
    const newIssue: IssuedBook = {
      bookId: book.id,
      title: book.title,
      dueDate: due.toISOString(),
      issuedAt: new Date().toISOString(),
    };
    const updatedIssued = [newIssue, ...issuedBooks.filter((b) => b.title !== book.title)];
    saveIssuedBooks(user.username, updatedIssued);

    setSelectedPaymentBook(null);
    setSelectedPdfBook(book);
    noticeBus.push({
      type: 'success',
      message: `Checkout complete — "${book.title}" issued to your vault (${method}).`,
      actionLabel: 'Open Reader',
      onAction: () => setSelectedPdfBook(book),
      ttl: 6000,
    });
  };

  const handleUpdateUserStats = (xpGain: number, quizScore?: number, villainResult?: string) => {
    if (!user) return;
    const newXp = (user.xp || 0) + xpGain;
    const coinBonus = Math.round(xpGain / 2);
    const newCoins = (user.coins ?? 200) + coinBonus;
    const newHigh = Math.max(user.quizHighScore || 0, quizScore || 0);
    const newVillain = villainResult || user.villainResult || '';
    const updated = {
      ...user,
      xp: newXp,
      coins: newCoins,
      quizHighScore: newHigh,
      villainResult: newVillain,
    };
    saveUserData(updated);
  };

  const handleUpdateGoals = (targetBooksYear: number, targetDailyMinutes: number, addedReadMinutes: number) => {
    if (!user) return;
    const coinBonus = addedReadMinutes > 0 ? 50 : 0;
    const updated = {
      ...user,
      targetBooksYear,
      targetDailyMinutes,
      readMinutesTotal: (user.readMinutesTotal || 0) + addedReadMinutes,
      xp: (user.xp || 0) + (addedReadMinutes > 0 ? 75 : 0),
      coins: (user.coins ?? 200) + coinBonus,
    };
    saveUserData(updated);
  };

  const handleIssueBook = (book: Book) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }

    if (issuedBooks.some((b) => b.title === book.title)) {
      noticeBus.push({
        type: 'info',
        message: `The tome "${book.title}" is already in your issued vault.`,
        ttl: 5000,
      });
      return;
    }

    if (book.premium && user.discountRate === 1.0) {
      noticeBus.push({
        type: 'error',
        message: `This manuscript requires a Premium Vault Token (e.g. 13082012, Lovely69, FREE100, RAVEN1845). Submit a token in the Token Desk to unlock Premium books.`,
        actionLabel: 'Open Token Desk',
        onAction: () => setActiveTab('library'),
        ttl: 8000,
      });
      return;
    }

    const due = new Date();
    due.setDate(due.getDate() + 14);

    const newIssue: IssuedBook = {
      bookId: book.id,
      title: book.title,
      dueDate: due.toISOString(),
      issuedAt: new Date().toISOString(),
    };

    const updated = [newIssue, ...issuedBooks];
    saveIssuedBooks(user.username, updated);

    handleUpdateUserStats(50);

    const calculatedPrice = (book.price * user.discountRate).toFixed(2);
    noticeBus.push({
      type: 'success',
      message: `Issued "${book.title}" for ₹${calculatedPrice}. Due ${due.toLocaleDateString()} — opening Reader.`,
      actionLabel: 'Open Reader',
      onAction: () => setSelectedPdfBook(book),
      ttl: 7000,
    });

    setSelectedPdfBook(book);
  };

  const handleReturnBook = (title: string) => {
    if (!user) return;

    const item = issuedBooks.find((b) => b.title === title);
    if (!item) return;

    const today = new Date();
    const due = new Date(item.dueDate);
    let penaltyMsg = '';

    if (today > due) {
      const diffDays = Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
      const penalty = diffDays * 100;
      penaltyMsg = ` Overdue by ${diffDays} day(s). Penalty accrued: ₹${penalty}.`;
    }

    const updated = issuedBooks.filter((b) => b.title !== title);
    saveIssuedBooks(user.username, updated);

    noticeBus.push({
      type: 'success',
      message: `Returned "${title}".${penaltyMsg}`,
      ttl: 6000,
    });
  };

  const handleApplyTokenSuccess = (newRate: number, tokenName: string) => {
    if (user) {
      const updatedUser = { ...user, discountRate: newRate, xp: (user.xp || 0) + 100 };
      saveUserData(updatedUser);
      noticeBus.push({
        type: 'success',
        message: `Token "${tokenName}" applied — ${Math.round((1 - newRate) * 100)}% off your vault.`,
        ttl: 6000,
      });
    }
  };

  const handleApplyRngDiscountSuccess = (targetBook: Book, newRate: number, _tokenName: string) => {
    if (!user) return;
    const currentRngMap = user.rngBookDiscounts || {};
    const updatedMap = {
      ...currentRngMap,
      [targetBook.id]: newRate,
    };
    const updatedUser = {
      ...user,
      rngBookDiscounts: updatedMap,
      xp: (user.xp || 0) + 75,
    };
    saveUserData(updatedUser);
  };

  // Filter books list
  const filteredBooks = BOOKS_DATA.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All Categories' || b.category === selectedCategory;

    const matchesFavorites = !showFavoritesOnly || favorites.includes(b.id);

    return matchesSearch && matchesCategory && matchesFavorites;
  });

  const handleScrollToCatalog = useCallback(() => {
    setActiveTab('library');
  }, [setActiveTab]);

  const handleContinueReading = useCallback((book: Book | null) => {
    const target = lastReadBook || book || (BOOKS_DATA.length > 0 ? BOOKS_DATA[0] : null);
    if (target) {
      setSelectedPdfBook(target);
    }
  }, [lastReadBook]);

  const handleUnlockBookDirect = (bookId: string, bookTitle: string) => {
    if (!user) return;
    const currentUnlocked = user.unlockedBookIds || [];
    if (!currentUnlocked.includes(bookId)) {
      const updatedUnlocked = [...currentUnlocked, bookId];
      saveUserData({
        ...user,
        unlockedBookIds: updatedUnlocked,
        xp: (user.xp || 0) + 300,
      });
      noticeBus.push({
        type: 'success',
        message: `Congratulations! You won and unlocked the Exotic Tome "${bookTitle}" for FREE!`,
        ttl: 7000,
      });
    } else {
      handleAddCoins(1000, 'Exotic Wheel duplicate refund');
      handleUpdateUserStats(500);
      noticeBus.push({
        type: 'success',
        message: `You already own "${bookTitle}"! Refunded 1000 Obsidian Coins + 500 XP bonus!`,
        ttl: 7000,
      });
    }
  };

  const handleApplyRngCodeDirect = (code: string, discountRate: number, targetBookId?: string) => {
    if (!user) return;
    if (code === 'DRACO_666' || code === 'DARKNESS_OVERLORD') {
      saveUserData({
        ...user,
        discountRate: 0.0,
        xp: (user.xp || 0) + 200,
      });
      noticeBus.push({
        type: 'success',
        message: `Claimed Secret Token "${code}"! Granted 100% FREE VIP Access to all books!`,
        ttl: 7000,
      });
    } else {
      const newRate = Math.min(user.discountRate, discountRate);
      saveUserData({
        ...user,
        discountRate: newRate,
        xp: (user.xp || 0) + 150,
      });
      noticeBus.push({
        type: 'success',
        message: `Claimed RNG Discount Code "${code}" (${Math.round((1 - newRate) * 100)}% OFF)! Applied to your profile!`,
        ttl: 7000,
      });
    }
  };

  return (
    <ToastHost>
      <PageWarp>
        <MountainBackground />
        <GlowOrb />
        <SparkleTrail />
        {/* Page entrance wipe */}
        <div className="page-wipe" aria-hidden="true" />
        <div
          className="min-h-screen font-ui antialiased flex flex-col justify-between relative scroll-stretch"
          style={{
            color: isVillainMode ? 'var(--status-error)' : 'var(--bento-text-primary)',
          }}
        >
          {/* Skip link for keyboard users */}
          <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] surface p-2 text-meta">
            Skip to main content
          </a>

          {/* Container Wrapper for App Frame Mode */}
          <div
            className={isMobileFrame ? 'max-w-md mx-auto my-6 surface overflow-hidden shadow-[var(--shadow-floating)] min-h-[840px] relative border border-[var(--border-hairline)]' : 'w-full min-w-0'}
            style={{
              borderColor: isVillainMode ? 'var(--status-error)' : 'var(--border-hairline)',
            }}
          >
          {/* Header */}
          <Header
            user={user}
            mode={mode}
            toggleMode={toggleMode}
            onOpenAuth={() => setIsAuthOpen(true)}
            onLogout={handleLogout}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            categories={CATEGORIES}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            issuedCount={issuedBooks.length}
            isMobileFrame={isMobileFrame}
            setIsMobileFrame={setIsMobileFrame}
            onOpenQuiz={() => setIsQuizOpen(true)}
            onOpenCrazyQuizzes={() => setIsCrazyQuizzesOpen(true)}
            onOpenGoals={() => setIsGoalsOpen(true)}
            onOpenNotes={() => setIsNotesOpen(true)}
            onOpenAchievements={() => setIsAchievementsOpen(true)}
            onOpenWheel={() => setIsWheelOpen(true)}
            onOpenTarot={() => setIsTarotOpen(true)}
            onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
            onOpenSpeedRun={() => setIsSpeedRunOpen(true)}
            onOpenProfile={() => setIsProfileOpen(true)}
            onOpenFriends={() => setIsFriendsOpen(true)}
            showFavoritesOnly={showFavoritesOnly}
            setShowFavoritesOnly={setShowFavoritesOnly}
            isVillainMode={isVillainMode}
            setIsVillainMode={setIsVillainMode}
            onOpenNumberGuess={() => setIsNumberGuessOpen(true)}
            onOpenCodingTutor={() => setIsCodingTutorOpen(true)}
            onOpenBookTrade={() => setIsBookTradeOpen(true)}
            onOpenAlternateEnding={() => setIsAlternateEndingOpen(true)}
            onOpenOverseer={() => setIsOverseerOpen(true)}
            onOpenGossip={() => setIsGossipOpen(true)}
            onOpenBossBattle={() => setIsBossBattleOpen(true)}
          />

          {/* VILLAIN MODE TICKER BANNER — "Crimson Proscription" (gothic only) */}
          {isVillainMode && (
            <div
              className="border border-[var(--status-error)] bg-[var(--status-error-soft)] py-3 px-4 text-center overflow-hidden"
              role="status"
              aria-live="polite"
            >
              <div className="flex items-center justify-center gap-2.5 text-meta font-mono text-[var(--status-error)] uppercase tracking-wider">
                <Skull className="w-4 h-4" aria-hidden="true" />
                <span>VILLAIN MODE ACTIVE:</span>
                <span className="text-[var(--accent-secondary-strong)]">Use secret tokens <code className="bg-[var(--bg-recessed)] px-2 py-0.5 border border-[var(--status-error)] rounded">DRACO_666</code> or <code className="bg-[var(--bg-recessed)] px-2 py-0.5 border border-[var(--status-error)] rounded">DARKNESS_OVERLORD</code> for 100% free privileges.</span>
              </div>
            </div>
          )}

          {/* Main Body View */}
          <main id="main-content" className="w-full min-w-0 pb-16 overflow-x-hidden">
            {isChatPage ? (
              <ChatPage
                user={user}
                onBackToLibrary={() => {
                  setIsChatPage(false);
                  window.location.hash = '';
                  setActiveTab('library');
                }}
              />
            ) : (
              <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-8 min-w-0 overflow-x-hidden">
                {/* ── HOME / HERO SECTION (always shown on Library tab) ── */}
                {activeTab === 'library' && (
                  <FlagshipHero
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    mode={mode}
                    toggleMode={toggleMode}
                    user={user ? { username: user.username, avatar: user.avatar } : null}
                    onOpenProfile={() => setIsProfileOpen(true)}
                    onOpenFriends={() => setIsFriendsOpen(true)}
                    onOpenOverseer={() => setIsOverseerOpen(true)}
                    onOpenAuth={() => setIsAuthOpen(true)}
                    onScrollToCatalog={handleScrollToCatalog}
                    onContinueReading={handleContinueReading}
                    featuredBook={BOOKS_DATA.length > 0 ? BOOKS_DATA[0] : null}
                  />
                )}

                {/* Section wave divider between hero and discovery */}
                {activeTab === 'library' && (
                  <SectionWipe className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-2">
                    <div className="h-24" />
                  </SectionWipe>
                )}

                {/* ── BOOKS & DISCOVERY SECTION ── */}
                {activeTab === 'library' && (
                  <>
                    {/* Token Discount Panel (kept) */}
                    <TokenDiscountPanel
                      user={user}
                      onApplyTokenSuccess={handleApplyTokenSuccess}
                      onApplyRngDiscountSuccess={handleApplyRngDiscountSuccess}
                      onOpenAuth={() => setIsAuthOpen(true)}
                      onDeductCoins={handleDeductCoins}
                      allBooks={BOOKS_DATA}
                    />

                    {mode === 'dark' && window.innerWidth >= 1024 ? (
                      <DarkBentoGrid
                        books={filteredBooks}
                        user={user}
                        issuedBooks={issuedBooks}
                        favorites={favorites}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        selectedCategory={selectedCategory}
                        setSelectedCategory={setSelectedCategory}
                        categories={CATEGORIES}
                        showFavoritesOnly={showFavoritesOnly}
                        setShowFavoritesOnly={setShowFavoritesOnly}
                        onToggleFavorite={handleToggleFavorite}
                        onIssue={handleIssueBook}
                        onReturn={handleReturnBook}
                        onReadPdf={(b) => { setLastReadBook(b); setSelectedPdfBook(b); }}
                        onOpenOracle={(b) => setSelectedOracleBook(b)}
                        onUnlockWithCoins={handleUnlockWithCoins}
                        onBuyWithRealMoney={(b) => setSelectedPaymentBook(b)}
                        onScrollToCatalog={handleScrollToCatalog}
                      />
                    ) : mode === 'light' && window.innerWidth >= 1024 ? (
                      <LightGoldenRatioLayout
                        books={filteredBooks}
                        user={user}
                        issuedBooks={issuedBooks}
                        favorites={favorites}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        selectedCategory={selectedCategory}
                        setSelectedCategory={setSelectedCategory}
                        categories={CATEGORIES}
                        showFavoritesOnly={showFavoritesOnly}
                        setShowFavoritesOnly={setShowFavoritesOnly}
                        onToggleFavorite={handleToggleFavorite}
                        onIssue={handleIssueBook}
                        onReturn={handleReturnBook}
                        onReadPdf={(b) => { setLastReadBook(b); setSelectedPdfBook(b); }}
                        onOpenOracle={(b) => setSelectedOracleBook(b)}
                        onUnlockWithCoins={handleUnlockWithCoins}
                        onBuyWithRealMoney={(b) => setSelectedPaymentBook(b)}
                        onScrollToCatalog={handleScrollToCatalog}
                      />
                    ) : (
                      <MobileBentoUI
                        books={filteredBooks}
                        user={user}
                        issuedBooks={issuedBooks}
                        favorites={favorites}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        selectedCategory={selectedCategory}
                        setSelectedCategory={setSelectedCategory}
                        categories={CATEGORIES}
                        showFavoritesOnly={showFavoritesOnly}
                        setShowFavoritesOnly={setShowFavoritesOnly}
                        onToggleFavorite={handleToggleFavorite}
                        onIssue={handleIssueBook}
                        onReturn={handleReturnBook}
                        onReadPdf={(b) => { setLastReadBook(b); setSelectedPdfBook(b); }}
                        onOpenOracle={(b) => setSelectedOracleBook(b)}
                        onUnlockWithCoins={handleUnlockWithCoins}
                        onBuyWithRealMoney={(b) => setSelectedPaymentBook(b)}
                        mode={mode}
                        toggleMode={toggleMode}
                        onOpenProfile={() => setIsProfileOpen(true)}
                        onOpenFriends={() => setIsFriendsOpen(true)}
                        onOpenOverseer={() => setIsOverseerOpen(true)}
                        onOpenAuth={() => setIsAuthOpen(true)}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                      />
                    )}
                  </>
                )}

                {activeTab === 'vault' && (
                  <IssuedBooksVault
                    issuedBooks={issuedBooks}
                    allBooks={BOOKS_DATA}
                    user={user}
                    onReturnBook={handleReturnBook}
                    onReadPdf={(b) => setSelectedPdfBook(b)}
                    onOpenAuth={() => setIsAuthOpen(true)}
                  />
                )}

                {activeTab === 'ciphers' && (
                  <CryptogramVault
                    user={user}
                    onApplyTokenSuccess={handleApplyTokenSuccess}
                    onOpenAuth={() => setIsAuthOpen(true)}
                    onAwardCoins={(amt) => handleAddCoins(amt, 'Cryptogram Cipher Deciphered')}
                  />
                )}
              </div>
            )}
          </main>
        </div>

        {/* Footer */}
        <footer className="surface border-t border-[var(--border-hairline)] py-6 px-4">
          <div className="w-full max-w-[1440px] mx-auto text-center space-y-1.5">
            <p className="font-display text-title-sm text-[var(--text-secondary)] italic">
              {theme.brandTitle} • Built for Analytical &amp; Creative Minds
            </p>
            <p className="font-mono text-meta text-[var(--text-muted)] leading-none">
              Smart Library App with Rarity Ranks, Real-Money Direct Checkout, PDF Reader, Boss Battles &amp; Wheel of Fate
            </p>
          </div>
        </footer>

        {/* Ambient Gothic Soundboard */}
        <AmbientSoundscape />

        {/* Modals */}
        <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} onLoginSuccess={handleLoginSuccess} />

        <PdfReaderModal
          book={selectedPdfBook}
          user={user}
          onClose={() => setSelectedPdfBook(null)}
          onOpenOracle={(b) => {
            setSelectedPdfBook(null);
            setSelectedOracleBook(b);
          }}
        />

        <OracleModal book={selectedOracleBook} onClose={() => setSelectedOracleBook(null)} />

        <OracleQuizModal
          isOpen={isQuizOpen}
          onClose={() => setIsQuizOpen(false)}
          onSelectBook={(book) => setSelectedPdfBook(book)}
          user={user}
        />

        <CrazyQuizzesModal
          isOpen={isCrazyQuizzesOpen}
          onClose={() => setIsCrazyQuizzesOpen(false)}
          user={user}
          onUpdateUserStats={handleUpdateUserStats}
        />

        <ReadingGoalsModal
          isOpen={isGoalsOpen}
          onClose={() => setIsGoalsOpen(false)}
          user={user}
          issuedCount={issuedBooks.length}
          onUpdateGoals={handleUpdateGoals}
        />

        <NotesModal
          isOpen={isNotesOpen}
          onClose={() => setIsNotesOpen(false)}
          notes={notes}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
        />

        <AchievementsModal
          isOpen={isAchievementsOpen}
          onClose={() => setIsAchievementsOpen(false)}
          user={user}
          issuedBooks={issuedBooks}
          notes={notes}
        />

        <DarkWheelModal
          isOpen={isWheelOpen}
          onClose={() => setIsWheelOpen(false)}
          user={user}
          allBooks={BOOKS_DATA}
          onDeductCoins={handleDeductCoins}
          onUnlockBookDirect={handleUnlockBookDirect}
          onApplyRngCodeDirect={handleApplyRngCodeDirect}
          onClaimReward={(type, val) => {
            if (type === 'coins') handleAddCoins(Number(val), 'Won on Wheel of Fate');
            if (type === 'xp') handleUpdateUserStats(Number(val));
            if (type === 'token')
              noticeBus.push({
                type: 'success',
                message: `Claimed Secret Token "${val}"! Applied to your vault profile!`,
                ttl: 7000,
              });
          }}
        />

        <TarotModal isOpen={isTarotOpen} onClose={() => setIsTarotOpen(false)} user={user} />

        <PaymentModal
          book={selectedPaymentBook}
          user={user}
          onClose={() => setSelectedPaymentBook(null)}
          onPaymentSuccess={handlePaymentSuccess}
        />

        <LeaderboardModal
          isOpen={isLeaderboardOpen}
          onClose={() => setIsLeaderboardOpen(false)}
          currentUser={user?.username || null}
          currentXp={user?.xp || 0}
          currentCoins={user?.coins ?? 200}
          currentQuizScore={user?.quizHighScore || 0}
        />

        <SpeedRunQuizModal
          isOpen={isSpeedRunOpen}
          onClose={() => setIsSpeedRunOpen(false)}
          onAddCoins={(amt) => handleAddCoins(amt, 'Speed Run Quiz Reward')}
        />

        <UserProfileModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          user={user}
          onSaveProfile={saveUserData}
          unlockedCount={user?.unlockedBookIds?.length || 0}
        />

        <NumberGuessGame
          isOpen={isNumberGuessOpen}
          onClose={() => setIsNumberGuessOpen(false)}
          user={user}
          onAddCoins={handleAddCoins}
          onUpdateUserStats={(xp) => handleUpdateUserStats(xp)}
          onOpenAuth={() => setIsAuthOpen(true)}
        />

        <AICodingTutor isOpen={isCodingTutorOpen} onClose={() => setIsCodingTutorOpen(false)} />

        <FriendsHubModal
          isOpen={isFriendsOpen}
          onClose={() => setIsFriendsOpen(false)}
          user={user}
          allBooks={BOOKS_DATA}
          onAddCoins={handleAddCoins}
          onUpdateUserStats={handleUpdateUserStats}
          onUnlockBookDirect={handleUnlockBookDirect}
        />

        <BookTradeModal
          isOpen={isBookTradeOpen}
          onClose={() => setIsBookTradeOpen(false)}
          user={user}
          allBooks={BOOKS_DATA}
          onAddCoins={handleAddCoins}
          onUpdateUserStats={handleUpdateUserStats}
        />

        <AlternateEndingModal
          isOpen={isAlternateEndingOpen}
          onClose={() => setIsAlternateEndingOpen(false)}
          user={user}
          allBooks={BOOKS_DATA}
        />

        <OverseerModal
          isOpen={isOverseerOpen}
          onClose={() => setIsOverseerOpen(false)}
          user={user}
        />

        <GossipFeedModal
          isOpen={isGossipOpen}
          onClose={() => setIsGossipOpen(false)}
          user={user}
        />

        <BossBattleModal
          isOpen={isBossBattleOpen}
          onClose={() => setIsBossBattleOpen(false)}
          user={user}
          allBooks={BOOKS_DATA}
          onAddCoins={handleAddCoins}
          onUpdateUserStats={handleUpdateUserStats}
        />

        {/* Theme Switcher Floating Picker */}
        <ThemeSwitcher />
      </div>
      </PageWarp>
    </ToastHost>
  );
}
