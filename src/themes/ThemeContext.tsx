import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeId, ThemeConfig, THEME_CONFIGS } from './themeConfig';

export type ColorMode = 'light' | 'dark';
const COLOR_MODE_KEY = 'obsidian-color-mode';

interface ThemeContextValue {
  themeId: ThemeId;
  theme: ThemeConfig;
  setTheme: (id: ThemeId) => void;
  mode: ColorMode;
  setMode: (m: ColorMode) => void;
  toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  themeId: 'gothic',
  theme: THEME_CONFIGS.gothic,
  setTheme: () => {},
  mode: 'dark',
  setMode: () => {},
  toggleMode: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    const saved = localStorage.getItem('obsidian_theme');
    if (saved && saved in THEME_CONFIGS) return saved as ThemeId;
    return 'gothic';
  });

  const [mode, setModeState] = useState<ColorMode>(() => {
    const saved = localStorage.getItem(COLOR_MODE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  const theme = THEME_CONFIGS[themeId];

  // Bootstrap data-mode from inline script on first paint; here we keep it in sync.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.mode = mode;
    root.style.colorScheme = mode;

    // Persist choice
    try { localStorage.setItem(COLOR_MODE_KEY, mode); } catch { /* noop */ }

    // Respect system preference until the user makes an explicit choice.
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      const current = localStorage.getItem(COLOR_MODE_KEY);
      if (!current) {
        setModeState(e.matches ? 'dark' : 'light');
      }
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [mode]);

  useEffect(() => {
    localStorage.setItem('obsidian_theme', themeId);

    const root = document.documentElement;
    Object.values(THEME_CONFIGS).forEach((t) => root.classList.remove(t.cssClass));
    root.classList.add(theme.cssClass);

    const s = root.style;
    s.setProperty('--theme-primary', theme.colors.primary);
    s.setProperty('--theme-primary-hover', theme.colors.primaryHover);
    s.setProperty('--theme-accent', theme.colors.accent);
    s.setProperty('--theme-accent-glow', theme.colors.accentGlow);
    s.setProperty('--theme-bg-base', theme.colors.bgBase);
    s.setProperty('--theme-bg-card', theme.colors.bgCard);
    s.setProperty('--theme-bg-header', theme.colors.bgHeader);
    s.setProperty('--theme-border', theme.colors.border);
    s.setProperty('--theme-text-primary', theme.colors.textPrimary);
    s.setProperty('--theme-text-secondary', theme.colors.textSecondary);
    s.setProperty('--theme-text-muted', theme.colors.textMuted);
    s.setProperty('--theme-selection-bg', theme.colors.selectionBg);
    s.setProperty('--theme-selection-text', theme.colors.selectionText);
    s.setProperty('--theme-scroll-thumb', theme.colors.scrollThumb);
    s.setProperty('--theme-scroll-thumb-hover', theme.colors.scrollThumbHover);
  }, [themeId, theme]);

  const setMode = (m: ColorMode) => {
    setModeState(m);
    try { localStorage.setItem(COLOR_MODE_KEY, m); } catch { /* noop */ }
  };

  const toggleMode = () => setModeState((prev) => (prev === 'light' ? 'dark' : 'light'));

  const setTheme = (id: ThemeId) => setThemeId(id);

  return (
    <ThemeContext.Provider value={{ themeId, theme, setTheme, mode, setMode, toggleMode }}>
      {children}
    </ThemeContext.Provider>
  );
};
