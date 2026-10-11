import React, { useState } from 'react';
import { UserAccount } from '../types';
import { Skull, KeyRound, UserPlus, LogIn, X, Sparkles } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserAccount) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  
  // Login form states
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // Register form states
  const [regUser, setRegUser] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regPassConf, setRegPassConf] = useState('');
  const [regAvatar, setRegAvatar] = useState<'raven' | 'gargoyle' | 'phantom' | 'alchemist' | 'vampire'>('raven');

  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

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
        setErrorMessage('Incorrect password for this gothic vault.');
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md bg-[#080808] border border-[#2a1a1a] rounded-none p-6 text-[#d1d1d1] shadow-2xl gothic-glow-crimson">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#7a7a7a] hover:text-[#8b0000] p-1 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto bg-black border border-[#8b0000] flex items-center justify-center text-[#8b0000] mb-2">
            <Skull className="w-6 h-6 text-[#8b0000]" />
          </div>
          <h2 className="font-cinzel text-lg uppercase tracking-[0.15em] font-light text-[#e5e5e5]">
            {mode === 'login' ? 'Enter the Obsidian Vault' : 'Initiate New Scholar Record'}
          </h2>
          <p className="font-garamond italic text-xs text-[#7a7a7a] mt-1">
            {mode === 'login' ? 'Authenticate your credentials' : 'Create your gothic identity'}
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex bg-[#050505] p-1 mb-6 border border-[#2a1a1a]">
          <button
            onClick={() => { setMode('login'); setErrorMessage(''); }}
            className={`flex-1 py-1.5 text-xs font-mono uppercase tracking-wider transition ${
              mode === 'login' ? 'bg-[#8b0000] text-white shadow' : 'text-[#7a7a7a] hover:text-white'
            }`}
          >
            <LogIn className="inline w-3.5 h-3.5 mr-1" /> Login
          </button>
          <button
            onClick={() => { setMode('register'); setErrorMessage(''); }}
            className={`flex-1 py-1.5 text-xs font-mono uppercase tracking-wider transition ${
              mode === 'register' ? 'bg-[#8b0000] text-white shadow' : 'text-[#7a7a7a] hover:text-white'
            }`}
          >
            <UserPlus className="inline w-3.5 h-3.5 mr-1" /> Register
          </button>
        </div>

        {errorMessage && (
          <div className="mb-4 p-2.5 bg-[#050505] border border-[#8b0000] text-[#8b0000] text-xs text-center font-mono">
            {errorMessage}
          </div>
        )}

        {/* Form Content */}
        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-[#7a7a7a] uppercase tracking-wider mb-1">Scholar Username</label>
              <input
                type="text"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="Enter username"
                className="w-full bg-[#050505] border border-[#2a1a1a] rounded-none px-3 py-2 text-xs text-[#e5e5e5] placeholder-[#4a4a4a] focus:outline-none focus:border-[#8b0000] font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#7a7a7a] uppercase tracking-wider mb-1">Secret Password</label>
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#050505] border border-[#2a1a1a] rounded-none px-3 py-2 text-xs text-[#e5e5e5] placeholder-[#4a4a4a] focus:outline-none focus:border-[#8b0000] font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#8b0000] hover:bg-[#a00000] border border-[#8b0000] text-white font-mono text-xs uppercase tracking-wider transition shadow-lg mt-2"
            >
              Unlock Vault Access
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <div>
              <label className="block text-xs font-mono text-[#7a7a7a] uppercase tracking-wider mb-1">New Scholar Username</label>
              <input
                type="text"
                value={regUser}
                onChange={(e) => setRegUser(e.target.value)}
                placeholder="Choose username"
                className="w-full bg-[#050505] border border-[#2a1a1a] rounded-none px-3 py-2 text-xs text-[#e5e5e5] placeholder-[#4a4a4a] focus:outline-none focus:border-[#8b0000] font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#7a7a7a] uppercase tracking-wider mb-1">Password</label>
              <input
                type="password"
                value={regPass}
                onChange={(e) => setRegPass(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#050505] border border-[#2a1a1a] rounded-none px-3 py-2 text-xs text-[#e5e5e5] placeholder-[#4a4a4a] focus:outline-none focus:border-[#8b0000] font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#7a7a7a] uppercase tracking-wider mb-1">Confirm Password</label>
              <input
                type="password"
                value={regPassConf}
                onChange={(e) => setRegPassConf(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#050505] border border-[#2a1a1a] rounded-none px-3 py-2 text-xs text-[#e5e5e5] placeholder-[#4a4a4a] focus:outline-none focus:border-[#8b0000] font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#7a7a7a] uppercase tracking-wider mb-1">Gothic Persona Avatar</label>
              <div className="grid grid-cols-5 gap-2">
                {[
                  { id: 'raven', icon: '🐦‍⬛', label: 'Raven' },
                  { id: 'gargoyle', icon: '🗿', label: 'Gargoyle' },
                  { id: 'phantom', icon: '👻', label: 'Phantom' },
                  { id: 'alchemist', icon: '🧪', label: 'Alchemist' },
                  { id: 'vampire', icon: '🧛', label: 'Vampire' },
                ].map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setRegAvatar(av.id as any)}
                    className={`flex flex-col items-center justify-center p-2 rounded-none border transition ${
                      regAvatar === av.id
                        ? 'bg-[#8b0000] border-[#8b0000] text-white shadow-lg'
                        : 'bg-[#050505] border-[#2a1a1a] text-[#7a7a7a] hover:border-[#8b0000]'
                    }`}
                  >
                    <span className="text-lg">{av.icon}</span>
                    <span className="text-[10px] font-mono mt-0.5">{av.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#8b0000] hover:bg-[#a00000] border border-[#8b0000] text-white font-mono text-xs uppercase tracking-wider transition shadow-lg mt-2"
            >
              Inscribe Record & Register
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
