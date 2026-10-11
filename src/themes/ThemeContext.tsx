import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeId, ThemeConfig, THEME_CONFIGS } from './themeConfig';

interface ThemeContextValue {
  themeId: ThemeId;
  theme: ThemeConfig;
  setTheme: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  themeId: 'gothic',
  theme: THEME_CONFIGS.gothic,
  setTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    const saved = localStorage.getItem('obsidian_theme');
    if (saved && saved in THEME_CONFIGS) return saved as ThemeId;
    return 'gothic';
  });

  const theme = THEME_CONFIGS[themeId];

  useEffect(() => {
    localStorage.setItem('obsidian_theme', themeId);

    // Apply theme CSS class to <html>
    const root = document.documentElement;
    Object.values(THEME_CONFIGS).forEach((t) => root.classList.remove(t.cssClass));
    root.classList.add(theme.cssClass);

    // Set CSS custom properties for runtime theme colors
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

  const setTheme = (id: ThemeId) => setThemeId(id);

  return (
    <ThemeContext.Provider value={{ themeId, theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
