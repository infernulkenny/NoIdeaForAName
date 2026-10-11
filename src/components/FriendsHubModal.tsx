import React, { useState, useEffect, useRef } from 'react';
import { UserAccount, Book, Friend, ChatMessage, SharedBook } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { MessageSquare, Users, Gift, Send, UserPlus, CheckCircle2, X, Sparkles, BookOpen, Heart, Search, Share2 } from 'lucide-react';

interface FriendsHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  allBooks: Book[];
  onAddCoins?: (amount: number) => void;
  onUpdateUserStats?: (xpGain: number) => void;
  onUnlockBookDirect?: (bookId: string, bookTitle: string) => void;
}

const INITIAL_FRIENDS: Friend[] = [
  { id: 'f1', name: 'PixelWitch', avatar: '🧙‍♀️', status: 'online', activity: 'Reading Dracula', title: 'Arcane Diviner' },
  { id: 'f2', name: 'DragonSlayer99', avatar: '🐉', status: 'online', activity: 'Boss Battle Arena', title: 'Dragon Archmage' },
  { id: 'f3', name: 'NeonPhantom', avatar: '👻', status: 'online', activity: 'Solving Cryptograms', title: 'Phantom Cipher' },
  { id: 'f4', name: 'CyberRaven', avatar: '🐦‍⬛', status: 'offline', activity: 'Offline 2h ago', title: 'Shadow Archmage' },
  { id: 'f5', name: 'StarForge', avatar: '⭐', status: 'online', activity: 'Reading Frankenstein', title: 'Cosmic Scholar' },
];

const INITIAL_CHAT: ChatMessage[] = [
  { id: 'm1', sender: 'PixelWitch', avatar: '🧙‍♀️', text: 'Hey fellow scholars! Anyone solved the new Cryptogram cipher?', timestamp: '10:42 AM', isCurrentUser: false },
  { id: 'm2', sender: 'DragonSlayer99', avatar: '🐉', text: 'Yeah! Used code DRACO_666 on the wheel and got +500 Coins jackpot! 🪙🔥', timestamp: '10:44 AM', isCurrentUser: false },
  { id: 'm3', sender: 'NeonPhantom', avatar: '👻', text: 'Just finished reading Poe\'s Tales of Mystery. The Raven is incredible!', timestamp: '10:45 AM', isCurrentUser: false, bookTitle: 'Tales of Mystery and Imagination' },
];

const INITIAL_SHARED_BOOKS: SharedBook[] = [
  { id: 'sb1', sender: 'PixelWitch', bookId: 'stoker-dracula', bookTitle: 'Dracula', message: 'Enjoy this gothic horror classic! Happy reading! 🦇', sentAt: 'Today' },
  { id: 'sb2', sender: 'DragonSlayer99', bookId: 'shelley-frankenstein', bookTitle: 'Frankenstein', message: 'Check out this epic masterpiece!', sentAt: 'Yesterday' },
];

const NPC_RESPONSES = [
  'That’s an awesome pick! Frankenstein is pure gothic perfection! ⚡',
  'Nice! You should spin the Exotic Books wheel for 1000 coins next! 🎡',
  'Totally agree! Reading goals are so satisfying to complete! 📚✨',
  'Welcome to the Scholar Lounge! Let’s keep climbing the Leaderboard! 🏆',
  'Did you try the Speed Run quiz yet? High scores give tons of XP! ⚡',
];

