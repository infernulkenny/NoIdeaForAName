import React, { useState } from 'react';
import { Swords, Shield, Zap, Flame, RefreshCw, X, Heart, Award, Skull } from 'lucide-react';
import { UserAccount } from '../types';

interface BossBattleModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  onVictory: (xpGain: number, bossName: string) => void;
}

interface Boss {
  id: string;
  name: string;
  title: string;
  maxHp: number;
  icon: string;
  color: string;
  quote: string;
}

const BOSSES: Boss[] = [
  {
    id: 'dracula',
    name: 'Count Dracula',
    title: 'Sovereign of Transylvanian Shadows',
    maxHp: 100,
    icon: '🦇',
    color: 'from-red-950 to-black border-red-600',
    quote: '“Listen to them, the children of the night. What music they make!”'
  },
  {
    id: 'frankenstein',
    name: 'Frankenstein’s Creature',
    title: 'The Titan of Storm & Wrath',
    maxHp: 150,
    icon: '⚡',
    color: 'from-emerald-950 to-slate-950 border-emerald-500',
    quote: '“If I cannot inspire love, I will cause fear!”'
  },
  {
    id: 'cthulhu',
    name: 'Cthulhu the Elder God',
    title: 'High Priest of the Sunken R’lyeh',
    maxHp: 300,
    icon: '🐙',
    color: 'from-purple-950 to-indigo-950 border-purple-500',
    quote: '“In his house at R’lyeh, dead Cthulhu waits dreaming.”'
  }
];

