import React, { useState } from 'react';
import { UserAccount } from '../types';
import { Shield, Trophy, Award, CheckCircle2, X, Edit3, Key, BookOpen, Crown, ExternalLink, PenTool, Star as StarIcon } from 'lucide-react';
import { AvatarGlyph } from './ui/AvatarGlyph';
import { Modal } from './ui/Modal';
import { Numeric } from './ui/Numeric';
import { CheckDraw } from './ui/CheckDraw';

const AVATAR_OPTIONS: { id: UserAccount['avatar']; label: string }[] = [
  { id: 'raven', label: 'Raven Scholar' },
  { id: 'gargoyle', label: 'Stone Gargoyle' },
  { id: 'phantom', label: 'Spectral Phantom' },
  { id: 'alchemist', label: 'Dark Alchemist' },
  { id: 'vampire', label: 'Noble Vampire' },
  { id: 'dragon', label: 'Dragon Archmage' },
  { id: 'wizard', label: 'Arcane Wizard' },
  { id: 'cyberpunk', label: 'Cyberpunk Knight' },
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

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  onSaveProfile: (updatedUser: UserAccount) => void;
  unlockedCount?: number;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onSaveProfile,
  unlockedCount = 0,
}) => {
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
    const fakeGoogle = {
      email: `${username.toLowerCase().replace(/\s+/g, '')}.scholar@gmail.com`,
      name: `${username} (Google Verified)`,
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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Scholar Profile Vault"
      subtitle="Customize identity, titles, avatar & Google integration"
      maxW="min(92vw, 30rem)"
      showClose
      aria-label="User profile"
    >
      <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
        {/* Display Name Section */}
        <div className="space-y-2">
          <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">
            <Edit3 className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
            Display Username
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              autoCapitalize="none"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input whitespace-nowrap"
              placeholder="Enter new username…"
            />
            <button
              type="button"
              onClick={handleSave}
              className="btn-primary whitespace-nowrap"
            >
              {isSaved ? 'Saved!' : 'Save Name'}
              {isSaved && <CheckDraw checked size={14} className="ml-2" />}
            </button>
          </div>
        </div>

        {/* Active Title Selector */}
        <div className="space-y-2">
          <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">
            <Award className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
            Active Scholar Title
          </label>
          <div className="grid grid-cols-2 gap-2">
            {AVAILABLE_TITLES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActiveTitle(t)}
                className={`px-3 py-2 rounded-[var(--radius-sm)] border text-[var(--text-meta-size)] font-medium whitespace-nowrap truncate transition-colors transition-transform transition-opacity text-left ${activeTitle === t
                  ? 'bg-[var(--accent-secondary-soft)] border-[var(--accent-secondary-strong)] text-[var(--accent-secondary-strong)] font-semibold'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] hover:border-[var(--border-hairline)]'
                }`}
              >
                {activeTitle === t ? <Crown className="w-3 h-3 mr-1.5" aria-hidden="true" /> : <StarIcon className="w-3 h-3 mr-1.5" aria-hidden="true" />}
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Avatar Selector Grid */}
        <div className="space-y-2">
          <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">
            <BookOpen className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
            Choose Avatar Persona
          </label>
          <div className="grid grid-cols-4 gap-2">
            {AVATAR_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAvatar(opt.id)}
                className={`p-2 rounded-[var(--radius-sm)] border flex flex-col items-center gap-1.5 transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] ${avatar === opt.id
                  ? 'bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] hover:border-[var(--border-hairline)]'
                }`}
              >
                <AvatarGlyph kind={opt.id} size={16} decorative />
                <span className="font-mono text-[var(--text-meta-size)] truncate whitespace-nowrap">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Google Account Integration Section */}
        <div className="surface-recessed shadow-[var(--shadow-pressed)] p-4 rounded-[var(--radius-md)] border border-[var(--border-hairline)] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-[var(--text-secondary)]" aria-hidden="true" />
              <span className="block text-[var(--text-meta-size)] font-medium text-[var(--text-primary)] uppercase tracking-wider whitespace-nowrap">Google Account Sync</span>
            </div>
            {googleAccount ? (
              <span className="px-2 py-0.5 rounded-[var(--radius-pill)] border border-[var(--status-success)] bg-[var(--status-success-soft)] text-[var(--status-success)] text-[var(--text-meta-size)] font-medium whitespace-nowrap flex items-center gap-1.5">
                <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                Connected
              </span>
            ) : (
              <span className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">Not Synced</span>
            )}
          </div>

          {googleAccount ? (
            <div className="surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(googleAccount.name)}&background=random`}
                  alt="Google Avatar"
                  className="w-9 h-9 rounded-full border border-[var(--border-hairline)]"
                  loading="lazy"
                />
                <div>
                  <p className="font-mono text-sm text-[var(--text-primary)] font-bold">{googleAccount.name}</p>
                  <p className="font-mono text-[var(--text-meta-size)] text-[var(--text-muted)]">{googleAccount.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDisconnectGoogle}
                className="px-3 py-1 rounded-[var(--radius-sm)] border border-[var(--status-error)] bg-[var(--status-error-soft)] text-[var(--status-error)] font-mono text-[var(--text-meta-size)] font-medium whitespace-nowrap hover:bg-[var(--status-error)] hover:text-[var(--text-on-status)]"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleConnectGoogle}
              className="w-full btn-secondary whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Connect Google Account</span>
            </button>
          )}
        </div>

        {/* Account Stats Grid */}
        <div className="grid grid-cols-4 gap-[var(--space-xs)] pt-2 border-t border-[var(--border-hairline)]">
          <div className="surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] text-center">
            <span className="font-mono text-[var(--text-meta-size)] block text-[var(--text-muted)] uppercase whitespace-nowrap">XP</span>
            <span className="font-mono numeric text-base font-semibold text-[var(--text-primary)]"><Numeric value={user.xp ?? 150} /></span>
          </div>
          <div className="surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] text-center">
            <span className="font-mono text-[var(--text-meta-size)] block text-[var(--text-muted)] uppercase whitespace-nowrap">Coins</span>
            <span className="font-mono numeric text-base font-semibold text-[var(--accent-primary)]"><Numeric value={user.coins ?? 200} /></span>
          </div>
          <div className="surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] text-center">
            <span className="font-mono text-[var(--text-meta-size)] block text-[var(--text-muted)] uppercase whitespace-nowrap">Unlocked</span>
            <span className="font-mono numeric text-base font-semibold text-[var(--text-secondary)]">{unlockedCount}</span>
          </div>
          <div className="surface-recessed shadow-[var(--shadow-pressed)] p-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] text-center">
            <span className="font-mono text-[var(--text-meta-size)] block text-[var(--text-muted)] uppercase whitespace-nowrap">Discount</span>
            <span className="font-mono numeric text-base font-semibold text-[var(--text-secondary)]">{Math.round((1 - user.discountRate) * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="border-t border-[var(--border-hairline)] pt-4 flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          className="btn-primary whitespace-nowrap"
        >
          {isSaved ? 'Changes Saved to Vault!' : 'Save Profile Changes'}
          {isSaved && <CheckDraw checked size={14} className="ml-2" />}
        </button>
      </div>
    </Modal>
  );
};

