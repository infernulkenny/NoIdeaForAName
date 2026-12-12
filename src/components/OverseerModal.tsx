import React, { useState, useEffect } from 'react';
import { UserAccount } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { Shield, X, Search, User, CheckCircle, Clock, BookOpen, TrendingUp, AlertTriangle, Lock, Key, LogIn } from 'lucide-react';

const OVERSEER_USERNAME = 'overseer';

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

interface OverseerModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
}

export const OverseerModal: React.FC<OverseerModalProps> = ({
  isOpen,
  onClose,
  user,
}) => {
  const { theme } = useTheme();
  const [allUsers, setAllUsers] = useState<UserAccount[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserAccount | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const borderClr = `${theme.colors.primary}40`;
  const isOverseerUser = user?.username === OVERSEER_USERNAME;

  useEffect(() => {
    if (isOpen && isOverseerUser && !verified) {
      setVerified(false);
      setPassword('');
    }
  }, [isOpen, isOverseerUser, verified]);

  const handleVerifyPassword = async () => {
    if (!password.trim()) {
      setPasswordError('Enter the overseer password');
      return;
    }
    try {
      const data = await apiFetch('/api/overseer/verify', {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      if (data.verified) {
        setVerified(true);
        setPasswordError('');
        setPassword('');
        loadUsers();
      } else {
        setPasswordError('Invalid password');
      }
    } catch (err: any) {
      setPasswordError(err.message || 'Verification failed');
    }
  };

  const loadUsers = async () => {
    if (!verified) return;
    setLoading(true);
    try {
      const data = await apiFetch(`/api/overseer/users?overseer=${OVERSEER_USERNAME}`);
      setAllUsers(data.users || []);
    } catch (err: any) {
      setMsg(`⚠️ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const viewUser = async (username: string) => {
    try {
      const data = await apiFetch(`/api/overseer/users/${encodeURIComponent(username)}?overseer=${OVERSEER_USERNAME}`);
      setSelectedUser(data.user);
    } catch (err: any) {
      setMsg(`⚠️ ${err.message}`);
    }
    setTimeout(() => setMsg(null), 4000);
  };

  if (!isOpen) return null;

  // Not the overseer username at all
  if (!isOverseerUser) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md">
        <div className="relative w-full max-w-md rounded-2xl border-2 border-red-500/50 shadow-2xl overflow-hidden flex flex-col"
          style={{
            background: `linear-gradient(180deg, ${theme.colors.bgHeader}, ${theme.colors.bgBase})`,
            borderColor: theme.colors.primary,
            color: theme.colors.textPrimary,
          }}
        >
          <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: borderClr }}>
            <h3 className="font-cinzel text-lg font-bold" style={{ color: theme.colors.textPrimary }}>
              Overseer Access 👁️
            </h3>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-black/30 text-gray-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-8 text-center">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="font-cinzel text-lg text-[#e5e5e5] mb-2">Overseer Access Denied</h3>
            <p className="font-mono text-sm text-[#7a7a7a] mb-4">
              Only the Overseer account can view all user data.
            </p>
            <p className="font-mono text-xs text-purple-400 mb-6">
              To access: log in with username <span className="text-amber-400">overseer</span>
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-xl border border-[#8b0000] text-[#8b0000] bg-black/40 font-mono text-xs font-bold hover:bg-[#8b0000] hover:text-white transition"
            >
              Understood
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Password login screen
  if (!verified) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md">
        <div className="relative w-full max-w-md rounded-2xl border-2 shadow-2xl overflow-hidden flex flex-col"
          style={{
            background: `linear-gradient(180deg, ${theme.colors.bgHeader}, ${theme.colors.bgBase})`,
            borderColor: theme.colors.primary,
            boxShadow: `0 0 40px ${theme.colors.accentGlow}`,
            color: theme.colors.textPrimary,
          }}
        >
          <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: borderClr }}>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl border" style={{ background: `${theme.colors.primary}20`, borderColor: theme.colors.primary }}>
                <Lock className="w-5 h-5" style={{ color: theme.colors.primary }} />
              </div>
              <h3 className="font-cinzel text-lg font-bold" style={{ color: theme.colors.textPrimary }}>
                Overseer Login 🔐
              </h3>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-black/30 text-gray-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-8 text-center">
            <Key className="w-12 h-12 text-amber-400 mx-auto mb-4 animate-pulse" />
            <h3 className="font-cinzel text-lg text-[#e5e5e5] mb-2">Enter Overseer Password</h3>
            <p className="text-xs font-mono text-[#7a7a7a] mb-6">
              Overseer access is restricted. Enter the password to view all scholar data.
            </p>

            {passwordError && (
              <div className="mb-4 p-2 rounded-lg border border-red-700/50 bg-red-950/20 text-xs font-mono text-red-300">
                {passwordError}
              </div>
            )}

            <div className="flex flex-col items-center gap-3">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleVerifyPassword()}
                placeholder="Overseer password…"
                className="w-full px-4 py-3 rounded-xl bg-black border border-gray-700 text-sm font-mono text-white placeholder-[#4a4a4a] focus:outline-none focus:border-[#8b0000]"
              />
              <button
                onClick={handleVerifyPassword}
                disabled={!password.trim()}
                className="w-full py-3 rounded-xl text-sm font-mono font-bold transition-all disabled:opacity-40 shadow"
                style={{ background: `linear-gradient(to right, #8b0000, #a00000)`, color: 'white' }}
              >
                Unlock Overseer Archive 🔑
              </button>
            </div>

            <p className="mt-4 text-[10px] text-[#5a545c] font-mono">
              Default password: <span className="text-amber-400">athenaeum2026</span><br />
              Change it: set <span className="text-purple-400">OVERSEER_PASSWORD</span> in Render Environment Variables
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Main overseer panel (verified)
  const filteredUsers = allUsers.filter((u) =>
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const xpBar = (xp: number) => {
    let level = 1;
    let needed = 100;
    while (xp >= needed) {
      level += 1;
      needed = Math.floor(100 * Math.pow(1.5, level - 1));
    }
    const prevNeeded = level === 1 ? 0 : Math.floor(100 * Math.pow(1.5, level - 2));
    const progress = (xp - prevNeeded) / (needed - prevNeeded);
    return Math.min(100, Math.max(0, progress * 100));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md">
      <div
        className="relative w-full max-w-4xl rounded-2xl border-2 shadow-2xl overflow-hidden flex flex-col"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.bgHeader}, ${theme.colors.bgBase})`,
          borderColor: theme.colors.primary,
          boxShadow: `0 0 40px ${theme.colors.accentGlow}`,
          color: theme.colors.textPrimary,
          maxHeight: '92vh',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: borderClr }}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl border" style={{ background: `${theme.colors.primary}20`, borderColor: theme.colors.primary }}>
              <Shield className="w-5 h-5" style={{ color: theme.colors.primary }} />
            </div>
            <div>
              <h3 className="font-cinzel text-lg font-bold" style={{ color: theme.colors.textPrimary }}>
                Overseer Archive 👁️
              </h3>
              <p className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                Verified access — all scholar data
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setVerified(false)}
              className="p-2 rounded-lg hover:bg-black/30 text-[#7a7a7a] hover:text-white transition-colors"
              title="Lock archive"
            >
              <Lock className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-black/30 text-gray-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">

          {/* Overseer Status Bar */}
          <div className="p-4 rounded-xl border bg-black/30 flex items-center justify-between space-y-2 md:space-y-0" style={{ borderColor: borderClr }}>
            <div className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-amber-400" />
              <div>
                <p className="font-bold text-sm text-white">Overseer Online</p>
                <p className="text-xs text-purple-400/70 font-mono">
                  Total Scholars: {allUsers.length}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Search className="w-3 h-3 text-purple-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search users…"
                className="w-48 px-2 py-1.5 rounded-lg bg-black border border-gray-700 text-xs font-mono text-white focus:outline-none focus:border-[#8b0000]"
              />
            </div>
          </div>

          {msg && (
            <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500 text-xs font-mono text-emerald-200 text-center">
              {msg}
            </div>
          )}

          {/* User List */}
          <div className="space-y-1">
            <p className="font-mono text-xs text-purple-400/70 uppercase tracking-wider">
              Scholars ({filteredUsers.length})
            </p>

            {loading ? (
              <div className="p-4 text-center text-xs font-mono text-purple-400">
                Loading scholar records from the void…
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-6 text-center text-xs font-mono text-gray-500 bg-black/30 rounded-xl border border-gray-800">
                <User className="w-8 h-8 text-[#2a1a1a] mx-auto mb-2" />
                <p>No scholars registered yet.</p>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredUsers.map((u) => (
                  <button
                    key={u.username}
                    onClick={() => viewUser(u.username)}
                    className="flex items-center justify-between p-3 rounded-xl border border-[#2a1a1a] bg-black/40 hover:bg-black/60 hover:border-[#8b0000]/50 transition-all group cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full border border-[#8b0000]/30 flex items-center justify-center bg-black/20 text-xs font-bold">
                        {u.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-bold text-[#e5e5e5] truncate">{u.username}</p>
                          {u.title && (
                            <span className="text-[9px] font-mono text-amber-300/80">👑 {u.title}</span>
                          )}
                        </div>
                        <p className="text-xs font-mono text-[#7a7a7a]">
                          Level {u.level ?? 1} • 🔥 {u.readingStreak ?? 0} day streak • 🪙 {u.coins ?? 200}
                        </p>
                        <div className="w-full bg-[#0a0a0a] rounded-full h-1.5 mt-1 overflow-hidden border border-[#2a1a1a]">
                          <div
                            className="bg-gradient-to-r from-purple-500 to-amber-500 h-full"
                            style={{ width: `${xpBar(u.xp ?? 0)}%` }}
                          />
                        </div>
                        <p className="text-[9px] font-mono text-purple-400/60 mt-0.5">
                          XP: {u.xp ?? 0}
                        </p>
                      </div>
                    </div>
                    <CheckCircle className="w-4 h-4 text-purple-400/50 group-hover:text-purple-400 transition" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected User Detail */}
          {selectedUser && (
            <div className="mt-4 p-4 rounded-xl border bg-black/40 border-purple-500/30 shadow-xl shadow-purple-900/20">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border border-[#8b0000] flex items-center justify-center bg-black text-2xl font-bold">
                    {selectedUser.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-cinzel text-lg font-bold text-[#e5e5e5]">{selectedUser.username}</p>
                    <p className="text-xs font-mono text-[#7a7a7a]">
                      Level {selectedUser.level ?? 1} • Discount: {Math.round((1 - (selectedUser.discountRate ?? 1)) * 100)}% OFF
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="p-1.5 rounded hover:bg-white/10 text-[#7a7a7a] hover:text-white transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
                <div className="p-2 rounded-lg border border-[#2a1a1a] bg-black/30">
                  <p className="text-[#7a7a7a] truncate">XP</p>
                  <p className="text-[#e5e5e5] font-bold">{selectedUser.xp ?? 0}</p>
                </div>
                <div className="p-2 rounded-lg border border-[#2a1a1a] bg-black/30">
                  <p className="text-[#7a7a7a] truncate">Coins</p>
                  <p className="text-[#e5e5e5] font-bold">{selectedUser.coins ?? 200}</p>
                </div>
                <div className="p-2 rounded-lg border border-[#2a1a1a] bg-black/30">
                  <p className="text-[#7a7a7a] truncate">Streak</p>
                  <p className="text-[#e5e5e5] font-bold">{selectedUser.readingStreak ?? 0}</p>
                </div>
                <div className="p-2 rounded-lg border border-[#2a1a1a] bg-black/30">
                  <p className="text-[#7a7a7a] truncate">Books Read</p>
                  <p className="text-[#e5e5e5] font-bold">{selectedUser.booksCompleted?.length ?? 0}</p>
                </div>
              </div>

              <div className="mt-3 p-3 rounded-lg border border-[#2a1a1a] bg-[#0a0a0a]">
                <p className="text-[10px] font-mono text-[#7a7a7a] uppercase tracking-wider mb-2">Unlocked Books</p>
                <div className="flex flex-wrap gap-1">
                  {(selectedUser.unlockedBookIds ?? []).map((id) => (
                    <span key={id} className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#8b0000]/10 border border-[#8b0000]/30 text-[#8b0000]">
                      {id}
                    </span>
                  ))}
                  {(selectedUser.unlockedBookIds?.length ?? 0) === 0 && (
                    <p className="text-[10px] text-[#5a545c] font-mono">None yet.</p>
                  )}
                </div>
              </div>

              <div className="mt-3 p-3 rounded-lg border border-[#2a1a1a] bg-[#0a0a0a]">
                <p className="text-[10px] font-mono text-[#7a7a7a] uppercase tracking-wider mb-2">Ciphers Solved</p>
                <div className="flex flex-wrap gap-1">
                  {(selectedUser.solvedCiphers ?? []).map((id) => (
                    <span key={id} className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-950/20 border border-purple-700/30 text-purple-300">
                      {id}
                    </span>
                  ))}
                  {(selectedUser.solvedCiphers?.length ?? 0) === 0 && (
                    <p className="text-[10px] text-[#5a545c] font-mono">None yet.</p>
                  )}
                </div>
              </div>

              <div className="mt-3 p-3 rounded-lg border border-[#2a1a1a] bg-[#0a0a0a]">
                <p className="text-[10px] font-mono text-[#7a7a7a] uppercase tracking-wider mb-2">Inventory</p>
                <p className="text-[10px] text-[#5a545c] font-mono">
                  {JSON.stringify(selectedUser.inventory ?? {}, null, 2) || 'Empty'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
