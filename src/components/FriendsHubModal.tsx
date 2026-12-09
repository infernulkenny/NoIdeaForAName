import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { UserAccount, Book, Friend, SharedBook } from '../types';
import { useTheme } from '../themes/ThemeContext';
import {
  MessageSquare, Users, Gift, Send, UserPlus, X, BookOpen,
  Copy, Check, Link, LogIn, Wifi, WifiOff, Share2, UserX,
  CheckCircle, AlertCircle, RefreshCw,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface LiveMessage {
  id: string;
  sender: string;
  avatar: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
}

interface RoomUser {
  socketId: string;
  username: string;
  avatar: string;
}

interface ServerFriend {
  username: string;
  online: boolean;
  avatar: string;
}

interface ServerRequest {
  id: string;
  from: string;
  to: string;
  status: string;
  createdAt: string;
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface FriendsHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  allBooks: Book[];
  onAddCoins?: (amount: number) => void;
  onUpdateUserStats?: (xpGain: number) => void;
  onUnlockBookDirect?: (bookId: string, bookTitle: string) => void;
}

// ─── Avatar emoji map ─────────────────────────────────────────────────────────
const AVATAR_MAP: Record<string, string> = {
  gargoyle: '🗿', phantom: '👻', dragon: '🐉', raven: '🐦‍⬛',
  alchemist: '⚗️', vampire: '🧛', wizard: '🧙', cyberpunk: '🤖',
};

function getAvatarEmoji(avatar?: string) {
  if (!avatar) return '📚';
  return AVATAR_MAP[avatar] || '📚';
}

// ─── Generate a fun short room ID ─────────────────────────────────────────────
function generateRoomId() {
  const words = ['shadow', 'raven', 'tome', 'cipher', 'oracle', 'vault', 'rune', 'grimoire', 'phantom'];
  const word = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(Math.random() * 9000) + 1000;
  return `${word}-${num}`;
}

// ─── API Helpers ──────────────────────────────────────────────────────────────
async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...opts,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

// ─── Main Component ───────────────────────────────────────────────────────────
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
  const [activeTab, setActiveTab] = useState<'chat' | 'friends' | 'gifts'>('chat');

  // ── Chat / Socket State ──────────────────────────────────────────────────
  const socketRef = useRef<Socket | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [roomId, setRoomId] = useState('');
  const [roomInput, setRoomInput] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isJoined, setIsJoined] = useState(false);
  const [messages, setMessages] = useState<LiveMessage[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<RoomUser[]>([]);
  const [inputText, setInputText] = useState('');
  const [copied, setCopied] = useState(false);
  const [connectionError, setConnectionError] = useState('');

  // ── Friends Tab State ────────────────────────────────────────────────────
  const [friends, setFriends] = useState<ServerFriend[]>([]);
  const [pendingReceived, setPendingReceived] = useState<ServerRequest[]>([]);
  const [pendingSent, setPendingSent] = useState<ServerRequest[]>([]);
  const [addFriendInput, setAddFriendInput] = useState('');
  const [friendMsg, setFriendMsg] = useState<string | null>(null);
  const [friendsLoading, setFriendsLoading] = useState(false);

  // ── Gift Books Tab ───────────────────────────────────────────────────────
  const [sharedBooks, setSharedBooks] = useState<SharedBook[]>([
    { id: 'sb1', sender: 'PixelWitch', bookId: 'stoker-dracula', bookTitle: 'Dracula', message: 'Enjoy this gothic classic! 🦇', sentAt: 'Today' },
  ]);
  const [selectedFriend, setSelectedFriend] = useState('');
  const [selectedBook, setSelectedBook] = useState(allBooks[0]?.id || '');
  const [giftNote, setGiftNote] = useState('Hope you love this book!');
  const [giftMsg, setGiftMsg] = useState<string | null>(null);

  // ── Scroll to bottom ─────────────────────────────────────────────────────
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Cleanup socket on modal close ────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) {
      disconnectSocket();
    }
  }, [isOpen]);

  // ── Auto-set room from URL hash (shareable link support) ─────────────────
  useEffect(() => {
    if (isOpen) {
      const hash = window.location.hash.replace('#chat-', '');
      if (hash && hash !== window.location.hash) {
        setRoomInput(hash);
      }
    }
  }, [isOpen]);

  // ── Load friends when modal opens ────────────────────────────────────────
  useEffect(() => {
    if (isOpen && user) {
      loadFriends();
    }
  }, [isOpen, user]);

  const loadFriends = async () => {
    if (!user) return;
    setFriendsLoading(true);
    try {
      const [friendsData, requestsData] = await Promise.all([
        apiFetch(`/api/friends/${encodeURIComponent(user.username)}`),
        apiFetch(`/api/friends/requests/${encodeURIComponent(user.username)}`),
      ]);
      setFriends(friendsData.friends || []);
      setPendingReceived(requestsData.received || []);
      setPendingSent(requestsData.sent || []);
    } catch (err) {
      console.error('Failed to load friends:', err);
    } finally {
      setFriendsLoading(false);
    }
  };

  // ─── Socket Setup ──────────────────────────────────────────────────────────
  const connectSocket = useCallback(() => {
    if (socketRef.current?.connected) return;

    const socket = io(window.location.origin, {
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      setConnectionError('');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      setIsJoined(false);
      setOnlineUsers([]);
    });

    socket.on('connect_error', () => {
      setConnectionError('Could not connect to the chat server. Make sure the app is running.');
      setIsConnected(false);
    });

    socket.on('chat_history', (history: LiveMessage[]) => {
      setMessages(history);
    });

    socket.on('new_message', (msg: LiveMessage) => {
      setMessages((prev) => [...prev, { ...msg, isSystem: msg.sender === '📣 System' }]);
    });

    socket.on('room_users', (users: RoomUser[]) => {
      setOnlineUsers(users);
    });

    // ── Real-time friend status updates ────────────────────────────────
    socket.on('friend_status', (payload: { username: string; online: boolean; avatar: string; timestamp: string }) => {
      setFriends((prev) => prev.map((f) =>
        f.username === payload.username ? { ...f, online: payload.online } : f
      ));
    });

    // ── New friendship accepted (add friend to list) ─────────────────────
    socket.on('friend_request_accepted', (payload: { from: string; to: string }) => {
      if (!user) return;
      const newFriendUsername = payload.from === user.username ? payload.to : payload.from;
      // Fetch updated friend list to get avatar
      apiFetch(`/api/friends/${encodeURIComponent(user.username)}`).then((data: any) => {
        setFriends(data.friends || []);
      });
      setFriendMsg(`🎉 ${newFriendUsername} accepted your friend request!`);
      setTimeout(() => setFriendMsg(null), 4000);
    });
  }, [user]);

  const disconnectSocket = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setIsConnected(false);
    setIsJoined(false);
    setMessages([]);
    setOnlineUsers([]);
  }, []);

  const joinRoom = (id: string) => {
    if (!user) return;
    const cleanId = id.trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32) || generateRoomId();

    connectSocket();

    const doJoin = () => {
      socketRef.current?.emit('join_room', {
        roomId: cleanId,
        username: user.username,
        avatar: getAvatarEmoji(user.avatar),
      });
      setRoomId(cleanId);
      setIsJoined(true);
      window.location.hash = `chat-${cleanId}`;
    };

    if (socketRef.current?.connected) {
      doJoin();
    } else {
      socketRef.current?.once('connect', doJoin);
    }
  };

  const handleCreateRoom = () => {
    const newId = generateRoomId();
    setRoomInput(newId);
    joinRoom(newId);
  };

  const handleJoinRoom = () => {
    if (!roomInput.trim()) return;
    joinRoom(roomInput.trim());
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !isJoined) return;
    socketRef.current?.emit('send_message', { text: inputText.trim() });
    setInputText('');
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}${window.location.pathname}#chat-${roomId}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleLeaveRoom = () => {
    disconnectSocket();
    setRoomId('');
    setRoomInput('');
    window.location.hash = '';
  };

  // ─── Friends Tab Actions ─────────────────────────────────────────────────
  const handleSendFriendRequest = async () => {
    if (!user || !addFriendInput.trim()) return;
    const to = addFriendInput.trim();
    if (to.toLowerCase() === user.username.toLowerCase()) {
      setFriendMsg('⚠️ You cannot add yourself as a friend.');
      setTimeout(() => setFriendMsg(null), 3000);
      return;
    }
    if (friends.some((f) => f.username.toLowerCase() === to.toLowerCase())) {
      setFriendMsg(`⚠️ ${to} is already your friend.`);
      setTimeout(() => setFriendMsg(null), 3000);
      return;
    }
    if (pendingSent.some((r) => r.to.toLowerCase() === to.toLowerCase())) {
      setFriendMsg(`⚠️ Request to ${to} is already pending.`);
      setTimeout(() => setFriendMsg(null), 3000);
      return;
    }
    try {
      await apiFetch('/api/friends/request', {
        method: 'POST',
        body: JSON.stringify({ from: user.username, to }),
      });
      setFriendMsg(`📬 Friend request sent to ${to}!`);
      setAddFriendInput('');
      setPendingSent((prev) => [...prev, { id: `pending-${Date.now()}`, from: user.username, to, status: 'pending', createdAt: new Date().toISOString() }]);
    } catch (err: any) {
      setFriendMsg(`⚠️ ${err.message}`);
    }
    setTimeout(() => setFriendMsg(null), 4000);
  };

  const handleAcceptRequest = async (requestId: string, fromUsername: string) => {
    try {
      await apiFetch('/api/friends/respond', {
        method: 'POST',
        body: JSON.stringify({ requestId, action: 'accept' }),
      });
      setPendingReceived((prev) => prev.filter((r) => r.id !== requestId));
      await loadFriends();
      setFriendMsg(`🎉 You are now friends with ${fromUsername}!`);
    } catch (err: any) {
      setFriendMsg(`⚠️ ${err.message}`);
    }
    setTimeout(() => setFriendMsg(null), 4000);
  };

  const handleRejectRequest = async (requestId: string, fromUsername: string) => {
    try {
      await apiFetch('/api/friends/respond', {
        method: 'POST',
        body: JSON.stringify({ requestId, action: 'reject' }),
      });
      setPendingReceived((prev) => prev.filter((r) => r.id !== requestId));
      setFriendMsg(`❌ Rejected request from ${fromUsername}.`);
    } catch (err: any) {
      setFriendMsg(`⚠️ ${err.message}`);
    }
    setTimeout(() => setFriendMsg(null), 4000);
  };

  const handleCancelRequest = async (requestId: string, toUsername: string) => {
    // Local optimistic remove; server keeps rejected/expired requests but they won't show as pending
    setPendingSent((prev) => prev.filter((r) => r.id !== requestId));
    setFriendMsg(`❌ Cancelled request to ${toUsername}.`);
    setTimeout(() => setFriendMsg(null), 3000);
  };

  const handleRemoveFriend = async (friendUsername: string) => {
    if (!user) return;
    if (!window.confirm(`Remove ${friendUsername} from your friends?`)) return;
    try {
      await apiFetch(`/api/friends/${encodeURIComponent(user.username)}/${encodeURIComponent(friendUsername)}`, {
        method: 'DELETE',
      });
      setFriends((prev) => prev.filter((f) => f.username !== friendUsername));
      setFriendMsg(`🗑️ Removed ${friendUsername}.`);
    } catch (err: any) {
      setFriendMsg(`⚠️ ${err.message}`);
    }
    setTimeout(() => setFriendMsg(null), 3000);
  };

  // ─── Gift Tab ──────────────────────────────────────────────────────────────
  const handleSendGift = () => {
    if (!user) return;
    const book = allBooks.find((b) => b.id === selectedBook);
    if (!book || !selectedFriend) return;
    setSharedBooks([{ id: `sb-${Date.now()}`, sender: user.username, bookId: book.id, bookTitle: book.title, message: giftNote, sentAt: 'Just now' }, ...sharedBooks]);
    setGiftMsg(`🎁 Gifted "${book.title}" to ${selectedFriend}! (+100 XP & +50 Coins)`);
    if (onUpdateUserStats) onUpdateUserStats(100);
    if (onAddCoins) onAddCoins(50);
    setTimeout(() => setGiftMsg(null), 3500);
  };

  const handleClaimGift = (sb: SharedBook) => {
    if (onUnlockBookDirect) onUnlockBookDirect(sb.bookId, sb.bookTitle);
    setSharedBooks((prev) => prev.filter((item) => item.id !== sb.id));
  };

  if (!isOpen) return null;

  // ─── Shared styles ─────────────────────────────────────────────────────────
  const panelBg = `linear-gradient(180deg, ${theme.colors.bgHeader}, ${theme.colors.bgBase})`;
  const borderClr = `${theme.colors.primary}40`;
  const inputStyle: React.CSSProperties = {
    borderColor: `${theme.colors.primary}60`,
    color: theme.colors.textPrimary,
    background: 'rgba(0,0,0,0.5)',
  };

  const onlineFriends = friends.filter((f) => f.online);
  const offlineFriends = friends.filter((f) => !f.online);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md">
      <div
        className="relative w-full max-w-xl rounded-2xl border-2 shadow-2xl overflow-hidden flex flex-col"
        style={{
          background: panelBg,
          borderColor: theme.colors.primary,
          boxShadow: `0 0 40px ${theme.colors.accentGlow}`,
          color: theme.colors.textPrimary,
          maxHeight: '92vh',
        }}
      >
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: borderClr }}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl border" style={{ background: `${theme.colors.primary}20`, borderColor: theme.colors.primary }}>
              <Users className="w-5 h-5" style={{ color: theme.colors.primary }} />
            </div>
            <div>
              <h3 className="font-cinzel text-lg font-bold" style={{ color: theme.colors.textPrimary }}>
                Friends & Chat Hub 💬
              </h3>
              <p className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                Real friends, real-time chat
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-black/30 text-gray-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Tab Bar ─────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-2 p-3 border-b" style={{ borderColor: borderClr }}>
          {([
            { id: 'chat', label: '💬 Live Chat', color: 'bg-amber-600' },
            { id: 'friends', label: '👥 Friends', color: 'bg-purple-600' },
            { id: 'gifts', label: '🎁 Gift Books', color: 'bg-emerald-600' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id ? `${tab.color} text-white shadow-lg` : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Scrollable Content ───────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">

          {/* ══════════════════════ TAB 1: LIVE CHAT ══════════════════════ */}
          {activeTab === 'chat' && (
            <div className="space-y-4">
              {!user && (
                <div className="p-4 rounded-xl bg-amber-950/60 border border-amber-500 text-center text-sm font-mono text-amber-200">
                  ⚠️ Please <strong>log in</strong> to use the live chat.
                </div>
              )}

              {/* Not joined yet → show lobby */}
              {user && !isJoined && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border bg-black/30 text-sm space-y-2" style={{ borderColor: borderClr }}>
                    <p className="font-bold text-base" style={{ color: theme.colors.textPrimary }}>👋 How it works</p>
                    <ol className="list-decimal list-inside space-y-1 text-gray-300 text-xs leading-relaxed">
                      <li>Create a new chat room or enter a room code from a friend.</li>
                      <li>Share the link with your friends so they can join.</li>
                      <li>Chat in real-time — messages show up instantly for everyone!</li>
                    </ol>
                  </div>

                  {connectionError && (
                    <div className="p-3 rounded-xl bg-red-950/60 border border-red-500 text-xs font-mono text-red-200 flex items-center gap-2">
                      <WifiOff className="w-4 h-4 shrink-0" />
                      {connectionError}
                    </div>
                  )}

                  <button
                    onClick={handleCreateRoom}
                    className="w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all hover:brightness-110 shadow-lg"
                    style={{ background: theme.colors.primary, color: theme.colors.selectionText }}
                  >
                    <Link className="w-4 h-4" />
                    ✨ Create New Chat Room
                  </button>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-px bg-gray-700" />
                    <span className="text-xs text-gray-500 font-mono">or join existing</span>
                    <div className="flex-1 h-px bg-gray-700" />
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={roomInput}
                      onChange={(e) => setRoomInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleJoinRoom()}
                      placeholder="Enter room code (e.g. shadow-1234)"
                      className="flex-1 px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2"
                      style={inputStyle}
                    />
                    <button
                      onClick={handleJoinRoom}
                      className="px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1.5 bg-purple-600 hover:bg-purple-500 text-white transition-colors"
                    >
                      <LogIn className="w-4 h-4" />
                      Join
                    </button>
                  </div>
                </div>
              )}

              {/* Joined → show chat room */}
              {user && isJoined && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl border bg-black/40" style={{ borderColor: borderClr }}>
                    <div className="flex items-center gap-2">
                      {isConnected
                        ? <Wifi className="w-4 h-4 text-emerald-400" />
                        : <WifiOff className="w-4 h-4 text-red-400" />}
                      <div>
                        <p className="text-xs font-bold font-mono" style={{ color: theme.colors.textPrimary }}>
                          Room: <span className="text-amber-300">{roomId}</span>
                        </p>
                        <p className="text-[10px] font-mono text-gray-400">
                          {onlineUsers.length} {onlineUsers.length === 1 ? 'person' : 'people'} online
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleCopyLink}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-amber-500 text-amber-300 bg-amber-950/50 hover:bg-amber-950 transition-colors"
                      >
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? 'Copied!' : 'Copy Link'}
                      </button>
                      <button
                        onClick={handleLeaveRoom}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold border border-red-700 text-red-400 hover:bg-red-950/50 transition-colors"
                      >
                        Leave
                      </button>
                    </div>
                  </div>

                  {onlineUsers.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 px-1">
                      {onlineUsers.map((u) => (
                        <span key={u.socketId} className="flex items-center gap-1 text-[11px] font-mono bg-emerald-950/60 border border-emerald-700/50 text-emerald-300 rounded-full px-2.5 py-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                          {u.avatar} {u.username}
                        </span>
                      ))}
                    </div>
                  )}

                  <div
                    className="h-64 overflow-y-auto p-3 rounded-xl border bg-black/50 space-y-2"
                    style={{ borderColor: borderClr }}
                  >
                    {messages.length === 0 && (
                      <div className="h-full flex items-center justify-center text-xs font-mono text-gray-500">
                        No messages yet. Say hi! 👋
                      </div>
                    )}
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex gap-2 max-w-[88%] ${m.isSystem ? 'mx-auto justify-center max-w-full' : m.sender === user.username ? 'ml-auto flex-row-reverse' : ''}`}
                      >
                        {m.isSystem ? (
                          <p className="text-[10px] font-mono text-gray-500 italic">{m.text}</p>
                        ) : (
                          <>
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-base bg-black/60 border border-gray-700 shrink-0">
                              {m.avatar}
                            </div>
                            <div
                              className="p-2.5 rounded-2xl text-xs space-y-0.5"
                              style={{
                                background: m.sender === user.username ? `${theme.colors.primary}30` : 'rgba(255,255,255,0.06)',
                                border: `1px solid ${m.sender === user.username ? theme.colors.primary : 'rgba(255,255,255,0.1)'}`,
                              }}
                            >
                              <div className="flex items-baseline gap-2 text-[10px] font-mono">
                                <span className="font-bold text-amber-300">{m.sender}</span>
                                <span className="text-gray-500">{m.timestamp}</span>
                              </div>
                              <p className="leading-relaxed" style={{ color: theme.colors.textPrimary }}>{m.text}</p>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>

                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2"
                      style={inputStyle}
                      disabled={!isConnected}
                    />
                    <button
                      type="submit"
                      disabled={!isConnected || !inputText.trim()}
                      className="px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all disabled:opacity-40"
                      style={{ background: theme.colors.primary, color: theme.colors.selectionText }}
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════ TAB 2: FRIENDS ══════════════════════ */}
          {activeTab === 'friends' && (
            <div className="space-y-4">
              {/* Add Friend */}
              <div className="p-4 rounded-xl border bg-black/30 space-y-3" style={{ borderColor: borderClr }}>
                <p className="font-bold text-sm flex items-center gap-2" style={{ color: theme.colors.textPrimary }}>
                  <UserPlus className="w-4 h-4 text-purple-400" /> Add Friend
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={addFriendInput}
                    onChange={(e) => setAddFriendInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendFriendRequest()}
                    placeholder="Enter a username…"
                    className="flex-1 px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2"
                    style={inputStyle}
                    disabled={!user}
                  />
                  <button
                    onClick={handleSendFriendRequest}
                    disabled={!user || !addFriendInput.trim()}
                    className="px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1.5 bg-purple-600 hover:bg-purple-500 text-white transition-colors disabled:opacity-40"
                  >
                    Send
                  </button>
                </div>
              </div>

              {friendMsg && (
                <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500 text-xs font-mono text-emerald-200 text-center">
                  {friendMsg}
                </div>
              )}

              {/* Pending Received */}
              {pendingReceived.length > 0 && (
                <div className="space-y-2">
                  <p className="font-mono text-xs text-[#f472b6] uppercase tracking-wider">Pending Requests ({pendingReceived.length})</p>
                  <div className="space-y-2">
                    {pendingReceived.map((r) => (
                      <div
                        key={r.id}
                        className="p-3 rounded-xl border flex items-center justify-between gap-3"
                        style={{ borderColor: borderClr, background: 'rgba(244,114,182,0.08)' }}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">📨</span>
                          <div>
                            <p className="text-sm font-bold" style={{ color: theme.colors.textPrimary }}>{r.from}</p>
                            <p className="text-[11px] font-mono text-gray-400">wants to be friends</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleAcceptRequest(r.id, r.from)}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleRejectRequest(r.id, r.from)}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold border border-red-700/50 text-red-400 hover:bg-red-950/20 transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pending Sent */}
              {pendingSent.length > 0 && (
                <div className="space-y-2">
                  <p className="font-mono text-xs text-[#a78bfa] uppercase tracking-wider">Requests Sent ({pendingSent.length})</p>
                  <div className="space-y-2">
                    {pendingSent.map((r) => (
                      <div
                        key={r.id}
                        className="p-3 rounded-xl border flex items-center justify-between gap-3"
                        style={{ borderColor: borderClr, background: 'rgba(167,139,250,0.08)' }}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">📤</span>
                          <div>
                            <p className="text-sm font-bold" style={{ color: theme.colors.textPrimary }}>{r.to}</p>
                            <p className="text-[11px] font-mono text-gray-400">Pending…</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleCancelRequest(r.id, r.to)}
                          className="px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold border border-[#7a7a7a] text-[#7a7a7a] hover:bg-white/10 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Friends List */}
              <div className="space-y-2">
                <p className="font-mono text-xs text-gray-400 uppercase tracking-wider">
                  Friends ({friends.length})
                  {friendsLoading && <RefreshCw className="w-3 h-3 ml-1 inline animate-spin" />}
                </p>

                {onlineFriends.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-mono text-emerald-400/70 mb-1 uppercase tracking-wider">Online ({onlineFriends.length})</p>
                    {onlineFriends.map((f) => (
                      <div
                        key={f.username}
                        className="flex items-center justify-between p-3 rounded-xl border bg-black/40 hover:bg-black/60 transition-colors"
                        style={{ borderColor: borderClr }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <span className="text-2xl">{f.avatar}</span>
                            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-black bg-emerald-400" />
                          </div>
                          <div>
                            <p className="text-sm font-bold" style={{ color: theme.colors.textPrimary }}>{f.username}</p>
                            <p className="text-[11px] font-mono text-emerald-400">Online now</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => { setSelectedFriend(f.username); setActiveTab('gifts'); }}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold border border-emerald-600 text-emerald-300 hover:bg-emerald-950/50 transition-colors"
                          >
                            Gift
                          </button>
                          <button
                            onClick={() => handleRemoveFriend(f.username)}
                            className="px-2 py-1.5 rounded-lg text-[11px] font-mono font-bold text-[#7a7a7a] hover:text-red-400 hover:bg-red-950/20 transition-colors"
                          >
                            <UserX className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {offlineFriends.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[10px] font-mono text-gray-500 mb-1 uppercase tracking-wider">Offline ({offlineFriends.length})</p>
                    {offlineFriends.map((f) => (
                      <div
                        key={f.username}
                        className="flex items-center justify-between p-3 rounded-xl border border-gray-800/50 bg-black/20 hover:bg-black/40 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <span className="text-2xl">{f.avatar}</span>
                            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-black bg-gray-600" />
                          </div>
                          <div>
                            <p className="text-sm font-bold" style={{ color: theme.colors.textPrimary }}>{f.username}</p>
                            <p className="text-[11px] font-mono text-gray-500">Offline</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => { setSelectedFriend(f.username); setActiveTab('gifts'); }}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold border border-emerald-600/50 text-emerald-400/70 hover:bg-emerald-950/20 transition-colors"
                          >
                            Gift
                          </button>
                          <button
                            onClick={() => handleRemoveFriend(f.username)}
                            className="px-2 py-1.5 rounded-lg text-[11px] font-mono font-bold text-[#7a7a7a] hover:text-red-400 hover:bg-red-950/20 transition-colors"
                          >
                            <UserX className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {friends.length === 0 && !friendsLoading && (
                  <div className="p-6 text-center text-xs font-mono text-gray-500 bg-black/30 rounded-xl border border-gray-800">
                    No friends yet. Add someone to start chatting!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══════════════════════ TAB 3: GIFT BOOKS ══════════════════════ */}
          {activeTab === 'gifts' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border bg-black/30 space-y-3" style={{ borderColor: borderClr }}>
                <p className="font-bold text-sm flex items-center gap-2" style={{ color: theme.colors.textPrimary }}>
                  <Share2 className="w-4 h-4 text-amber-400" /> Send a Book Gift
                </p>

                <div className="space-y-2">
                  <label className="text-xs font-mono text-gray-400 block">Friend to gift:</label>
                  <select
                    value={selectedFriend}
                    onChange={(e) => setSelectedFriend(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-black border border-gray-700 text-sm text-white"
                    disabled={friends.length === 0}
                  >
                    <option value="">Select a friend…</option>
                    {friends.map((f) => (
                      <option key={f.username} value={f.username}>{f.avatar} {f.username}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono text-gray-400 block">Book to gift:</label>
                  <select
                    value={selectedBook}
                    onChange={(e) => setSelectedBook(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-black border border-gray-700 text-sm text-white"
                  >
                    {allBooks.map((b) => (
                      <option key={b.id} value={b.id}>{b.title}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono text-gray-400 block">Gift note:</label>
                  <input
                    type="text"
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder="Write a short message…"
                    className="w-full p-2.5 rounded-lg bg-black border border-gray-700 text-sm text-white"
                  />
                </div>

                <button
                  onClick={handleSendGift}
                  disabled={!selectedFriend || !user}
                  className="w-full py-2.5 rounded-xl text-sm font-bold transition-all hover:brightness-110 shadow disabled:opacity-40"
                  style={{ background: `linear-gradient(to right, #059669, #0d9488)`, color: 'white' }}
                >
                  🎁 Send Gift (+100 XP & +50 Coins)
                </button>
              </div>

              {giftMsg && (
                <div className="p-2.5 rounded-xl bg-emerald-950 border border-emerald-500 text-xs font-mono text-emerald-200 text-center">
                  {giftMsg}
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-mono text-gray-400 uppercase tracking-wider">📥 Gifts Received ({sharedBooks.length})</p>
                {sharedBooks.length === 0 ? (
                  <div className="p-6 text-center text-xs font-mono text-gray-500 bg-black/30 rounded-xl border border-gray-800">
                    No book gifts received yet.
                  </div>
                ) : (
                  sharedBooks.map((sb) => (
                    <div
                      key={sb.id}
                      className="p-3 rounded-xl border flex items-center justify-between gap-3"
                      style={{ borderColor: `${theme.colors.primary}30`, background: 'rgba(5,150,105,0.08)' }}
                    >
                      <div className="flex items-center gap-3">
                        <BookOpen className="w-6 h-6 text-emerald-400 shrink-0" />
                        <div>
                          <p className="text-sm font-bold text-white">{sb.bookTitle}</p>
                          <p className="text-[11px] font-mono text-emerald-300">From {sb.sender} · "{sb.message}"</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleClaimGift(sb)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors shrink-0"
                      >
                        Claim ✨
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
