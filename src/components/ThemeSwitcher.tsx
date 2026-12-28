import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../themes/ThemeContext';
import { THEME_CONFIGS, THEME_ORDER, ThemeId } from '../themes/themeConfig';
import { Palette, X } from 'lucide-react';

export const ThemeSwitcher: React.FC = () => {
  const { themeId, theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  // Close on Escape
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
      }, 400);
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

  return (
    <>
      {/* Transition Overlay */}
      {isTransitioning && (
        <div
          className="fixed inset-0 z-[9999] pointer-events-none animate-theme-flash"
        />
      )}

      {/* Floating Button */}
      <div ref={panelRef} className="fixed bottom-6 right-6 z-[100]">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="group relative w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95"
          style={{
            background: 'var(--card)',
            border: '2px solid var(--accent)',
            boxShadow: 'var(--neumorphism-shadow)',
          }}
          title="Switch Theme"
        >
          <Palette
            className="w-6 h-6 transition-transform duration-300 group-hover:rotate-45"
            style={{ color: 'var(--accent)' }}
          />
          <span
            className="absolute -top-1 -right-1 w-6 h-6 rounded-full text-xs flex items-center justify-center"
            style={{ background: 'var(--accent)', color: 'var(--selection-text)' }}
          >
            {theme.icon}
          </span>
        </button>

        {/* Theme Picker Panel */}
        {isOpen && (
          <div
            className="absolute bottom-18 right-0 w-80 overflow-hidden shadow-2xl"
            style={{
              background: 'var(--card)',
              border: '2px solid var(--border)',
              borderRadius: themeId === 'cartoon' ? '0px' : '16px',
              boxShadow: 'var(--neumorphism-shadow)',
            }}
          >
            {/* Panel Header */}
            <div
              className="px-4 py-3 flex items-center justify-between"
              style={{
                borderBottom: '1px solid var(--border)',
                background: 'var(--accent-third)',
              }}
            >
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.15em]" style={{ color: 'var(--text-primary)' }}>
                  ✦ Choose Your Realm
                </p>
                <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  All features included • Bonus content per theme
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full transition-colors"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Theme Options */}
            <div className="p-2 space-y-1 max-h-[400px] overflow-y-auto">
              {THEME_ORDER.map((id) => {
                const t = THEME_CONFIGS[id];
                const isActive = id === themeId;
                return (
                  <button
                    key={id}
                    onClick={() => handleSelectTheme(id)}
                    className="w-full flex items-center gap-3 px-3 py-3 transition-all duration-200 group/item"
                    style={{
                      background: isActive ? 'var(--accent-second)' : 'transparent',
                      border: isActive ? '1px solid var(--accent)' : '1px solid transparent',
                      borderRadius: themeId === 'cartoon' ? '0px' : '10px',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) (e.currentTarget as HTMLElement).style.background = `${t.colors.primary}10`;
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent';
                    }}
                  >
                    {/* Theme Color Preview */}
                    <div
                      className="w-11 h-11 flex items-center justify-center text-xl shrink-0 transition-transform duration-200 group-hover/item:scale-110"
                      style={{
                        background: 'linear-gradient(135deg, var(--bg-base), var(--accent-third))',
                        border: `2px solid var(--accent)`,
                        borderRadius: id === 'cartoon' ? '0px' : '10px',
                        boxShadow: isActive ? 'var(--neumorphism-shadow-inset)' : 'none',
                      }}
                    >
                      {t.icon}
                    </div>

                    {/* Theme Info */}
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold" style={{ color: isActive ? 'var(--accent)' : 'var(--text-primary)' }}>
                          {t.name}
                        </span>
                        {isActive && (
                          <span
                            className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5"
                            style={{
                              background: `${t.colors.primary}30`,
                              color: t.colors.primary,
                              borderRadius: themeId === 'cartoon' ? '0px' : '4px',
                            }}
                          >
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {t.subtitle}
                      </p>
                      <p className="text-[9px] mt-1 font-mono truncate" style={{ color: t.colors.primary }}>
                        {getBonusLabel(id)}
                      </p>
                    </div>

                    {/* Color swatches */}
                    <div className="flex flex-col gap-1 shrink-0">
                      <span className="w-3 h-3 rounded-full" style={{ background: t.colors.primary }} />
                      <span className="w-3 h-3 rounded-full" style={{ background: t.colors.accent }} />
                      <span className="w-3 h-3 rounded-full" style={{ background: t.colors.bgBase, border: `1px solid ${t.colors.border}` }} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Panel Footer */}
            <div className="px-4 py-2 text-center" style={{ borderTop: '2px solid var(--border)' }}>
              <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                🔒 All existing features always available
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
