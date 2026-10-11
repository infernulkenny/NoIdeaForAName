import React, { useState } from 'react';
import { UserAccount } from '../types';
import { useTheme } from '../themes/ThemeContext';
import { User, Shield, Trophy, Award, CheckCircle2, X, Edit3, Sparkles, Key, BookOpen, Crown, ExternalLink } from 'lucide-react';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  onSaveProfile: (updatedUser: UserAccount) => void;
  unlockedCount?: number;
}

const AVATAR_OPTIONS = [
  { id: 'raven', emoji: '🐦‍⬛', label: 'Raven Scholar' },
  { id: 'gargoyle', emoji: '🗿', label: 'Stone Gargoyle' },
  { id: 'phantom', emoji: '👻', label: 'Spectral Phantom' },
  { id: 'alchemist', emoji: '🧪', label: 'Dark Alchemist' },
  { id: 'vampire', emoji: '🧛', label: 'Noble Vampire' },
  { id: 'dragon', emoji: '🐉', label: 'Dragon Archmage' },
  { id: 'wizard', emoji: '🧙', label: 'Arcane Wizard' },
  { id: 'cyberpunk', emoji: '⚔️', label: 'Cyberpunk Knight' },
] as const;

const AVAILABLE_TITLES = [
  'Shadow Archmage',
  'Master Alchemist',
  'Grand Codex Scholar',
  'Demon Slayer',
  'Lord of Darkness',
  'Doodle Knight',
  'Keeper of the Athenaeum',
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onSaveProfile,
  unlockedCount = 0,
}) => {
  const { theme } = useTheme();

  const [username, setUsername] = useState(user?.username || '');
  const [avatar, setAvatar] = useState<UserAccount['avatar']>(user?.avatar || 'raven');
  const [activeTitle, setActiveTitle] = useState(user?.title || 'Grand Codex Scholar');
  const [googleAccount, setGoogleAccount] = useState(user?.googleAccount || null);
  const [isSaved, setIsSaved] = useState(false);

  if (!isOpen || !user) return null;

  const handleSave = () => {
    const updated: UserAccount = {
      ...user,
      username: username.trim() || user.username,
      avatar,
      title: activeTitle,
      googleAccount: googleAccount || undefined,
    };
    onSaveProfile(updated);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleConnectGoogle = () => {
    // Simulate Google Sign-In connection
    const fakeGoogle = {
      email: `${username.toLowerCase().replace(/\s+/g, '')}.scholar@gmail.com`,
      name: `${username} (Google Verified)`,
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150',
      connectedAt: new Date().toLocaleDateString(),
    };
    setGoogleAccount(fakeGoogle);
    const updated: UserAccount = {
      ...user,
      googleAccount: fakeGoogle,
      xp: (user.xp || 0) + 250,
      coins: (user.coins ?? 200) + 150,
    };
    onSaveProfile(updated);
  };

  const handleDisconnectGoogle = () => {
    setGoogleAccount(null);
    const updated: UserAccount = {
      ...user,
      googleAccount: undefined,
    };
    onSaveProfile(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in">
      <div
        className="relative w-full max-w-xl overflow-hidden rounded-2xl border-2 p-6 shadow-2xl space-y-6"
        style={{
          background: `linear-gradient(180deg, ${theme.colors.bgHeader}, ${theme.colors.bgBase})`,
          borderColor: theme.colors.primary,
          boxShadow: `0 0 40px ${theme.colors.accentGlow}`,
          color: theme.colors.textPrimary,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: `${theme.colors.primary}40` }}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl border-2 shadow-lg" style={{ background: `${theme.colors.primary}20`, borderColor: theme.colors.primary }}>
              {AVATAR_OPTIONS.find((a) => a.id === avatar)?.emoji || '📜'}
            </div>
            <div>
              <h3 className="font-cinzel text-xl font-bold tracking-wide flex items-center gap-2" style={{ color: theme.colors.textPrimary }}>
                Scholar Profile Vault 👤
              </h3>
              <p className="text-xs font-mono" style={{ color: theme.colors.textMuted }}>
                Customize identity, titles, avatar & Google integration
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-black/30 text-gray-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
          {/* Display Name Section */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold uppercase tracking-wider block" style={{ color: theme.colors.textMuted }}>
              ✏️ Display Username:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl font-mono text-sm bg-black/60 border focus:outline-none focus:ring-2"
                style={{
                  borderColor: `${theme.colors.primary}60`,
                  color: theme.colors.textPrimary,
                }}
                placeholder="Enter new username..."
              />
              <button
                onClick={handleSave}
                className="px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all shadow-md"
                style={{
                  background: theme.colors.primary,
                  color: theme.colors.selectionText,
                }}
              >
                {isSaved ? 'Saved! ✓' : 'Save Name'}
              </button>
            </div>
          </div>

          {/* Active Title Selector */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold uppercase tracking-wider block" style={{ color: theme.colors.textMuted }}>
              👑 Active Scholar Title:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {AVAILABLE_TITLES.map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveTitle(t)}
                  className={`px-3 py-2 rounded-xl text-xs font-mono text-left border transition-all truncate ${
                    activeTitle === t
                      ? 'border-amber-400 bg-amber-950/40 text-amber-300 font-bold shadow-md'
                      : 'border-gray-800 bg-black/30 text-gray-400 hover:text-white'
                  }`}
                >
                  {activeTitle === t ? '👑 ' : '✦ '}
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Avatar Selector Grid */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold uppercase tracking-wider block" style={{ color: theme.colors.textMuted }}>
              🎭 Choose Avatar Persona:
            </label>
            <div className="grid grid-cols-4 gap-2">
              {AVATAR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setAvatar(opt.id as any)}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                    avatar === opt.id
                      ? 'border-2 scale-105 shadow-lg'
                      : 'border-gray-800 bg-black/30 hover:bg-black/50'
                  }`}
                  style={{
                    borderColor: avatar === opt.id ? theme.colors.primary : undefined,
                    background: avatar === opt.id ? `${theme.colors.primary}20` : undefined,
                  }}
                >
                  <span className="text-2xl">{opt.emoji}</span>
                  <span className="text-[10px] font-mono text-center truncate w-full" style={{ color: theme.colors.textMuted }}>
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Google Account Integration Section */}
          <div className="p-4 rounded-xl border bg-black/40 space-y-3" style={{ borderColor: `${theme.colors.primary}40` }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">🌐</span>
                <span className="text-xs font-mono font-bold uppercase tracking-wider" style={{ color: theme.colors.textPrimary }}>
                  Google Account Sync
                </span>
              </div>
              {googleAccount ? (
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-500 text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Connected
                </span>
              ) : (
                <span className="text-[10px] font-mono text-gray-500">Not Synced</span>
              )}
            </div>

            {googleAccount ? (
              <div className="flex items-center justify-between bg-black/60 p-3 rounded-xl border border-emerald-500/40">
                <div className="flex items-center gap-3">
                  <img
                    src={googleAccount.avatarUrl}
                    alt="Google Avatar"
                    className="w-9 h-9 rounded-full border-2 border-emerald-400"
                  />
                  <div>
                    <p className="text-xs font-bold text-white">{googleAccount.name}</p>
                    <p className="text-[10px] font-mono text-emerald-400">{googleAccount.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleDisconnectGoogle}
                  className="px-3 py-1 rounded-lg bg-red-950/80 border border-red-500 text-red-300 text-[10px] font-mono font-bold hover:bg-red-900"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={handleConnectGoogle}
                className="w-full py-2.5 rounded-xl bg-white text-gray-900 hover:bg-gray-100 font-mono text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Connect Google Account (+250 XP & +150 Coins)</span>
              </button>
            )}
          </div>

          {/* Account Stats Grid */}
          <div className="grid grid-cols-4 gap-2 pt-2 border-t" style={{ borderColor: `${theme.colors.primary}30` }}>
            <div className="p-3 rounded-xl bg-black/40 border border-gray-800 text-center">
              <span className="text-[10px] font-mono block text-gray-400 uppercase">XP Level</span>
              <span className="text-base font-mono font-bold text-purple-400">⚡ {user.xp || 150}</span>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-gray-800 text-center">
              <span className="text-[10px] font-mono block text-gray-400 uppercase">Coins</span>
              <span className="text-base font-mono font-bold text-amber-400">🪙 {user.coins ?? 200}</span>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-gray-800 text-center">
              <span className="text-[10px] font-mono block text-gray-400 uppercase">Unlocked</span>
              <span className="text-base font-mono font-bold text-emerald-400">📚 {unlockedCount}</span>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-gray-800 text-center">
              <span className="text-[10px] font-mono block text-gray-400 uppercase">Discount</span>
              <span className="text-base font-mono font-bold text-rose-400">{Math.round((1 - user.discountRate) * 100)}%</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 border-t pt-3" style={{ borderColor: `${theme.colors.primary}30` }}>
          <button
            onClick={handleSave}
            className="w-full py-3 rounded-xl font-mono text-xs font-bold uppercase tracking-widest shadow-xl transition-all"
            style={{
              background: theme.colors.primary,
              color: theme.colors.selectionText,
            }}
          >
            {isSaved ? '✅ Changes Saved to Vault!' : 'Save Profile Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};
