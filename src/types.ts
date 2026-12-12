export type BookCategory = 
  | 'Gothic Horror' 
  | 'Dark Fantasy' 
  | 'Dark Academia' 
  | 'Mythology'
  | 'Classic Mystery' 
  | 'Sci-Fi Dystopia' 
  | 'Analytical Non-Fiction' 
  | 'Adventure'
  | 'Cosmic Horror'
  | 'Cyberpunk';

export type BookRarity = 'Common' | 'Rare' | 'Epic' | 'Mythic' | 'Exotic';

export interface Book {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  price: number;
  rarity?: BookRarity;
  premium: boolean;
  image: string;
  pdfUrl: string;
  description: string;
  pageCount: number;
  isbn: string;
  analyticalPrompt: string;
  sampleExcerpt: string;
  rating: number;
}

export interface IssuedBook {
  bookId: string;
  title: string;
  dueDate: string; // ISO date string
  issuedAt: string;
}

export interface UserAccount {
  username: string;
  discountRate: number; // 1.0 = no discount, 0.32 = 68% off, etc.
  avatar: 'raven' | 'gargoyle' | 'phantom' | 'alchemist' | 'vampire' | 'dragon' | 'wizard' | 'cyberpunk';
  solvedCiphers: string[];
  favorites?: string[];
  xp?: number;
  level?: number;
  quizHighScore?: number;
  villainResult?: string;
  coins?: number;
  unlockedBookIds?: string[];
  rngBookDiscounts?: Record<string, number>;
  readingStreak?: number;
  lastReadDate?: string;
  lastSeen?: string;
  readMinutesTotal?: number;
  targetBooksYear?: number;
  targetDailyMinutes?: number;
  booksCompleted?: string[];
  upgrades?: {
    xpMultiplier?: number; // e.g. 2.0
    coinMagnet?: number; // e.g. 1.25
    wheelLuckBonus?: number; // e.g. 1.5
    speedReader?: boolean;
    leaderboardBoost?: boolean;
  };
  inventory?: {
    giftItems?: string[];
    activeTitles?: string[];
    passes?: number;
  };
  title?: string;
  googleAccount?: {
    email: string;
    name: string;
    avatarUrl: string;
    connectedAt: string;
  };
}

export interface ReadingSession {
  id: string;
  bookId: string;
  bookTitle: string;
  minutes: number;
  date: string;
  xpEarned: number;
}

export interface BossBattle {
  id: string;
  bookId: string;
  bookTitle: string;
  bossName: string;
  bossHp: number;
  playerHp: number;
  requiredPages: number;
  pagesRead: number;
  rewardToken: string;
  rewardCoins: number;
  status: 'active' | 'won' | 'lost';
  createdAt: string;
}

export interface StoreItem {
  id: string;
  name: string;
  category: 'gift' | 'upgrade' | 'title' | 'chest';
  description: string;
  icon: string;
  priceCoins: number;
  priceXp: number;
  priceRealMoney: number; // in INR ₹
  badge?: string;
}

export interface ReadingGoalStats {
  targetBooksYear: number;
  targetDailyMinutes: number;
  readMinutesTotal: number;
  streakDays: number;
  completedBookIds: string[];
}

export interface BookNote {
  id: string;
  bookId: string;
  chapter: string;
  content: string;
  createdAt: string;
}

export type ChallengeType = 'cipher' | 'anagram';

export interface CipherChallenge {
  id: string;
  title: string;
  quote: string;
  encrypted: string;
  hint: string;
  rewardToken: string;
  discountRate: number;
  unlocked: boolean;
  type?: ChallengeType;
}

export interface OracleAnalysisRequest {
  bookTitle: string;
  author: string;
  queryType: 'analytical_breakdown' | 'creative_sequel' | 'gothic_symbolism' | 'custom_question';
  userQuery?: string;
}

export interface OracleAnalysisResponse {
  analysis: string;
  keyThemes: string[];
  analyticalPrompt: string;
  gothicQuote: string;
}

export interface TriviaQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category?: 'class_9_10' | 'class_11_12' | 'gk_general' | 'literary';
  categoryLabel?: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: string;
  category?: string;
}

export interface Friend {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline';
  activity: string;
  title: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  avatar: string;
  text: string;
  timestamp: string;
  isCurrentUser: boolean;
  bookTitle?: string;
}

export interface SharedBook {
  id: string;
  sender: string;
  bookId: string;
  bookTitle: string;
  message: string;
  sentAt: string;
}

export interface BookTrade {
  id: string;
  from: string;
  to: string;
  bookId: string;
  bookTitle: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
  createdAt: string;
}

export interface AlternateEnding {
  id: string;
  bookId: string;
  bookTitle: string;
  author: string;
  endingText: string;
  createdAt: string;
  likes: number;
}

export interface GossipPost {
  id: string;
  author: string;
  authorAvatar: string;
  content: string;
  image?: string;
  likes: string[]; // usernames who liked
  comments: GossipComment[];
  createdAt: string;
}

export interface GossipComment {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

