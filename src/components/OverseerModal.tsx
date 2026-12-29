import React, { useState, useEffect } from 'react';
import { UserAccount } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { Modal } from './ui/Modal';
import {
  Shield, X, Search, User, CheckCircle, Clock, BookOpen, AlertTriangle, Lock, Key, Eye, Crown, Flame, CreditCard,
} from 'lucide-react';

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

  const borderClr = 'var(--border-hairline)';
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
      setMsg(`${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const viewUser = async (username: string) => {
    try {
      const data = await apiFetch(`/api/overseer/users/${encodeURIComponent(username)}?overseer=${OVERSEER_USERNAME}`);
      setSelectedUser(data.user);
    } catch (err: any) {
      setMsg(`${err.message}`);
    }
    setTimeout(() => setMsg(null), 4000);
  };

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

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={!isOverseerUser ? 'Overseer Access' : !verified ? 'Overseer Login' : 'Overseer Archive'}
      subtitle={!isOverseerUser ? 'Only the Overseer account can view all user data.' : !verified ? 'Enter the password to view all scholar data.' : 'Verified access — all scholar data'}
      maxW="min(94vw, 56rem)"
      showClose
      aria-label="Overseer archive"
    >
      <div className="flex flex-col h-full min-w-0">
        {/* ── Not the overseer username at all ── */}
        {!isOverseerUser && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-w-0">
            <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-lg)] border border-[var(--border-hairline)] p-8 text-center">
              <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-[var(--status-error)]" aria-hidden="true" />
              <h3 className="font-cinzel text-lg font-bold text-[var(--text-primary)]">Overseer Access Denied</h3>
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] mb-4">
                Only the Overseer account can view all user data.
              </p>
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] mb-6">
                To access: log in with username <span className="text-[var(--accent-primary)]">overseer</span>
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 rounded-[var(--radius-md)] border border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--bg-recessed)] font-mono text-[var(--text-meta-size)] font-bold hover:bg-[var(--accent-primary)] hover:text-[var(--text-on-accent)] transition whitespace-nowrap"
              >
                Understood
              </button>
            </div>
          </div>
        )}

        {/* ── Password login screen ── */}
        {isOverseerUser && !verified && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-w-0">
            <div className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-lg)] border border-[var(--border-hairline)] p-8 text-center">
              <div className="flex items-center justify-center mb-4">
                <Lock className="w-12 h-12 text-[var(--accent-primary)]" aria-hidden="true" />
              </div>
              <h3 className="font-cinzel text-lg font-bold text-[var(--text-primary)] mb-2">Enter Overseer Password</h3>
              <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)] mb-6">
                Overseer access is restricted. Enter the password to view all scholar data.
              </p>

              {passwordError && (
                <div className="mb-4 p-3 rounded-[var(--radius-sm)] border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] text-[var(--text-meta-size)] font-mono">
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
                  className="w-full px-4 py-3 rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-sm font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
                <button
                  type="button"
                  onClick={handleVerifyPassword}
                  disabled={!password.trim()}
                  className="w-full py-3 rounded-[var(--radius-md)] text-sm font-mono font-bold transition disabled:opacity-60 disabled:cursor-not-allowed shadow-[var(--shadow-raised)] whitespace-nowrap"
                  style={{ background: 'linear-gradient(to right, var(--accent-primary), var(--accent-secondary))', color: 'var(--text-on-accent)' }}
                >
                  <Key className="w-4 h-4 mr-2" aria-hidden="true" />
                  Unlock Overseer Archive
                </button>
              </div>

              <p className="mt-4 text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">
                Default password: <span className="text-[var(--accent-primary)]">athenaeum2026</span><br />
                Change it: set <span className="text-[var(--text-secondary)]">OVERSEER_PASSWORD</span> in Render Environment Variables
              </p>
            </div>
          </div>
        )}

        {/* ── Main overseer panel (verified) ── */}
        {isOverseerUser && verified && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-w-0">
            {(() => {
              const filteredUsers = allUsers.filter((u) =>
                u.username.toLowerCase().includes(searchTerm.toLowerCase())
              );
              return (
                <>
                  {/* Overseer Status Bar */}
                  <div className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-4 flex items-center justify-between space-y-2 md:space-y-0">
                    <div className="flex items-center gap-3">
                      <Shield className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                      <div>
                        <p className="font-bold text-sm text-[var(--text-primary)]">Overseer Online</p>
                        <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)]">
                          Total Scholars: {allUsers.length}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Search className="w-3 h-3 text-[var(--text-secondary)]" aria-hidden="true" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search users…"
                        className="w-48 px-2 py-1.5 rounded-[var(--radius-sm)] bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                      />
                    </div>
                  </div>

                  {msg && (
                    <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">
                      {msg}
                    </div>
                  )}

                  {/* User List */}
                  <div className="space-y-1 min-w-0">
                    <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">
                      Scholars ({filteredUsers.length})
                    </p>

                    {loading ? (
                      <div className="p-4 text-center text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)]">
                        Loading scholar records from the void…
                      </div>
                    ) : filteredUsers.length === 0 ? (
                      <div className="surface-recessed shadow-[var(--shadow-pressed)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-6 text-center">
                        <User className="w-8 h-8 mx-auto mb-2 text-[var(--text-muted)]" aria-hidden="true" />
                        <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">No scholars registered yet.</p>
                      </div>
                    ) : (
                      <div className="space-y-1 min-w-0">
                        {filteredUsers.map((u) => (
                          <button
                            key={u.username}
                            type="button"
                            onClick={() => viewUser(u.username)}
                            className="surface shadow-[var(--shadow-raised)] rounded-[var(--radius-md)] border border-[var(--border-hairline)] p-3 flex items-center justify-between gap-3 hover:bg-[var(--bg-recessed)] hover:border-[var(--accent-primary)] transition cursor-pointer min-w-0"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-[var(--radius-pill)] border border-[var(--accent-primary)] flex items-center justify-center bg-[var(--accent-primary-soft)] text-[var(--text-on-accent)] font-mono text-[var(--text-meta-size)] font-bold">
                                {u.username.charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="text-sm font-bold text-[var(--text-primary)] truncate">{u.username}</p>
                                  {u.title && (
                                    <span className="text-[var(--text-meta-size)] font-mono text-[var(--accent-secondary)] flex items-center gap-1">
                                      <Crown className="w-3 h-3" aria-hidden="true" />
                                      {u.title}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">
                                  Level {u.level ?? 1} • <Flame className="w-3 h-3 mr-0.5" aria-hidden="true" /> {u.readingStreak ?? 0} day streak • <CreditCard className="w-3 h-3 mr-0.5" aria-hidden="true" /> {u.coins ?? 200}
                                </p>
                                <div className="w-full bg-[var(--bg-recessed)] rounded-[var(--radius-pill)] h-1.5 mt-1 overflow-hidden border border-[var(--border-hairline)]">
                                  <div
                                    className="h-full"
                                    style={{ width: `${xpBar(u.xp ?? 0)}%`, background: 'linear-gradient(to right, var(--accent-primary), var(--accent-secondary))' }}
                                  />
                                </div>
                                <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)] mt-0.5">
                                  XP: {u.xp ?? 0}
                                </p>
                              </div>
                            </div>
                            <CheckCircle className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)] transition" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Selected User Detail */}
                  {selectedUser && (
                    <div className="mt-4 p-4 rounded-[var(--radius-md)] border border-[var(--border-hairline)] shadow-[var(--shadow-floating)]">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-[var(--radius-pill)] border border-[var(--accent-primary)] flex items-center justify-center bg-[var(--bg-recessed)] text-2xl font-bold text-[var(--text-primary)]">
                            {selectedUser.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-cinzel text-lg font-bold text-[var(--text-primary)]">{selectedUser.username}</p>
                            <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">
                              Level {selectedUser.level ?? 1} • Discount: {Math.round((1 - (selectedUser.discountRate ?? 1)) * 100)}% OFF
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedUser(null)}
                          className="p-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-[var(--accent-primary-soft)] transition whitespace-nowrap"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[var(--text-meta-size)] font-mono">
                        <div className="p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)]">
                          <p className="text-[var(--text-muted)] truncate">XP</p>
                          <p className="text-[var(--text-primary)] font-bold">{selectedUser.xp ?? 0}</p>
                        </div>
                        <div className="p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)]">
                          <p className="text-[var(--text-muted)] truncate">Coins</p>
                          <p className="text-[var(--text-primary)] font-bold">{selectedUser.coins ?? 200}</p>
                        </div>
                        <div className="p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)]">
                          <p className="text-[var(--text-muted)] truncate">Streak</p>
                          <p className="text-[var(--text-primary)] font-bold">{selectedUser.readingStreak ?? 0}</p>
                        </div>
                        <div className="p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)]">
                          <p className="text-[var(--text-muted)] truncate">Books Read</p>
                          <p className="text-[var(--text-primary)] font-bold">{selectedUser.booksCompleted?.length ?? 0}</p>
                        </div>
                      </div>

                      <div className="mt-3 p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)]">
                        <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)] uppercase tracking-wider mb-2">Unlocked Books</p>
                        <div className="flex flex-wrap gap-1">
                          {(selectedUser.unlockedBookIds ?? []).map((id) => (
                            <span key={id} className="px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--text-meta-size)] font-mono text-[var(--accent-primary)]">
                              {id}
                            </span>
                          ))}
                          {(selectedUser.unlockedBookIds?.length ?? 0) === 0 && (
                            <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">None yet.</p>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)]">
                        <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)] uppercase tracking-wider mb-2">Ciphers Solved</p>
                        <div className="flex flex-wrap gap-1">
                          {(selectedUser.solvedCiphers ?? []).map((id) => (
                            <span key={id} className="px-2 py-0.5 rounded-[var(--radius-sm)] border border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] text-[var(--text-meta-size)] font-mono text-[var(--accent-secondary)]">
                              {id}
                            </span>
                          ))}
                          {(selectedUser.solvedCiphers?.length ?? 0) === 0 && (
                            <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)]">None yet.</p>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)]">
                        <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-secondary)] uppercase tracking-wider mb-2">Inventory</p>
                        <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-primary)]">
                          {JSON.stringify(selectedUser.inventory ?? {}, null, 2) || 'Empty'}
                        </p>
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        )}
      </div>
    </Modal>
  );
};
