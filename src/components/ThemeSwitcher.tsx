import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../themes/ThemeContext';
import { THEME_CONFIGS, THEME_ORDER, ThemeId } from '../themes/themeConfig';
import { Palette, X, Sun, Moon } from 'lucide-react';
import { AvatarGlyph } from './ui/AvatarGlyph';
import { Modal } from './ui/Modal';

const BRAND_ICONS: Record<string, React.ElementType> = {
  gothic: AvatarGlyph,
  gamer: AvatarGlyph,
  magician: AvatarGlyph,
  student: AvatarGlyph,
  cartoon: AvatarGlyph,
};

export const ThemeSwitcher: React.FC = () => {
  const { themeId, theme, setTheme, mode, toggleMode } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const handleSelectTheme = (id: ThemeId) => {
    if (id === themeId) {
      setIsOpen(false);
      return;
    }
    setIsTransitioning(true);
    const targetTheme = THEME_CONFIGS[id];
    setTimeout(() => {
      setTheme(id);
      setTimeout(() => {
        setIsTransitioning(false);
        setIsOpen(false);
      }, 240);
    }, 150);
  };

  const getBonusLabel = (id: ThemeId): string => {
    const t = THEME_CONFIGS[id];
    const bonuses: string[] = [];
    if (t.bonusFeatures.showSpeedRunQuiz) bonuses.push('Speed Run');
    if (t.bonusFeatures.showLeaderboard) bonuses.push('Leaderboard');
    if (t.bonusFeatures.showMysticalParticles) bonuses.push('Particles');
    if (t.bonusFeatures.showEnchantments) bonuses.push('Enchantments');
    if (t.bonusFeatures.showPomodoroTimer) bonuses.push('Pomodoro');
    if (t.bonusFeatures.showFlashcards) bonuses.push('Flashcards');
    if (t.bonusFeatures.showStudyCalendar) bonuses.push('Calendar');
    if (t.bonusFeatures.showComicMode) bonuses.push('Comic Mode');
    if (t.bonusFeatures.showDoodleNotes) bonuses.push('Doodle Notes');
    if (bonuses.length === 0) return 'Original experience';
    return `+${bonuses.join(', ')}`;
  };

  const getBrandGlyph = (id: ThemeId) => {
    switch (id) {
      case 'gothic': return 'raven';
      case 'gamer': return 'dragon';
      case 'magician': return 'wizard';
      case 'student': return 'alchemist';
      case 'cartoon': return 'phantom';
      default: return 'raven';
    }
  };

  return (
    <>
      {/* Transition overlay — subtle scrim flash, no hack class */}
      {isTransitioning && (
        <div
          className="fixed inset-0 z-[55] pointer-events-none bg-[var(--scrim)]"
          style={{ opacity: 0.35, transition: 'opacity 240ms var(--ease-out)' }}
          aria-hidden="true"
        />
      )}

      {/* Floating button — docked bottom-right, raised surface */}
      <div ref={panelRef} className="fixed bottom-6 right-6 z-[40]">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="btn-icon surface shadow-[var(--shadow-raised)]"
          title="Switch Theme Realm"
          aria-label="Switch Theme Realm"
          aria-expanded={isOpen}
          aria-controls="theme-picker-panel"
        >
          <Palette className="w-5 h-5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span
            className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[var(--accent-primary)] border-2 border-[var(--bg-elevated)]"
            aria-hidden="true"
          />
        </button>

        {/* Theme Picker Panel — floating surface, not glass */}
        {isOpen && (
          <Modal
            isOpen={true}
            onClose={() => setIsOpen(false)}
            title="Theme Realms"
            subtitle="All features included • bonus content per realm"
            maxW="min(92vw, 34rem)"
            showClose={false}
          >
            <div className="space-y-3">
              {THEME_ORDER.map((id) => {
                const t = THEME_CONFIGS[id];
                const isActive = id === themeId;
                const glyphKind = getBrandGlyph(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTheme(id)}
                    className="flex items-center gap-3 px-3.5 py-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium text-base transition-colors transition-transform transition-opacity shadow-[var(--shadow-raised)] hover:bg-[var(--bg-elevated)] hover:border-[var(--border-hairline)] group"
                  >
                    <span className="surface-recessed p-1.5 rounded-[var(--radius-sm)] flex-shrink-0 shrink-0 text-center">
                      <AvatarGlyph kind={glyphKind} size={20} decorative className="text-[var(--text-secondary)] group-hover:text-[var(--accent-primary)]" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className={isActive ? 'text-[var(--accent-primary)] font-semibold' : 'text-[var(--text-secondary)]'}>
                          {t.name}
                        </span>
                        {isActive && (
                          <span className="px-2 py-0.5 rounded-[var(--radius-pill)] border border-[var(--accent-primary)] text-[var(--text-meta-size)] font-medium text-[var(--accent-primary)] whitespace-nowrap">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-meta text-[var(--text-secondary)] mt-0.5 leading-none">{t.subtitle}</p>
                      <p className="text-[var(--text-meta-size)] font-mono text-[var(--text-muted)] mt-1 truncate whitespace-nowrap">
                        {getBonusLabel(id)}
                      </p>
                    </div>
                  </button>
                );
              })}
              <div className="mt-3 pt-3 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  onClick={toggleMode}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-recessed)] text-[var(--text-primary)] font-medium text-base transition-colors transition-transform transition-opacity"
                >
                  {mode === 'light' ? (
                    <>
                      <Moon className="w-4 h-4" aria-hidden="true" />
                      <span className="whitespace-nowrap">Switch to Dark Mode</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-4 h-4" aria-hidden="true" />
                      <span className="whitespace-nowrap">Switch to Light Mode</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </>
  );
};