export const FriendsHubModal: React.FC<FriendsHubModalProps> = ({
  isOpen,
  onClose,
  user,
  allBooks,
  onAddCoins,
  onUpdateUserStats,
  onUnlockBookDirect,
}) => {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<'chat' | 'friends' | 'shared'>('chat');

  // Friends & Search
  const [friendsList, setFriendsList] = useState<Friend[]>(INITIAL_FRIENDS);
  const [addFriendInput, setAddFriendInput] = useState('');
  const [friendSuccessMsg, setFriendSuccessMsg] = useState<string | null>(null);

  // Chat Room
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT);
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Book Sharing
  const [sharedBooks, setSharedBooks] = useState<SharedBook[]>(INITIAL_SHARED_BOOKS);
  const [selectedFriendForGift, setSelectedFriendForGift] = useState<string>('PixelWitch');
  const [selectedBookForGift, setSelectedBookForGift] = useState<string>(allBooks[0]?.id || 'shelley-frankenstein');
  const [giftNote, setGiftNote] = useState('Hope you enjoy reading this tome!');
  const [giftSuccessMsg, setGiftSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  if (!isOpen) return null;

  // Send Chat Message
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: user?.username || 'Scholar',
      avatar: user?.avatar === 'gargoyle' ? '🗿' : user?.avatar === 'phantom' ? '👻' : user?.avatar === 'dragon' ? '🐉' : '🐦‍⬛',
      text: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isCurrentUser: true,
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');

    // Simulate random NPC response after 1.5s
    setTimeout(() => {
      const randomFriend = friendsList[Math.floor(Math.random() * friendsList.length)];
      const randomResponse = NPC_RESPONSES[Math.floor(Math.random() * NPC_RESPONSES.length)];
      const npcMsg: ChatMessage = {
        id: `msg-npc-${Date.now()}`,
        sender: randomFriend.name,
        avatar: randomFriend.avatar,
        text: randomResponse,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isCurrentUser: false,
      };
      setMessages((prev) => [...prev, npcMsg]);
    }, 1500);
  };

  // Add New Friend
  const handleAddFriend = () => {
    if (!addFriendInput.trim()) return;
    const name = addFriendInput.trim();
    if (friendsList.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
      setFriendSuccessMsg(`⚠️ ${name} is already in your friends list!`);
      return;
    }
    const newFriend: Friend = {
      id: `f-${Date.now()}`,
      name,
      avatar: '📜',
      status: 'online',
      activity: 'Browsing Athenaeum',
      title: 'New Scholar Friend',
    };
    setFriendsList([newFriend, ...friendsList]);
    setAddFriendInput('');
    setFriendSuccessMsg(`🎉 Added ${name} as a friend! (+50 XP)`);
    if (onUpdateUserStats) onUpdateUserStats(50);
    setTimeout(() => setFriendSuccessMsg(null), 3000);
  };

  // Share / Gift Book to Friend
  const handleSendBookGift = () => {
    const targetBook = allBooks.find((b) => b.id === selectedBookForGift);
    if (!targetBook) return;

    const newGift: SharedBook = {
      id: `sb-${Date.now()}`,
      sender: user?.username || 'You',
      bookId: targetBook.id,
      bookTitle: targetBook.title,
      message: giftNote,
      sentAt: 'Just Now',
    };

    setSharedBooks([newGift, ...sharedBooks]);
    setGiftSuccessMsg(`🎉 Successfully gifted "${targetBook.title}" to ${selectedFriendForGift}! (+100 XP & +50 Coins)`);

    if (onUpdateUserStats) onUpdateUserStats(100);
    if (onAddCoins) onAddCoins(50);

    setTimeout(() => setGiftSuccessMsg(null), 3500);
  };

  // Claim Gifted Book
  const handleClaimSharedBook = (sb: SharedBook) => {
    if (onUnlockBookDirect) {
      onUnlockBookDirect(sb.bookId, sb.bookTitle);
    }
    setSharedBooks((prev) => prev.filter((item) => item.id !== sb.id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in">
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-2xl border-2 p-6 shadow-2xl space-y-4"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.bgHeader}, ${theme.colors.bgBase})`,
          borderColor: theme.colors.primary,
          boxShadow: `0 0 40px ${theme.colors.accentGlow}`,
          color: theme.colors.textPrimary,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: `${theme.colors.primary}40` }}>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl flex items-center justify-center border" style={{ background: `${theme.colors.primary}20`, borderColor: theme.colors.primary }}>
              <Users className="w-6 h-6" style={{ color: theme.colors.primary }} />
            </div>
            <div>
              <h3 className="font-cinzel text-xl font-bold tracking-wide flex items-center gap-2" style={{ color: theme.colors.textPrimary }}>
                Scholar Lounge & Friends Hub 🤝
              </h3>
              <p className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                Live chat, friend network & book sharing vault
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-black/30 text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-xl bg-black/50 border" style={{ borderColor: `${theme.colors.primary}30` }}>
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-mono font-bold transition-all uppercase tracking-wider ${
              activeTab === 'chat'
                ? 'bg-amber-600 text-white shadow-lg'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat Lounge</span>
          </button>

          <button
            onClick={() => setActiveTab('friends')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-mono font-bold transition-all uppercase tracking-wider ${
              activeTab === 'friends'
                ? 'bg-purple-600 text-white shadow-lg'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Friends ({friendsList.filter((f) => f.status === 'online').length} Live)</span>
          </button>

          <button
            onClick={() => setActiveTab('shared')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-mono font-bold transition-all uppercase tracking-wider ${
              activeTab === 'shared'
                ? 'bg-emerald-600 text-white shadow-lg'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Gift className="w-4 h-4 text-amber-300" />
            <span>Gift Books ({sharedBooks.length})</span>
          </button>
        </div>

        {/* TAB 1: LIVE CHAT LOUNGE */}
        {activeTab === 'chat' && (
          <div className="space-y-4">
            <div className="h-72 overflow-y-auto p-4 rounded-xl border bg-black/50 space-y-3" style={{ borderColor: `${theme.colors.primary}30` }}>
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex gap-3 max-w-[85%] ${m.isCurrentUser ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-lg bg-black/60 border border-gray-700 shrink-0">
                    {m.avatar}
                  </div>
                  <div
                    className="p-3 rounded-2xl text-xs space-y-1"
                    style={{
                      background: m.isCurrentUser ? `${theme.colors.primary}30` : 'rgba(255,255,255,0.06)',
                      border: `1px solid ${m.isCurrentUser ? theme.colors.primary : 'rgba(255,255,255,0.1)'}`,
                      color: theme.colors.textPrimary,
                    }}
                  >
                    <div className="flex items-center justify-between gap-4 text-[10px] font-mono text-gray-400">
                      <span className="font-bold text-amber-300">{m.sender}</span>
                      <span>{m.timestamp}</span>
                    </div>
                    <p className="leading-relaxed">{m.text}</p>
                    {m.bookTitle && (
                      <div className="mt-1 p-1.5 rounded bg-black/40 border border-amber-500/40 text-[10px] font-mono text-amber-300 flex items-center gap-1.5">
                        <BookOpen className="w-3 h-3 text-amber-400" />
                        <span>Recommended: {m.bookTitle}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input Bar */}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Discuss books, ask quiz tips, or talk to scholars..."
                className="flex-1 px-4 py-2.5 rounded-xl font-mono text-xs bg-black/60 border focus:outline-none focus:ring-2"
                style={{
                  borderColor: `${theme.colors.primary}60`,
                  color: theme.colors.textPrimary,
                }}
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg transition-all"
                style={{
                  background: theme.colors.primary,
                  color: theme.colors.selectionText,
                }}
              >
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: FRIENDS NETWORK */}
        {activeTab === 'friends' && (
          <div className="space-y-4">
            {/* Add Friend Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={addFriendInput}
                onChange={(e) => setAddFriendInput(e.target.value)}
                placeholder="Enter scholar username (e.g. ShadowKnight)..."
                className="flex-1 px-4 py-2.5 rounded-xl font-mono text-xs bg-black/60 border focus:outline-none"
                style={{ borderColor: `${theme.colors.primary}60`, color: theme.colors.textPrimary }}
              />
              <button
                onClick={handleAddFriend}
                className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add Friend</span>
              </button>
            </div>

            {friendSuccessMsg && (
              <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500 text-xs font-mono text-emerald-200 text-center">
                {friendSuccessMsg}
              </div>
            )}

            {/* Friends List */}
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {friendsList.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between p-3 rounded-xl border bg-black/40 transition-all hover:bg-black/60"
                  style={{ borderColor: `${theme.colors.primary}30` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <span className="text-2xl">{f.avatar}</span>
                      <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-black ${f.status === 'online' ? 'bg-emerald-500' : 'bg-gray-500'}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs" style={{ color: theme.colors.textPrimary }}>{f.name}</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-950 border border-amber-500 text-amber-300">
                          👑 {f.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-gray-400 block">{f.activity}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedFriendForGift(f.name);
                      setActiveTab('shared');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-950 border border-emerald-500 text-emerald-300 hover:bg-emerald-900 text-[11px] font-mono font-bold flex items-center gap-1"
                  >
                    <Gift className="w-3.5 h-3.5 text-amber-300" />
                    <span>Gift Tome</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SHARED & GIFTED BOOKS */}
        {activeTab === 'shared' && (
          <div className="space-y-4">
            {/* Gift Book Box */}
            <div className="p-4 rounded-xl border bg-black/40 space-y-3" style={{ borderColor: `${theme.colors.primary}40` }}>
              <h4 className="font-cinzel text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-amber-400" />
                Send a Book Gift to a Scholar Friend
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-gray-400 block mb-1">Select Friend:</label>
                  <select
                    value={selectedFriendForGift}
                    onChange={(e) => setSelectedFriendForGift(e.target.value)}
                    className="w-full p-2 rounded-lg bg-black border border-gray-700 text-xs font-mono text-white"
                  >
                    {friendsList.map((f) => (
                      <option key={f.id} value={f.name}>
                        {f.name} ({f.title})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-mono text-gray-400 block mb-1">Select Book to Gift:</label>
                  <select
                    value={selectedBookForGift}
                    onChange={(e) => setSelectedBookForGift(e.target.value)}
                    className="w-full p-2 rounded-lg bg-black border border-gray-700 text-xs font-mono text-white"
                  >
                    {allBooks.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.title} (₹{b.price})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-400 block mb-1">Gift Note:</label>
                <input
                  type="text"
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  className="w-full p-2 rounded-lg bg-black border border-gray-700 text-xs font-mono text-white"
                  placeholder="Write a friendly note..."
                />
              </div>

              <button
                onClick={handleSendBookGift}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-mono text-xs font-bold uppercase tracking-widest hover:from-emerald-500 shadow-lg"
              >
                🎁 Send Gift Tome (+100 XP & +50 Coins Bonus)
              </button>
            </div>

            {giftSuccessMsg && (
              <div className="p-2.5 rounded-xl bg-emerald-950 border border-emerald-500 text-xs font-mono text-emerald-200 text-center">
                {giftSuccessMsg}
              </div>
            )}

            {/* Received Gifts List */}
            <div className="space-y-2">
              <h4 className="text-xs font-mono font-bold uppercase text-gray-400">🎁 Received Tome Gifts:</h4>
              {sharedBooks.length === 0 ? (
                <div className="p-6 text-center text-xs font-mono text-gray-500 bg-black/30 rounded-xl border border-gray-800">
                  No gifted books received yet.
                </div>
              ) : (
                <div className="space-y-2 max-h-44 overflow-y-auto">
                  {sharedBooks.map((sb) => (
                    <div
                      key={sb.id}
                      className="p-3 rounded-xl border bg-emerald-950/30 border-emerald-500/40 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <BookOpen className="w-6 h-6 text-emerald-400" />
                        <div>
                          <p className="text-xs font-bold text-white">{sb.bookTitle}</p>
                          <p className="text-[10px] font-mono text-emerald-300">Gifted by {sb.sender} • "{sb.message}"</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleClaimSharedBook(sb)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-mono font-bold shadow"
                      >
                        Claim Tome ✨
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
