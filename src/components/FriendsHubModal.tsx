import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { UserAccount, Book, Friend, SharedBook } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { Modal } from './ui/Modal';
import { AvatarGlyph } from './ui/AvatarGlyph';
import {
  MessageSquare, Users, Gift, Send, UserPlus, X, BookOpen,
  Copy, Check, Link, LogIn, Wifi, WifiOff, Share2, UserX,
  CheckCircle, AlertCircle, RefreshCw, AlertTriangle, Sparkles,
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
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  // ── Gift Books Tab ───────────────────────────────────────────────────────
  const [sharedBooks, setSharedBooks] = useState<SharedBook[]>([
    { id: 'sb1', sender: 'PixelWitch', bookId: 'stoker-dracula', bookTitle: 'Dracula', message: 'Enjoy this gothic classic!', sentAt: 'Today' },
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
      setMessages((prev) => [...prev, { ...msg, isSystem: msg.sender === 'System' }]);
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
      setFriendMsg(`${newFriendUsername} accepted your friend request!`);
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
        avatar: user.avatar,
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
      setFriendMsg('You cannot add yourself as a friend.');
      setTimeout(() => setFriendMsg(null), 3000);
      return;
    }
    if (friends.some((f) => f.username.toLowerCase() === to.toLowerCase())) {
      setFriendMsg(`${to} is already your friend.`);
      setTimeout(() => setFriendMsg(null), 3000);
      return;
    }
    if (pendingSent.some((r) => r.to.toLowerCase() === to.toLowerCase())) {
      setFriendMsg(`Request to ${to} is already pending.`);
      setTimeout(() => setFriendMsg(null), 3000);
      return;
    }
    try {
      await apiFetch('/api/friends/request', {
        method: 'POST',
        body: JSON.stringify({ from: user.username, to }),
      });
      setFriendMsg(`Friend request sent to ${to}!`);
      setAddFriendInput('');
      setPendingSent((prev) => [...prev, { id: `pending-${Date.now()}`, from: user.username, to, status: 'pending', createdAt: new Date().toISOString() }]);
    } catch (err: any) {
      setFriendMsg(`${err.message}`);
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
      setFriendMsg(`You are now friends with ${fromUsername}!`);
    } catch (err: any) {
      setFriendMsg(`${err.message}`);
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
      setFriendMsg(`Rejected request from ${fromUsername}.`);
    } catch (err: any) {
      setFriendMsg(`${err.message}`);
    }
    setTimeout(() => setFriendMsg(null), 4000);
  };

  const handleCancelRequest = async (requestId: string, toUsername: string) => {
    // Local optimistic remove; server keeps rejected/expired requests but they won't show as pending
    setPendingSent((prev) => prev.filter((r) => r.id !== requestId));
    setFriendMsg(`Cancelled request to ${toUsername}.`);
    setTimeout(() => setFriendMsg(null), 3000);
  };

  const handleRemoveFriend = async (friendUsername: string) => {
    if (!user) return;
    setConfirmRemove(friendUsername);
  };

  const handleConfirmRemoveFriend = async (friendUsername: string) => {
    try {
      await apiFetch(`/api/friends/${encodeURIComponent(user.username)}/${encodeURIComponent(friendUsername)}`, {
        method: 'DELETE',
      });
      setFriends((prev) => prev.filter((f) => f.username !== friendUsername));
      setFriendMsg(`Removed ${friendUsername}.`);
    } catch (err: any) {
      setFriendMsg(`${err.message}`);
    }
    setConfirmRemove(null);
    setTimeout(() => setFriendMsg(null), 3000);
  };

  // ─── Gift Tab ──────────────────────────────────────────────────────────────
  const handleSendGift = () => {
    if (!user) return;
    const book = allBooks.find((b) => b.id === selectedBook);
    if (!book || !selectedFriend) return;
    setSharedBooks([{ id: `sb-${Date.now()}`, sender: user.username, bookId: book.id, bookTitle: book.title, message: giftNote, sentAt: 'Just now' }, ...sharedBooks]);
    setGiftMsg(`Gifted "${book.title}" to ${selectedFriend}! (+100 XP & +50 Coins)`);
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
  const borderClr = 'var(--border-hairline)';
  const inputStyle: React.CSSProperties = {
    borderColor: 'var(--accent-primary)',
    color: theme.colors.textPrimary,
    background: theme.colors.bgCard,
  };

  const onlineFriends = friends.filter((f) => f.online);
  const offlineFriends = friends.filter((f) => !f.online);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Friends & Chat Hub"
      subtitle="Real friends, real-time chat"
      maxW="min(96vw, 78rem)"
      showClose
      aria-label="Friends hub"
    >
      <div className="flex flex-col h-full min-w-0">
        {/* ── Tab Bar ─────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-recessed)] px-4 py-3 shadow-[var(--shadow-pressed)]">
          {[
            { id: 'chat', label: 'Live Chat', glyph: MessageSquare },
            { id: 'friends', label: 'Friends', glyph: Users },
            { id: 'gifts', label: 'Gift Books', glyph: Gift },
          ].map((tab) => {
            const Glyph = tab.glyph;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-2 px-2 rounded-[var(--radius-md)] text-[var(--text-meta-size)] font-bold uppercase tracking-wider whitespace-nowrap transition ${active
                  ? 'bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)] shadow-[var(--shadow-raised)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] hover:border-[var(--border-hairline)]'
                }`}
              >
                <Glyph className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── Scrollable Content ──────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-w-0">

          {/* ══════════════════════ TAB 1: LIVE CHAT ══════════════════════ */}
          {activeTab === 'chat' && (
            <div className="space-y-4 min-w-0">
              {!user && (
                <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 text-center">
                  <AlertTriangle className="w-4 h-4 mx-auto mb-2 text-[var(--accent-primary)]" aria-hidden="true" />
                  <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">
                    Please <strong className="text-[var(--text-primary)] font-bold">log in</strong> to use the live chat.
                  </p>
                </div>
              )}

              {/* Not joined yet → show lobby */}
              {user && !isJoined && (
                <div className="space-y-4 min-w-0">
                  <div className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 space-y-2">
                    <p className="font-bold text-base text-[var(--text-primary)]">How it works</p>
                    <ol className="list-decimal list-inside space-y-1 text-[var(--text-meta-size)] text-[var(--text-muted)] leading-relaxed">
                      <li>Create a new chat room or enter a room code from a friend.</li>
                      <li>Share the link with your friends so they can join.</li>
                      <li>Chat in real-time — messages show up instantly for everyone!</li>
                    </ol>
                  </div>

                  {connectionError && (
                    <div className="p-3 rounded-[var(--radius-sm)] border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] text-[var(--text-meta-size)] font-mono flex items-center gap-2">
                      <WifiOff className="w-3 h-3 shrink-0" aria-hidden="true" />
                      {connectionError}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleCreateRoom}
                    className="w-full py-3 rounded-[var(--radius-md)] text-sm font-bold flex items-center justify-center gap-2 transition shadow-[var(--shadow-raised)] hover:bg-[var(--bg-recessed)]"
                    style={{ background: theme.colors.primary, color: theme.colors.selectionText }}
                  >
                    <Link className="w-4 h-4" aria-hidden="true" />
                    <span>Create New Chat Room</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-[1px] bg-[var(--border-hairline)]" />
                    <span className="text-[var(--text-meta-size)] text-[var(--text-muted)] font-mono whitespace-nowrap">or join existing</span>
                    <div className="flex-1 h-[1px] bg-[var(--border-hairline)]" />
                  </div>

                  <div className="flex gap-2 min-w-0">
                    <input
                      type="text"
                      value={roomInput}
                      onChange={(e) => setRoomInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleJoinRoom()}
                      placeholder="Enter room code (e.g. shadow-1234)"
                      className="flex-1 px-3 py-2.5 text-sm border rounded-[var(--radius-md)] focus:outline-none focus:ring-2 min-w-0"
                      style={inputStyle}
                    />
                    <button
                      type="button"
                      onClick={handleJoinRoom}
                      className="px-4 py-2.5 rounded-[var(--radius-md)] text-sm font-bold flex items-center gap-1.5 transition bg-[var(--accent-primary-secondary)] hover:bg-[var(--accent-primary)] text-[var(--text-on-accent)]"
                      disabled={!user}
                    >
                      <LogIn className="w-4 h-4" aria-hidden="true" />
                      <span>Join</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Joined → show chat room */}
              {user && isJoined && (
                <div className="space-y-3 min-w-0">
                  <div className="flex items-center justify-between p-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)]">
                    <div className="flex items-center gap-2">
                      {isConnected
                        ? <Wifi className="w-4 h-4 text-[var(--status-success)]" />
                        : <WifiOff className="w-4 h-4 text-[var(--status-error)]" />}
                      <div>
                        <p className="text-[var(--text-meta-size)] font-bold font-mono text-[var(--text-primary)]">
                          Room: <span className="text-[var(--accent-primary)]">{roomId}</span>
                        </p>
                        <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">
                          {onlineUsers.length} {onlineUsers.length === 1 ? 'person' : 'people'} online
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] text-xs font-bold border border-[var(--accent-secondary)] text-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] hover:bg-[var(--accent-secondary)] transition"
                      >
                        {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                        <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy Link'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleLeaveRoom}
                        className="px-3 py-1.5 rounded-[var(--radius-sm)] text-xs font-bold border border-[var(--status-error)] text-[var(--status-error)] bg-[var(--status-error-soft)] hover:bg-[var(--status-error-soft)] transition"
                      >
                        Leave
                      </button>
                    </div>
                  </div>

                  {onlineUsers.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 px-1">
                      {onlineUsers.map((u) => (
                        <span key={u.socketId} className="flex items-center gap-1 text-[var(--text-meta-size)] font-mono bg-[var(--accent-secondary-soft)] border border-[var(--accent-secondary)] text-[var(--accent-secondary)] rounded-[var(--radius-pill)] px-2.5 py-0.5">
                          <span className="w-2 h-2 rounded-full bg-[var(--status-success)] inline-block" />
                          <AvatarGlyph kind={u.avatar} size={14} decorative />
                          <span>{u.username}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  <div
                    className="h-64 overflow-y-auto p-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] space-y-2"
                    style={{ borderColor: borderClr }}
                  >
                    {messages.length === 0 && (
                      <div className="h-full flex items-center justify-center text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">
                        No messages yet. Say hi!
                      </div>
                    )}
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex gap-2 max-w-[88%] min-w-0 ${m.isSystem ? 'mx-auto justify-center max-w-full' : m.sender === user.username ? 'ml-auto flex-row-reverse' : ''}`}
                      >
                        {m.isSystem ? (
                          <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] italic">{m.text}</p>
                        ) : (
                          <>
                            <div className="w-7 h-7 rounded-[var(--radius-pill)] flex items-center justify-center text-base bg-[var(--bg-recessed)] border border-[var(--border-hairline)] shrink-0">
                              <AvatarGlyph kind={m.avatar} size={16} decorative />
                            </div>
                            <div
                              className="p-2.5 rounded-[var(--radius-lg)] text-xs space-y-0.5 min-w-0"
                              style={{
                                background: m.sender === user.username ? 'var(--accent-primary-soft)' : 'var(--bg-recessed)',
                                border: `1px solid ${m.sender === user.username ? 'var(--accent-primary)' : 'var(--border-hairline)'}`,
                                color: m.sender === user.username ? 'var(--text-on-accent)' : 'var(--text-primary)',
                              }}
                            >
                              <div className="flex items-baseline gap-1.5 text-[var(--text-meta-size)] font-mono">
                                <span className="font-bold text-[var(--accent-primary)]">{m.sender}</span>
                                <span className="text-[var(--text-muted)]">{m.timestamp}</span>
                              </div>
                              <p className="leading-relaxed text-[var(--text-meta-size)] text-[var(--text-primary)]">{m.text}</p>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>

                  <form onSubmit={handleSendMessage} className="flex gap-2 min-w-0">
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Type a message…"
                      className="flex-1 px-3 py-2.5 text-sm border rounded-[var(--radius-md)] focus:outline-none focus:ring-2 min-w-0"
                      style={inputStyle}
                      disabled={!isConnected}
                    />
                    <button
                      type="submit"
                      disabled={!isConnected || !inputText.trim()}
                      className="px-4 py-2.5 rounded-[var(--radius-md)] text-sm font-bold flex items-center gap-1.5 transition disabled:opacity-60"
                      style={{ background: theme.colors.primary, color: theme.colors.selectionText }}
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════ TAB 2: FRIENDS ══════════════════════ */}
          {activeTab === 'friends' && (
            <div className="space-y-4 min-w-0">
              {/* Add Friend */}
              <div className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 space-y-3">
                <p className="font-bold text-sm flex items-center gap-2 text-[var(--text-primary)]">
                  <UserPlus className="w-4 h-4 text-[var(--accent-secondary)]" aria-hidden="true" />
                  Add Friend
                </p>
                <div className="flex gap-2 min-w-0">
                  <input
                    type="text"
                    value={addFriendInput}
                    onChange={(e) => setAddFriendInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendFriendRequest()}
                    placeholder="Enter a username…"
                    className="flex-1 px-3 py-2.5 text-sm border rounded-[var(--radius-md)] focus:outline-none focus:ring-2 min-w-0"
                    style={inputStyle}
                    disabled={!user}
                  />
                  <button
                    type="button"
                    onClick={handleSendFriendRequest}
                    disabled={!user || !addFriendInput.trim()}
                    className="px-4 py-2.5 rounded-[var(--radius-md)] text-sm font-bold flex items-center gap-1.5 transition bg-[var(--accent-secondary-soft)] hover:bg-[var(--accent-secondary)] text-[var(--accent-secondary)] disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    Send
                  </button>
                </div>
              </div>

              {friendMsg && (
                <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 text-[var(--text-meta-size)] text-[var(--text-muted)]">
                  {friendMsg}
                </div>
              )}

              {/* Pending Received */}
              {pendingReceived.length > 0 && (
                <div className="space-y-2 min-w-0">
                  <p className="font-mono text-[var(--text-meta-size)] text-[var(--accent-secondary)] uppercase tracking-wider whitespace-nowrap">Pending Requests ({pendingReceived.length})</p>
                  <div className="space-y-2 min-w-0">
                    {pendingReceived.map((r) => (
                      <div
                        key={r.id}
                        className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 flex items-center justify-between gap-3 min-w-0"
                        style={{ borderColor: borderClr, background: 'var(--accent-secondary-soft)' }}
                      >
                        <div className="flex items-center gap-3">
                          <AvatarGlyph kind='raven' size={20} decorative />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[var(--text-primary)] truncate">{r.from}</p>
                            <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] truncate">wants to be friends</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleAcceptRequest(r.id, r.from)}
                            className="px-3 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition bg-[var(--status-success-soft)] hover:bg-[var(--status-success)] text-[var(--status-success)] whitespace-nowrap"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectRequest(r.id, r.from)}
                            className="px-3 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] whitespace-nowrap"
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
                <div className="space-y-2 min-w-0">
                  <p className="font-mono text-[var(--text-meta-size)] text-[var(--accent-secondary)] uppercase tracking-wider whitespace-nowrap">Requests Sent ({pendingSent.length})</p>
                  <div className="space-y-2 min-w-0">
                    {pendingSent.map((r) => (
                      <div
                        key={r.id}
                        className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 flex items-center justify-between gap-3 min-w-0"
                        style={{ borderColor: borderClr }}
                      >
                        <div className="flex items-center gap-3">
                          <Send className="w-5 h-5 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[var(--text-primary)] truncate">{r.to}</p>
                            <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] truncate">Pending…</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCancelRequest(r.id, r.to)}
                          className="px-3 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition border border-[var(--text-muted)] text-[var(--text-muted)] hover:bg-[var(--bg-recessed)] whitespace-nowrap"
                        >
                          Cancel
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Friends List */}
              <div className="space-y-2 min-w-0">
                <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap flex items-center gap-2">
                  Friends ({friends.length})
                  {friendsLoading && <RefreshCw className="w-3 h-3 inline animate-spin" aria-hidden="true" />}
                </p>

                {onlineFriends.length > 0 && (
                  <div className="space-y-1 min-w-0">
                    <p className="text-[var(--text-meta-size)] font-mono text-[var(--status-success)]/70 mb-1 uppercase tracking-wider">Online ({onlineFriends.length})</p>
                    {onlineFriends.map((f) => (
                      <div
                        key={f.username}
                        className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 flex items-center justify-between gap-3 hover:bg-[var(--bg-recessed)] transition min-w-0"
                        style={{ borderColor: borderClr }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <AvatarGlyph kind={f.avatar} size={20} decorative />
                            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[var(--bg-surface)] bg-[var(--status-success)]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[var(--text-primary)] truncate">{f.username}</p>
                            <p className="text-[var(--text-meta-size)] font-mono text-[var(--status-success)] truncate">Online now</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => { setSelectedFriend(f.username); setActiveTab('gifts'); }}
                            className="px-3 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition border border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)] hover:bg-[var(--accent-secondary)] hover:text-[var(--text-on-accent)] whitespace-nowrap"
                          >
                            Gift
                          </button>
                          {confirmRemove === f.username ? (
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() => { handleConfirmRemoveFriend(f.username); setConfirmRemove(null); }}
                                className="px-2 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition bg-[var(--status-error-soft)] text-[var(--status-error)] hover:bg-[var(--status-error)] hover:text-[var(--text-on-status)] whitespace-nowrap"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRemove(null)}
                                className="px-2 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition text-[var(--text-muted)] hover:text-[var(--status-error)] whitespace-nowrap"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmRemove(f.username)}
                              className="px-2 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition text-[var(--text-muted)] hover:text-[var(--status-error)] whitespace-nowrap"
                            >
                              <UserX className="w-3 h-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {offlineFriends.length > 0 && (
                  <div className="space-y-1 min-w-0">
                    <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] mb-1 uppercase tracking-wider">Offline ({offlineFriends.length})</p>
                    {offlineFriends.map((f) => (
                      <div
                        key={f.username}
                        className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 flex items-center justify-between gap-3 hover:bg-[var(--bg-recessed)] transition min-w-0"
                        style={{ borderColor: borderClr }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <AvatarGlyph kind={f.avatar} size={20} decorative />
                            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[var(--bg-surface)] bg-[var(--text-muted)]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[var(--text-primary)] truncate">{f.username}</p>
                            <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] truncate">Offline</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => { setSelectedFriend(f.username); setActiveTab('gifts'); }}
                            className="px-3 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition border border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)] hover:bg-[var(--accent-secondary)] hover:text-[var(--text-on-accent)] whitespace-nowrap"
                          >
                            Gift
                          </button>
                          {confirmRemove === f.username ? (
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() => { handleConfirmRemoveFriend(f.username); setConfirmRemove(null); }}
                                className="px-2 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition bg-[var(--status-error-soft)] text-[var(--status-error)] hover:bg-[var(--status-error)] hover:text-[var(--text-on-status)] whitespace-nowrap"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRemove(null)}
                                className="px-2 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition text-[var(--text-muted)] hover:text-[var(--status-error)] whitespace-nowrap"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmRemove(f.username)}
                              className="px-2 py-1.5 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-mono font-bold transition text-[var(--text-muted)] hover:text-[var(--status-error)] whitespace-nowrap"
                            >
                              <UserX className="w-3 h-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {friends.length === 0 && !friendsLoading && (
                  <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-6 text-center text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">
                    No friends yet. Add someone to start chatting!
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══════════════════════ TAB 3: GIFT BOOKS ══════════════════════ */}
          {activeTab === 'gifts' && (
            <div className="space-y-4 min-w-0">
              <div className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 space-y-3">
                <p className="font-bold text-sm flex items-center gap-2 text-[var(--text-primary)]">
                  <Share2 className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  Send a Book Gift
                </p>

                <div className="space-y-2 min-w-0">
                  <label className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] block whitespace-nowrap">Friend to gift:</label>
                  <select
                    value={selectedFriend}
                    onChange={(e) => setSelectedFriend(e.target.value)}
                    className="w-full p-2.5 rounded-[var(--radius-sm)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                    disabled={friends.length === 0}
                  >
                    <option value="">Select a friend…</option>
                    {friends.map((f) => (
                      <option key={f.username} value={f.username}>
                        <AvatarGlyph kind={f.avatar} size={14} decorative /> {f.username}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 min-w-0">
                  <label className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] block whitespace-nowrap">Book to gift:</label>
                  <select
                    value={selectedBook}
                    onChange={(e) => setSelectedBook(e.target.value)}
                    className="w-full p-2.5 rounded-[var(--radius-sm)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  >
                    {allBooks.map((b) => (
                      <option key={b.id} value={b.id}>{b.title}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 min-w-0">
                  <label className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] block whitespace-nowrap">Gift note:</label>
                  <input
                    type="text"
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder="Write a short message…"
                    className="w-full p-2.5 rounded-[var(--radius-sm)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSendGift}
                  disabled={!selectedFriend || !user}
                  className="w-full py-2.5 rounded-[var(--radius-md)] text-sm font-bold transition shadow-[var(--shadow-raised)] disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
                  style={{ background: 'linear-gradient(to right, var(--accent-primary), var(--accent-secondary))', color: 'var(--text-on-accent)' }}
                >
                  <Gift className="w-4 h-4" aria-hidden="true" />
                  <span>Send Gift (+100 XP & +50 Coins)</span>
                </button>
              </div>

              {giftMsg && (
                <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--status-success)] bg-[var(--status-success-soft)] p-3 text-[var(--text-meta-size)] font-mono text-[var(--status-success)] text-center">
                  {giftMsg}
                </div>
              )}

              <div className="space-y-2 min-w-0">
                <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap flex items-center gap-2">
                  <BookOpen className="w-3 h-3" aria-hidden="true" />
                  Gifts Received ({sharedBooks.length})
                </p>
                {sharedBooks.length === 0 ? (
                  <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-6 text-center text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">
                    No book gifts received yet.
                  </div>
                ) : (
                  sharedBooks.map((sb) => (
                    <div
                      key={sb.id}
                      className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 flex items-center justify-between gap-3"
                      style={{ borderColor: 'var(--accent-primary-soft)', background: 'var(--accent-primary-soft)' }}
                    >
                      <div className="flex items-center gap-3">
                        <BookOpen className="w-6 h-6 text-[var(--accent-secondary)] shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[var(--text-primary)] truncate">{sb.bookTitle}</p>
                          <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)] truncate">From {sb.sender} · "{sb.message}"</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleClaimGift(sb)}
                        className="px-3 py-1.5 rounded-[var(--radius-sm)] text-xs font-bold transition bg-[var(--status-success-soft)] hover:bg-[var(--status-success)] text-[var(--status-success)] shrink-0 whitespace-nowrap"
                      >
                        Claim <Sparkles className="w-3 h-3 ml-1" aria-hidden="true" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </Modal>
  );
};
