import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  MessageSquare, Send, Users, Link, Copy, Check, WifiOff,
  BookOpen, ChevronLeft, Plus, ShieldCheck, Clock,
} from 'lucide-react';
import { UserAccount, ChatMessage } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { AvatarGlyph } from './ui/AvatarGlyph';
import { Numeric } from './ui/Numeric';

interface ChatPageProps {
  user: UserAccount | null;
  onBackToLibrary: () => void;
}

function generateRoomId() {
  const words = ['shadow', 'raven', 'tome', 'cipher', 'oracle', 'vault', 'rune', 'grimoire', 'phantom', 'obsidian'];
  const word = words[Math.floor(Math.random() * words.length)];
  const num = Math.floor(Math.random() * 9000) + 1000;
  return `${word}-${num}`;
}

export const ChatPage: React.FC<ChatPageProps> = ({
  user,
  onBackToLibrary,
}) => {
  const { theme } = useTheme();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // ── UI state ─────────────────────────────────────────────────────────────
  const [view, setView] = useState<'lobby' | 'chat'>('lobby');
  const [roomId, setRoomId] = useState('');
  const [roomInput, setRoomInput] = useState('');
  const [inputText, setInputText] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isJoined, setIsJoined] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<Array<{ socketId: string; username: string; avatar: string }>>([]);
  const [connectionError, setConnectionError] = useState('');
  const [copied, setCopied] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  // ── Friends / directory (local directory — in a production app this comes from an API) ──
  const [friends, setFriends] = useState<Array<{ id: string; name: string; avatar: string; status: 'online' | 'offline' }>>([
    { id: 'f1', name: 'PixelWitch', avatar: 'wizard', status: 'online' },
    { id: 'f2', name: 'DragonSlayer99', avatar: 'dragon', status: 'online' },
    { id: 'f3', name: 'NeonPhantom', avatar: 'phantom', status: 'offline' },
    { id: 'f4', name: 'VoidScribe', avatar: 'raven', status: 'online' },
  ]);

  // ── Scroll messages to bottom ────────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, view]);

  // ── Auto-join a room shared via URL hash (#chat-<room>) ──────────────────
  useEffect(() => {
    if (isJoined || view === 'chat') return;
    const hash = window.location.hash;
    const match = hash.match(/^#chat-([a-z0-9-]+)$/);
    if (!match || !user) return;
    joinRoom(match[1]);
  }, [user, view, isJoined]);

  // ── Socket lifecycle ─────────────────────────────────────────────────────
  useEffect(() => {
    const socket = io(window.location.origin, {
      transports: ['websocket', 'polling'],
      auth: { username: user?.username ?? 'guest', avatar: user?.avatar ?? 'raven' },
    });
    socketRef.current = socket;

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => {
      setIsConnected(false);
      setConnectionError('Disconnected from the chat realm.');
    });
    socket.on('connect_error', () => {
      setIsConnected(false);
      setConnectionError('Could not reach the chat server. Is the app running?');
    });

    socket.on('chat_history', (history: Array<{ id: string; sender: string; avatar: string; text: string; timestamp: string }>) => {
      setMessages(history.map((m) => ({
        ...m,
        isCurrentUser: m.sender === user?.username,
      })));
    });

    socket.on('new_message', (msg: { id: string; sender: string; avatar: string; text: string; timestamp: string }) => {
      setMessages((prev) => [
        ...prev,
        { ...msg, isCurrentUser: msg.sender === user?.username },
      ]);
    });

    socket.on('room_users', (users: Array<{ socketId: string; username: string; avatar: string }>) => {
      setOnlineUsers(users);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user]);

  // ── Actions ──────────────────────────────────────────────────────────────
  const joinRoom = useCallback((id: string) => {
    if (!user) return;
    const cleanId = id.trim().toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 32) || generateRoomId();
    setRoomId(cleanId);
    setRoomInput(cleanId);
    socketRef.current?.emit('join_room', {
      roomId: cleanId,
      username: user.username,
      avatar: user.avatar,
    });
    setIsJoined(true);
    setView('chat');
    window.location.hash = `chat-${cleanId}`;
  }, [user]);

  const handleCreateRoom = () => {
    const id = generateRoomId();
    setRoomInput(id);
    joinRoom(id);
  };

  const handleJoinRoom = () => {
    if (!roomInput.trim()) return;
    joinRoom(roomInput.trim());
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !isJoined || !isConnected) return;
    socketRef.current?.emit('send_message', { text: inputText.trim() });
    setInputText('');
    if (inputRef.current) inputRef.current.focus();
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}${window.location.pathname}#chat-${roomId}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleLeaveRoom = () => {
    socketRef.current?.disconnect();
    socketRef.current = null;
    setIsConnected(false);
    setIsJoined(false);
    setView('lobby');
    setRoomId('');
    setRoomInput('');
    setMessages([]);
    setOnlineUsers([]);
    window.location.hash = '';
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center px-6">
        <div className="surface shadow-[var(--shadow-floating)] rounded-[var(--radius-lg)] p-10 border border-[var(--border-hairline)] max-w-md w-full">
          <ShieldCheck className="mb-4 w-12 h-12 text-[var(--accent-primary)] mx-auto" aria-hidden="true" />
          <h2 className="font-display text-title text-[var(--text-primary)] mb-2 leading-none">Enter the Vault First</h2>
          <p className="font-ui text-body text-[var(--text-secondary)] max-w-[var(--measure)] mx-auto mb-6">
            The Scholar Lounge is reserved for registered members. Log in to chat with friends in real-time.
          </p>
          <button
            type="button"
            onClick={onBackToLibrary}
            className="btn-primary whitespace-nowrap"
          >
            Return to Library
          </button>
        </div>
      </div>
    );
  }

  const meAvatarKind = user.avatar;
  const myUsername = user.username;

  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg-canvas)', color: 'var(--text-primary)' }}>
      {/* ─── Top Nav ─── */}
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-header)] px-4 sm:px-6 py-4 flex items-center justify-between z-20 sticky top-0">
        <button
          type="button"
          onClick={onBackToLibrary}
          className="flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium text-sm transition shadow-[var(--shadow-raised)] hover:bg-[var(--bg-elevated)]"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span className="whitespace-nowrap">Back to Library</span>
        </button>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] font-medium text-sm shadow-[var(--shadow-raised)]">
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-[var(--status-success)]' : 'bg-[var(--text-muted)]'} ${isConnected ? 'animate-pulse' : ''}`} />
            <span className="whitespace-nowrap">{isConnected ? 'Live' : 'Reconnecting…'}</span>
          </div>
          <button
            type="button"
            onClick={() => setView('lobby')}
            className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-[var(--radius-sm)] hover:bg-[var(--bg-recessed)] transition"
            title="Change room"
            aria-label="Change room"
          >
            <Users className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* ─── Body ─── */}
      <div className="flex-1 flex overflow-hidden">
        {/* ── Sidebar: Friends & Rooms ── */}
        <aside className="hidden md:flex flex-col w-80 border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-raised)]">
          <div className="p-5 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
              <h3 className="font-display text-title-sm text-[var(--text-primary)] font-semibold uppercase tracking-wider leading-none">Scholar Lounge</h3>
            </div>
            <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">
              Real-time conversations with fellow readers
            </p>
          </div>

          {/* Create / Join Room */}
          <div className="p-5 space-y-4 border-b border-[var(--border-hairline)]">
            <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap">Start a Room</p>
            <button
              type="button"
              onClick={handleCreateRoom}
              className="w-full btn-secondary whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Create New Room</span>
            </button>
            <div className="flex gap-2 mt-2">
              <input
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleJoinRoom()}
                placeholder="room code…"
                className="input flex-1 disabled:opacity-60"
                disabled={isJoined}
              />
              <button
                type="button"
                onClick={handleJoinRoom}
                disabled={!roomInput.trim() || isJoined}
                className="btn-secondary whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Join
              </button>
            </div>
          </div>

          {/* Friends Directory */}
          <div className="p-5 flex-1 overflow-y-auto">
            <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] uppercase tracking-wider mb-3 whitespace-nowrap">Friends</p>
            <div className="space-y-2">
              {friends.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    const directId = `dm-${f.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
                    setRoomInput(directId);
                    joinRoom(directId);
                  }}
                  className="flex items-center justify-between p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium text-sm transition-colors transition-transform transition-opacity hover:bg-[var(--bg-elevated)] hover:border-[var(--border-hairline)]"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <AvatarGlyph kind={f.avatar} size={20} decorative className="text-[var(--text-secondary)]" />
                      <span className={`absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-[var(--bg-surface)] ${f.status === 'online' ? 'bg-[var(--status-success)]' : 'bg-[var(--text-muted)]'}`} />
                    </div>
                    <div>
                      <p className="font-mono text-sm text-[var(--text-primary)] font-bold">{f.name}</p>
                      <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">
                        {f.status === 'online' ? 'Available to chat' : 'Offline'}
                      </p>
                    </div>
                  </div>
                  <ShieldCheck className="w-3 h-3 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* ── Main: Chat Room ── */}
        <main className="flex-1 flex flex-col min-w-0 bg-[var(--bg-canvas)]">
          {view === 'lobby' ? (
            <div className="flex flex-col items-center justify-center flex-1 p-8 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] mb-6 shadow-[var(--shadow-raised)]">
                <MessageSquare className="w-10 h-10 text-[var(--text-secondary)]" aria-hidden="true" />
              </div>
              <h2 className="font-display text-headline text-[var(--text-primary)] mb-2 leading-none">Step into the Lounge</h2>
              <p className="font-ui text-lead text-[var(--text-secondary)] mb-8 max-w-[var(--measure)] mx-auto leading-relaxed">
                Create a room or join one with a code. Copy the link and send it to a friend — messages appear instantly for everyone in the room.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
                <button
                  type="button"
                  onClick={handleCreateRoom}
                  className="flex-1 btn-primary whitespace-nowrap"
                >
                  <span className="hidden sm:inline">Create a Room</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToLibrary}
                  className="flex-1 btn-secondary whitespace-nowrap"
                >
                  Browse Library
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              {/* Room Header */}
              <div className="border-b border-[var(--border-hairline)] px-6 py-3 flex items-center justify-between bg-[var(--bg-surface)] sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-[var(--radius-md)] flex items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-recessed)] text-xs font-mono font-bold shadow-[var(--shadow-pressed)]">
                    {roomId.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-display text-title-sm text-[var(--text-primary)] leading-none">#{roomId}</p>
                    <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">
                      <Numeric value={onlineUsers.length} /> {onlineUsers.length === 1 ? 'scholar' : 'scholars'} online
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[var(--radius-pill)] border text-[var(--text-meta-size)] font-medium whitespace-nowrap`} style={{
                    backgroundColor: isConnected ? 'var(--status-success-soft)' : 'var(--status-error-soft)',
                    borderColor: isConnected ? 'var(--status-success)' : 'var(--status-error)',
                    color: isConnected ? 'var(--status-success)' : 'var(--status-error)',
                  }}>
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: isConnected ? 'var(--status-success)' : 'var(--status-error)' }} />
                    {isConnected ? 'Connected' : 'Disconnected'}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-[var(--radius-sm)] hover:bg-[var(--bg-recessed)] transition"
                    title={copied ? 'Link copied!' : 'Copy room link'}
                    aria-label={copied ? 'Link copied!' : 'Copy room link'}
                  >
                    {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Link className="w-4 h-4" aria-hidden="true" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleLeaveRoom}
                    className="px-3 py-1.5 rounded-[var(--radius-sm)] border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] font-medium text-sm whitespace-nowrap transition hover:bg-[var(--status-error)] hover:text-[var(--text-on-status)]"
                  >
                    Leave Room
                  </button>
                </div>
              </div>

              {/* Typing indicator (local only) */}
              {typingUsers.length > 0 && (
                <div className="px-6 py-2 font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">
                  {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is typing…' : 'are typing…'}
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 sm:px-6 pb-24">
                {messages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <Clock className="w-12 h-12 text-[var(--text-muted)] mb-3" aria-hidden="true" />
                    <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)]">No messages yet. Say the first word.</p>
                  </div>
                )}
                {messages.map((m) => (
                  <div key={m.id} className={`w-full flex ${m.isCurrentUser ? 'justify-end' : 'justify-start'}`}>
                    {m.isCurrentUser ? null : (
                      <div className="w-8 h-8 rounded-[var(--radius-md)] flex items-center justify-center shrink-0 border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-meta-size)] font-bold shadow-[var(--shadow-raised)] mb-0.5">
                        <AvatarGlyph kind={m.avatar} size={16} decorative />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] px-3 py-2.5 rounded-[var(--radius-md)] rounded-${m.isCurrentUser ? 'tl-none' : 'tr-none'} text-sm leading-relaxed whitespace-pre-wrap break-words font-mono shadow-[var(--shadow-raised)] border`}
                      style={{
                        background: m.isCurrentUser
                          ? 'var(--accent-primary-soft)'
                          : 'var(--bg-recessed)',
                        borderColor: m.isCurrentUser
                          ? 'var(--accent-primary)'
                          : 'var(--border-hairline)',
                        color: m.isCurrentUser
                          ? 'var(--text-on-accent)'
                          : 'var(--text-primary)',
                      }}
                    >
                      <div className="flex items-baseline gap-1.5 mb-1">
                        {!m.isCurrentUser && (
                          <span className="text-[var(--text-meta-size)] font-bold text-[var(--accent-secondary-strong)]">{m.sender}</span>
                        )}
                        <span className="text-[var(--text-meta-size)] text-[var(--text-muted)] font-mono">{m.timestamp}</span>
                      </div>
                      <p className="m-0">{m.text}</p>
                    </div>
                    {m.isCurrentUser ? (
                      <div className="w-8 h-8 rounded-[var(--radius-md)] flex items-center justify-center shrink-0 border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-meta-size)] font-bold shadow-[var(--shadow-raised)] mb-0.5">
                        <AvatarGlyph kind={meAvatarKind} size={16} decorative />
                      </div>
                    ) : null}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="border-t border-[var(--border-hairline)] px-4 sm:px-6 py-3 bg-[var(--bg-surface)]">
                <form onSubmit={handleSendMessage} className="flex gap-2 max-w-4xl mx-auto">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type a message…"
                    disabled={!isJoined || !isConnected}
                    className="input whitespace-nowrap disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim() || !isJoined || !isConnected}
                    className="btn-primary whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
                {connectionError && (
                  <div className="mx-auto max-w-4xl mt-2 p-3 rounded-[var(--radius-sm)] border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] font-mono text-[var(--text-meta-size)]">
                    <WifiOff className="w-3 h-3 mr-1.5" aria-hidden="true" /> {connectionError}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>

        {/* ── Right Sidebar: Online Users ── */}
        <aside className="hidden md:flex flex-col w-72 border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[var(--shadow-raised)]">
          <div className="p-4 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-[var(--text-secondary)]" aria-hidden="true" />
              <h3 className="font-mono text-[var(--text-meta-size)] font-bold uppercase tracking-wider">Present</h3>
            </div>
            <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">
              <Numeric value={onlineUsers.length} /> in this room
            </p>
          </div>
          <div className="p-3 flex-1 overflow-y-auto space-y-2">
            {onlineUsers.length === 0 ? (
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] text-center py-4">No one else yet.</p>
            ) : (
              onlineUsers.map((u) => (
                <div key={u.socketId} className="flex items-center gap-2.5 p-2 rounded-[var(--radius-sm)] border border-transparent hover:border-[var(--border-hairline)] hover:bg-[var(--bg-recessed)] transition group">
                  <div className="w-7 h-7 rounded-[var(--radius-sm)] flex items-center justify-center shrink-0 border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-meta-size)] font-bold shadow-[var(--shadow-raised)]">
                    <AvatarGlyph kind={u.avatar} size={14} decorative />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-mono text-sm text-[var(--text-primary)] truncate">{u.username}</p>
                    <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">
                      {u.username === myUsername ? 'You' : 'Online'}
                    </p>
                  </div>
                  <span className={`w-2 h-2 rounded-full shrink-0`} style={{ backgroundColor: isConnected ? 'var(--status-success)' : 'var(--text-muted)' }} />
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

