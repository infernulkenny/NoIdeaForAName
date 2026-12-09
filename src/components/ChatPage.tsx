import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  MessageSquare, Send, Users, Link, Copy, Check, WifiOff,
  BookOpen, ChevronLeft, Plus, ShieldCheck, Clock,
} from 'lucide-react';
import { UserAccount, ChatMessage } from '../types';
import { useTheme } from '../themes/ThemeContext';

interface ChatPageProps {
  user: UserAccount | null;
  onBackToLibrary: () => void;
}

// ─── Avatar emoji map (matches the rest of the app) ──────────────────────────
const AVATAR_MAP: Record<string, string> = {
  gargoyle: '🗿', phantom: '👻', dragon: '🐉', raven: '🐦‍⬛',
  alchemist: '⚗️', vampire: '🧛', wizard: '🧙', cyberpunk: '🤖',
};
function getAvatarEmoji(avatar?: string) {
  if (!avatar) return '📚';
  return AVATAR_MAP[avatar] || '📚';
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
    { id: 'f1', name: 'PixelWitch', avatar: '🧙‍♀️', status: 'online' },
    { id: 'f2', name: 'DragonSlayer99', avatar: '🐉', status: 'online' },
    { id: 'f3', name: 'NeonPhantom', avatar: '👻', status: 'offline' },
    { id: 'f4', name: 'VoidScribe', avatar: '📜', status: 'online' },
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
      auth: { username: user?.username ?? 'guest', avatar: getAvatarEmoji(user?.avatar) },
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
      avatar: getAvatarEmoji(user.avatar),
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

  // ── Shared style helpers ─────────────────────────────────────────────────
  const borderClr = `${theme.colors.primary}40`;
  const surface = 'rgba(16, 14, 22, 0.6)';
  const inputStyle: React.CSSProperties = {
    borderColor: `${theme.colors.primary}60`,
    color: theme.colors.textPrimary,
    background: 'rgba(0,0,0,0.45)',
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center px-6">
        <div className="p-8 rounded-3xl border border-[#2a1a1a] bg-black/60 backdrop-blur-sm shadow-2xl max-w-md w-full">
          <ShieldCheck className="mb-4 w-12 h-12 text-[#7a7a7a]" />
          <h2 className="font-cinzel text-xl text-[#e5e5e5] mb-2">Enter the Vault First</h2>
          <p className="font-mono text-xs text-[#7a7a7a] mb-6">
            The Scholar Lounge is reserved for registered members. Log in to chat with friends in real-time.
          </p>
          <button
            onClick={onBackToLibrary}
            className="w-full py-3 rounded-xl font-mono font-bold text-xs uppercase tracking-wider bg-[#8b0000] hover:bg-[#a00000] text-white transition shadow-lg"
          >
            Return to Library
          </button>
        </div>
      </div>
    );
  }

  const meAvatar = getAvatarEmoji(user.avatar);
  const myUsername = user.username;

  const panelGradient = `linear-gradient(180deg, ${theme.colors.bgHeader}, ${theme.colors.bgBase})`;

  return (
    <div
      className="flex flex-col min-h-screen"
      style={{
        background: panelGradient,
        color: theme.colors.textPrimary,
      }}
    >
      {/* ─── Top Nav ─── */}
      <header className="border-b border-[#2a1a1a] bg-black/40 backdrop-blur-md px-4 sm:px-6 py-4 flex items-center justify-between z-20">
        <button
          onClick={onBackToLibrary}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#2a1a1a] hover:bg-white/5 transition text-sm font-mono"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Library</span>
        </button>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2a1a1a] bg-black/40 text-xs font-mono">
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-gray-600'}`} />
            <span>{isConnected ? 'Live' : 'Reconnecting…'}</span>
          </div>
          <button
            onClick={() => setView('lobby')}
            className="p-2 rounded-lg hover:bg-white/5 text-[#7a7a7a] hover:text-white transition"
            title="Change room"
          >
            <Users className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ─── Body ─── */}
      <div className="flex-1 flex overflow-hidden">
        {/* ── Sidebar: Friends & Rooms ── */}
        <aside className="hidden md:flex flex-col w-80 border-r border-[#2a1a1a] bg-black/30">
          <div className="p-5 border-b border-[#2a1a1a]">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-5 h-5 text-[#7b1f2e]" />
              <h3 className="font-cinzel text-sm font-semibold uppercase tracking-wider">Scholar Lounge</h3>
            </div>
            <p className="font-mono text-[10px] text-[#7a7a7a]">
              Real-time conversations with fellow readers
            </p>
          </div>

          {/* Create / Join Room */}
          <div className="p-5 space-y-4 border-b border-[#2a1a1a]">
            <p className="font-mono text-xs text-[#7a7a7a] uppercase tracking-wider">Start a Room</p>
            <button
              onClick={handleCreateRoom}
              className="w-full py-3 rounded-xl border border-[#2a1a1a] bg-white/5 hover:bg-white/10 flex items-center justify-center gap-2 text-xs font-mono font-bold transition-all group"
            >
              <Plus className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              <span>Create New Room</span>
            </button>
            <div className="flex gap-1">
              <input
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleJoinRoom()}
                placeholder="room code…"
                className="flex-1 px-3 py-2 rounded-lg border border-[#2a1a1a] text-xs font-mono focus:outline-none focus:border-[#8b0000]"
                style={inputStyle}
                disabled={isJoined}
              />
              <button
                onClick={handleJoinRoom}
                disabled={!roomInput.trim() || isJoined}
                className="px-3 py-2 rounded-lg border border-[#2a1a1a] text-xs font-mono font-bold disabled:opacity-40 disabled:cursor-not-allowed transition bg-[#8b0000]/10 hover:bg-[#8b0000]/20"
              >
                Join
              </button>
            </div>
          </div>

          {/* Friends Directory */}
          <div className="p-5 flex-1 overflow-y-auto">
            <p className="font-mono text-xs text-[#7a7a7a] uppercase tracking-wider mb-3">Friends</p>
            <div className="space-y-2">
              {friends.map((f) => (
                <button
                  key={f.id}
                  onClick={() => {
                    // Open a direct room named after the friend (shareable)
                    const directId = `dm-${f.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
                    setRoomInput(directId);
                    joinRoom(directId);
                  }}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-[#2a1a1a] bg-white/5 hover:bg-white/10 transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <span className="text-lg">{f.avatar}</span>
                      <span className={`absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-black ${f.status === 'online' ? 'bg-emerald-400' : 'bg-gray-600'}`} />
                    </div>
                    <div>
                      <p className="text-xs font-mono font-bold">{f.name}</p>
                      <p className="text-[10px] text-[#7a7a7a]">
                        {f.status === 'online' ? 'Available to chat' : 'Offline'}
                      </p>
                    </div>
                  </div>
                  <ShieldCheck className="w-3 h-3 text-[#7a7a7a] group-hover:text-emerald-400 transition" />
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* ── Main: Chat Room ── */}
        <main className="flex-1 flex flex-col min-w-0 bg-[#0a090e]">
          {view === 'lobby' ? (
            <div className="flex flex-col items-center justify-center flex-1 p-8 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border border-[#2a1a1a] bg-white/5 mb-6">
                <MessageSquare className="w-10 h-10 text-[#7a7a7a]" />
              </div>
              <h2 className="font-cinzel text-2xl font-light mb-2">Step into the Lounge</h2>
              <p className="font-mono text-xs text-[#7a7a7a] mb-8 max-w-xs leading-relaxed">
                Create a room or join one with a code. Copy the link and send it to a friend — messages appear instantly for everyone in the room.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
                <button
                  onClick={handleCreateRoom}
                  className="flex-1 py-4 rounded-xl font-mono font-bold text-xs uppercase tracking-wider bg-[#8b0000] hover:bg-[#a00000] text-white shadow-lg hover:shadow-[#7b1f2e]/40 transition"
                >
                  ✨ Create a Room
                </button>
                <button
                  onClick={onBackToLibrary}
                  className="flex-1 py-4 rounded-xl font-mono font-bold text-xs uppercase tracking-wider border border-[#2a1a1a] bg-white/5 hover:bg-white/10 text-[#e5e5e5] transition"
                >
                  Browse Library
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              {/* Room Header */}
              <div className="border-b border-[#2a1a1a] px-6 py-3 flex items-center justify-between bg-black/40 backdrop-blur">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center border border-[#2a1a1a] bg-white/10 text-xs font-mono font-bold shadow-inner">
                    {roomId.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-cinzel text-sm font-semibold">#{roomId}</p>
                    <p className="font-mono text-[10px] text-[#7a7a7a]">
                      {onlineUsers.length} {onlineUsers.length === 1 ? 'scholar' : 'scholars'} online
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border ${
                      isConnected
                        ? 'bg-emerald-950/30 border-emerald-700/50 text-emerald-300'
                        : 'bg-red-950/30 border-red-700/50 text-red-300'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'}`} />
                    {isConnected ? 'Connected' : 'Disconnected'}
                  </span>
                  <button
                    onClick={handleCopyLink}
                    className="p-2 rounded hover:bg-white/5 text-[#7a7a7a] hover:text-white transition"
                    title={copied ? 'Link copied!' : 'Copy room link'}
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Link className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={handleLeaveRoom}
                    className="px-3 py-1.5 rounded-lg border border-red-700/50 text-red-400 text-xs font-mono hover:bg-red-950/20 transition"
                  >
                    Leave Room
                  </button>
                </div>
              </div>

              {/* Typing indicator (local only) */}
              {typingUsers.length > 0 && (
                <div className="px-6 py-2 font-mono text-[11px] text-[#7a7a7a]">
                  {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is typing…' : 'are typing…'}
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 sm:px-6 pb-20 scroll-smooth">
                {messages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <Clock className="w-12 h-12 text-[#2a1a1a] mb-3" />
                    <p className="font-mono text-xs text-[#5a545c]">No messages yet. Say the first word. 👋</p>
                  </div>
                )}
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`w-full flex ${m.isCurrentUser ? 'justify-end' : 'justify-start'} animate-[fadeIn_0.3s_ease-out]`}
                  >
                    {m.isCurrentUser ? null : (
                      <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 border border-[#2a1a1a] bg-white/10 text-xs font-bold shadow-inner mb-0.5">
                        {m.avatar}
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] px-3 py-2.5 rounded-2xl rounded-${m.isCurrentUser ? 'tl-none' : 'tr-none'} text-sm leading-relaxed whitespace-pre-wrap break-words font-mono text-[13px] shadow-lg border`}
                      style={{
                        background: m.isCurrentUser
                          ? `${theme.colors.primary}25`
                          : 'rgba(255,255,255,0.04)',
                        borderColor: m.isCurrentUser
                          ? `${theme.colors.primary}60`
                          : 'rgba(255,255,255,0.08)',
                        color: theme.colors.textPrimary,
                      }}
                    >
                      <div className="flex items-baseline gap-1.5 mb-1">
                        {!m.isCurrentUser && (
                          <span className="text-[10px] font-bold text-amber-300">{m.sender}</span>
                        )}
                        <span className="text-[10px] text-[#7a7a7a] font-mono">{m.timestamp}</span>
                      </div>
                      <p className="m-0">{m.text}</p>
                    </div>
                    {m.isCurrentUser ? (
                      <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 border border-[#2a1a1a] bg-[#8b0000] text-white text-xs font-bold shadow-inner mb-0.5">
                        {meAvatar}
                      </div>
                    ) : null}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="border-t border-[#2a1a1a] px-4 sm:px-6 py-3 bg-black/50 backdrop-blur">
                <form onSubmit={handleSendMessage} className="flex gap-2 max-w-4xl mx-auto">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type a message…"
                    disabled={!isJoined || !isConnected}
                    className="flex-1 px-4 py-3 rounded-xl border border-[#2a1a1a] text-sm font-mono focus:outline-none focus:border-[#8b0000] focus:ring-1 focus:ring-[#8b0000] disabled:opacity-50 disabled:cursor-not-allowed"
                    style={inputStyle}
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim() || !isJoined || !isConnected}
                    className="px-5 py-3 rounded-xl border border-[#2a1a1a] text-sm font-mono font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all bg-[#8b0000] hover:bg-[#a00000] text-white shadow-lg hover:shadow-[#7b1f2e]/30"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
                {connectionError && (
                  <div className="mx-auto max-w-4xl mt-2 p-2.5 rounded-lg border border-red-700/50 bg-red-950/20 text-[11px] font-mono text-red-300">
                    <WifiOff className="w-3 h-3 mr-1.5" /> {connectionError}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>

        {/* ── Right Sidebar: Online Users ── */}
        <aside className="hidden md:flex flex-col w-72 border-l border-[#2a1a1a] bg-black/30">
          <div className="p-4 border-b border-[#2a1a1a]">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-[#7a7a7a]" />
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider">Present</h3>
            </div>
            <p className="font-mono text-[10px] text-[#7a7a7a]">
              {onlineUsers.length} in this room
            </p>
          </div>
          <div className="p-3 flex-1 overflow-y-auto space-y-2">
            {onlineUsers.length === 0 ? (
              <p className="font-mono text-[11px] text-[#5a545c] text-center py-4">No one else yet.</p>
            ) : (
              onlineUsers.map((u) => (
                <div
                  key={u.socketId}
                  className="flex items-center gap-2.5 p-2 rounded-lg border border-transparent hover:border-white/5 hover:bg-white/5 transition group"
                >
                  <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 border border-[#2a1a1a] bg-white/10 text-[10px] font-bold shadow-inner group-hover:border-[#8b0000] transition">
                    {u.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono truncate">{u.username}</p>
                    <p className="text-[9px] text-[#7a7a7a]">
                      {u.username === myUsername ? 'You' : u.socketId === onlineUsers[0]?.socketId ? 'Online' : 'Online'}
                    </p>
                  </div>
                  <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-gray-600'}`} />
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