export const BossBattleModal: React.FC<BossBattleModalProps> = ({
  isOpen,
  onClose,
  user,
  onVictory
}) => {
  const [selectedBoss, setSelectedBoss] = useState<Boss>(BOSSES[0]);
  const [playerHp, setPlayerHp] = useState(100);
  const [bossHp, setBossHp] = useState(100);
  const [battleLogs, setBattleLogs] = useState<string[]>(['⚔️ Boss duel initiated! Select your attack.']);
  const [isBattleOver, setIsBattleOver] = useState(false);
  const [hasWon, setHasWon] = useState(false);

  if (!isOpen) return null;

  const handleSelectBoss = (boss: Boss) => {
    setSelectedBoss(boss);
    setPlayerHp(100);
    setBossHp(boss.maxHp);
    setBattleLogs([`⚔️ Initiated combat against ${boss.name}!`]);
    setIsBattleOver(false);
    setHasWon(false);
  };

  const addLog = (msg: string) => {
    setBattleLogs((prev) => [msg, ...prev.slice(0, 5)]);
  };

  const handlePlayerAttack = (attackType: 'poe' | 'sun' | 'phonk' | 'shield') => {
    if (isBattleOver) return;

    let playerDamage = 0;
    let actionLog = '';

    if (attackType === 'poe') {
      playerDamage = Math.floor(15 + Math.random() * 15);
      actionLog = `📖 You recited Edgar Allan Poe’s "The Raven"! Dealt ${playerDamage} DMG!`;
    } else if (attackType === 'sun') {
      playerDamage = Math.floor(25 + Math.random() * 20);
      actionLog = `☀️ You cast an Alchemical Solar Beam! Dealt ${playerDamage} DMG!`;
    } else if (attackType === 'phonk') {
      playerDamage = Math.floor(35 + Math.random() * 25);
      actionLog = `🔊 You unleashed a Phonk Sub-Bass Shockwave! Dealt ${playerDamage} DMG!`;
    } else if (attackType === 'shield') {
      playerDamage = 5;
      actionLog = `🛡️ You raised your Leatherbound Folio Shield! Blocked incoming strike!`;
    }

    const newBossHp = Math.max(0, bossHp - playerDamage);
    setBossHp(newBossHp);
    addLog(actionLog);

    if (newBossHp === 0) {
      setIsBattleOver(true);
      setHasWon(true);
      addLog(`🏆 VICTORY! You defeated ${selectedBoss.name}! Earned +300 Scholar XP!`);
      onVictory(300, selectedBoss.name);
      return;
    }

    // Boss Counter Attack
    setTimeout(() => {
      let bossDamage = Math.floor(10 + Math.random() * 15);
      if (attackType === 'shield') bossDamage = Math.floor(bossDamage * 0.3);

      const newPlayerHp = Math.max(0, playerHp - bossDamage);
      setPlayerHp(newPlayerHp);
      addLog(`💥 ${selectedBoss.name} retaliated with dark magic! Dealt ${bossDamage} DMG to you!`);

      if (newPlayerHp === 0) {
        setIsBattleOver(true);
        setHasWon(false);
        addLog(`💀 DEFEAT! ${selectedBoss.name} vanquished your soul. Try again!`);
      }
    }, 600);
  };

  const handleReset = () => {
    handleSelectBoss(selectedBoss);
  };

  const playerHpPercent = Math.max(0, Math.round((playerHp / 100) * 100));
  const bossHpPercent = Math.max(0, Math.round((bossHp / selectedBoss.maxHp) * 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border-2 border-purple-800 bg-[#0d0914] p-6 text-purple-100 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-900/40 pb-3">
          <div className="flex items-center gap-2">
            <Swords className="h-6 w-6 text-amber-400" />
            <div>
              <h3 className="font-serif text-lg font-bold text-white tracking-wide">
                Gothic Boss Battle Arena ⚔️
              </h3>
              <p className="text-xs text-purple-300/70">Duel dark literary overlords in tactical turn-based combat</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-purple-400 hover:bg-purple-900/40 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Boss Selection Tabs */}
        <div className="flex gap-2 border-b border-purple-900/40 pb-3">
          {BOSSES.map((b) => (
            <button
              key={b.id}
              onClick={() => handleSelectBoss(b)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                selectedBoss.id === b.id
                  ? 'border-amber-500 bg-amber-950/60 text-amber-200 shadow-md'
                  : 'border-purple-900/40 bg-purple-950/20 text-purple-300 hover:bg-purple-900/30'
              }`}
            >
              <span>{b.icon}</span>
              <span className="truncate">{b.name}</span>
            </button>
          ))}
        </div>

        {/* Battle Arena View */}
        <div className={`rounded-2xl border p-5 bg-gradient-to-b ${selectedBoss.color} space-y-4 shadow-xl`}>
          {/* Boss Header & HP Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{selectedBoss.icon}</span>
              <div>
                <h4 className="font-serif text-lg font-bold text-white">{selectedBoss.name}</h4>
                <p className="text-[11px] text-purple-300 font-serif italic">{selectedBoss.title}</p>
              </div>
            </div>
            <div className="text-right">
              <span className="font-mono text-xs font-bold text-amber-400">{bossHp} / {selectedBoss.maxHp} HP</span>
              <div className="w-32 h-2.5 rounded-full bg-black/60 border border-purple-800 overflow-hidden mt-1">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-rose-500 transition-all duration-300"
                  style={{ width: `${bossHpPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Player HP Bar */}
          <div className="flex items-center justify-between pt-2 border-t border-purple-900/40">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <Heart className="h-4 w-4 fill-emerald-400 text-emerald-400" />
              <span>Scholar Soul HP: {playerHp} / 100</span>
            </div>
            <div className="w-32 h-2.5 rounded-full bg-black/60 border border-purple-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                style={{ width: `${playerHpPercent}%` }}
              />
            </div>
          </div>

          {/* Action Log Box */}
          <div className="rounded-xl bg-black/60 border border-purple-800/40 p-3 h-24 overflow-y-auto space-y-1 text-xs font-mono">
            {battleLogs.map((log, i) => (
              <div key={i} className="text-purple-200/90 leading-tight">
                {log}
              </div>
            ))}
          </div>

          {/* Attack Actions */}
          {!isBattleOver ? (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => handlePlayerAttack('poe')}
                className="p-3 rounded-xl border border-purple-600/50 bg-purple-950/60 text-xs font-semibold text-purple-100 hover:bg-purple-900/80 hover:border-purple-400 transition text-left"
              >
                📖 Recite Poe’s Poem
                <span className="block text-[10px] text-purple-400 font-mono">15-30 DMG</span>
              </button>

              <button
                onClick={() => handlePlayerAttack('sun')}
                className="p-3 rounded-xl border border-amber-600/50 bg-amber-950/60 text-xs font-semibold text-amber-100 hover:bg-amber-900/80 hover:border-amber-400 transition text-left"
              >
                ☀️ Alchemical Sunbeam
                <span className="block text-[10px] text-amber-400 font-mono">25-45 DMG</span>
              </button>

              <button
                onClick={() => handlePlayerAttack('phonk')}
                className="p-3 rounded-xl border border-rose-600/50 bg-rose-950/60 text-xs font-semibold text-rose-100 hover:bg-rose-900/80 hover:border-rose-400 transition text-left"
              >
                🔊 Phonk Sub-Bass Strike
                <span className="block text-[10px] text-rose-400 font-mono">35-60 DMG</span>
              </button>

              <button
                onClick={() => handlePlayerAttack('shield')}
                className="p-3 rounded-xl border border-blue-600/50 bg-blue-950/60 text-xs font-semibold text-blue-100 hover:bg-blue-900/80 hover:border-blue-400 transition text-left"
              >
                🛡️ Leather Folio Shield
                <span className="block text-[10px] text-blue-400 font-mono">Blocks 70% Damage</span>
              </button>
            </div>
          ) : (
            <div className="text-center py-4 space-y-4">
              <div className="text-4xl">{hasWon ? '🏆' : '💀'}</div>
              <h4 className="font-serif text-xl font-bold text-white">
                {hasWon ? `Victory Over ${selectedBoss.name}!` : 'You Were Vanquished!'}
              </h4>
              <button
                onClick={handleReset}
                className="flex items-center justify-center gap-2 rounded-xl bg-purple-700 px-6 py-2.5 text-xs font-bold text-white hover:bg-purple-600 mx-auto"
              >
                <RefreshCw className="h-4 w-4" /> Rematch Duel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
