import React, { useState } from 'react';
import { UserAccount } from '../types';
import { LogIn, UserPlus, X } from 'lucide-react';
import { AvatarGlyph } from './ui/AvatarGlyph';
import { Modal } from './ui/Modal';
import { InlineNotice } from './ui/InlineNotice';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserAccount) => void;
}

const AVATAR_KINDS: { id: 'raven' | 'gargoyle' | 'phantom' | 'alchemist' | 'vampire'; label: string }[] = [
  { id: 'raven', label: 'Raven' },
  { id: 'gargoyle', label: 'Gargoyle' },
  { id: 'phantom', label: 'Phantom' },
  { id: 'alchemist', label: 'Alchemist' },
  { id: 'vampire', label: 'Vampire' },
];

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');

  const [regUser, setRegUser] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regPassConf, setRegPassConf] = useState('');
  const [regAvatar, setRegAvatar] = useState<'raven' | 'gargoyle' | 'phantom' | 'alchemist' | 'vampire'>('raven');

  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    const u = loginUser.trim();
    const p = loginPass.trim();

    if (!u || !p) {
      setErrorMessage('Please enter both username and password.');
      return;
    }

    const saved = localStorage.getItem(`user_${u}`);
    if (!saved) {
      setErrorMessage('User account not found. Please register first.');
      return;
    }

    try {
      const data = JSON.parse(saved);
      if (data.password !== p) {
        setErrorMessage('Incorrect password for this vault.');
        return;
      }

      const account: UserAccount = {
        username: u,
        discountRate: data.discountRate ?? 1.0,
        avatar: data.avatar || 'raven',
        solvedCiphers: data.solvedCiphers || [],
      };

      onLoginSuccess(account);
      onClose();
    } catch {
      setErrorMessage('Corrupted user data in local storage.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    const u = regUser.trim();
    const p = regPass.trim();
    const c = regPassConf.trim();

    if (!u || !p || !c) {
      setErrorMessage('Please fill in all registration fields.');
      return;
    }

    if (p !== c) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    if (localStorage.getItem(`user_${u}`)) {
      setErrorMessage('Username already taken in the Athenaeum.');
      return;
    }

    const newUser = {
      password: p,
      discountRate: 1.0,
      avatar: regAvatar,
      solvedCiphers: [],
    };

    localStorage.setItem(`user_${u}`, JSON.stringify(newUser));

    const account: UserAccount = {
      username: u,
      discountRate: 1.0,
      avatar: regAvatar,
      solvedCiphers: [],
    };

    onLoginSuccess(account);
    onClose();
  };

  const title = mode === 'login' ? 'Enter the Vault' : 'Initiate Scholar Record';
  const subtitle = mode === 'login' ? 'Authenticate your credentials' : 'Create your gothic identity';

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      maxW="min(92vw, 28rem)"
      showClose
      aria-label={title}
    >
      {/* Mode Selector Tabs */}
      <div className="flex bg-[var(--bg-recessed)] p-1 mb-4 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] shadow-[var(--shadow-pressed)]">
        <button
          type="button"
          onClick={() => { setMode('login'); setErrorMessage(''); }}
          className={`flex-1 py-2 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-medium uppercase tracking-wider whitespace-nowrap transition-colors transition-transform transition-opacity ${mode === 'login'
            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-raised)]'
            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)]'
          }`}
        >
          <LogIn className="w-4 h-4 mr-1.5" aria-hidden="true" />
          Login
        </button>
        <button
          type="button"
          onClick={() => { setMode('register'); setErrorMessage(''); }}
          className={`flex-1 py-2 rounded-[var(--radius-sm)] text-[var(--text-meta-size)] font-medium uppercase tracking-wider whitespace-nowrap transition-colors transition-transform transition-opacity ${mode === 'register'
            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-raised)]'
            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)]'
          }`}
        >
          <UserPlus className="w-4 h-4 mr-1.5" aria-hidden="true" />
          Register
        </button>
      </div>

      {errorMessage && (
        <InlineNotice type="error" message={errorMessage} className="mb-4" />
      )}

      {/* Form Content */}
      {mode === 'login' ? (
        <form onSubmit={handleLogin} className="space-y-3">
          <div>
            <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] mb-1.5 whitespace-nowrap">Scholar Username</label>
            <input
              type="text"
              autoCapitalize="none"
              value={loginUser}
              onChange={(e) => setLoginUser(e.target.value)}
              placeholder="Enter username"
              className="input"
            />
          </div>

          <div>
            <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] mb-1.5 whitespace-nowrap">Secret Password</label>
            <input
              type="password"
              value={loginPass}
              onChange={(e) => setLoginPass(e.target.value)}
              placeholder="••••••••"
              className="input"
            />
          </div>

          <button
            type="submit"
            className="w-full btn-primary whitespace-nowrap mt-2"
          >
            Unlock Vault Access
          </button>
        </form>
      ) : (
        <form onSubmit={handleRegister} className="space-y-3">
          <div>
            <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] mb-1.5 whitespace-nowrap">New Scholar Username</label>
            <input
              type="text"
              autoCapitalize="none"
              value={regUser}
              onChange={(e) => setRegUser(e.target.value)}
              placeholder="Choose username"
              className="input"
            />
          </div>

          <div>
            <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] mb-1.5 whitespace-nowrap">Password</label>
            <input
              type="password"
              value={regPass}
              onChange={(e) => setRegPass(e.target.value)}
              placeholder="••••••••"
              className="input"
            />
          </div>

          <div>
            <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] mb-1.5 whitespace-nowrap">Confirm Password</label>
            <input
              type="password"
              value={regPassConf}
              onChange={(e) => setRegPassConf(e.target.value)}
              placeholder="••••••••"
              className="input"
            />
          </div>

          <div>
            <label className="block text-[var(--text-meta-size)] font-medium text-[var(--text-secondary)] mb-2 whitespace-nowrap">Gothic Persona Avatar</label>
            <div className="grid grid-cols-5 gap-2">
              {AVATAR_KINDS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setRegAvatar(av.id)}
                  className={`flex flex-col items-center justify-center p-2 rounded-[var(--radius-sm)] border text-[var(--text-meta-size)] font-medium transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] ${regAvatar === av.id
                    ? 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-recessed)] hover:border-[var(--border-hairline)]'
                  }`}
                >
                  <AvatarGlyph kind={av.id} size={16} decorative className="mb-1" />
                  <span className="whitespace-nowrap">{av.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full btn-primary whitespace-nowrap mt-2"
          >
            Inscribe Record & Register
          </button>
        </form>
      )}
    </Modal>
  );
};

