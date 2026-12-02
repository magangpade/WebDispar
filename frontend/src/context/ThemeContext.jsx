import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const DEFAULT_THEME = {
  primary_color: '#1F5BA6',
  secondary_color: '#383087',
  accent_color: '#5C2180',
  highlight_color: '#f59e0b',
  nama_tema: 'Sulteng Biru Ungu',
  badge_icon: 'none',
  seasonal_badge: ''
};

export const isOriginalTheme = (t) =>
  String(t?.nama_tema || '').toLowerCase().startsWith('webdispar original');

const ORIGINAL_PRIMARY_SCALE = {
  50: '#f0f9ff',
  100: '#e0f2fe',
  200: '#bae6fd',
  300: '#7dd3fc',
  400: '#38bdf8',
  500: '#0ea5e9',
  600: '#0284c7',
  700: '#0369a1',
  800: '#075985',
  900: '#0c4a6e',
  950: '#082f49',
};

const ThemeContext = createContext({
  theme: DEFAULT_THEME,
  isOriginal: false,
  loading: false,
  updateThemeState: () => {},
  fetchTheme: () => {}
});

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    try {
      const cached = localStorage.getItem('app_theme');
      return cached ? JSON.parse(cached) : DEFAULT_THEME;
    } catch {
      return DEFAULT_THEME;
    }
  });
  const [loading, setLoading] = useState(false);

  const applyCssVariables = (t) => {
    if (!t) return;
    const root = document.documentElement;
    const original = isOriginalTheme(t);
    root.dataset.themeMode = original ? 'original' : 'default';

    if (original) {
      // Exact WebDispar Original palette: solid #0B192C midnight navy + #0284C7 sky + #F59E0B/#FACC15 amber gold (no gradient mix)
      root.style.setProperty('--color-primary', '#0284c7');
      root.style.setProperty('--color-secondary', '#0b192c');
      root.style.setProperty('--color-accent', '#0b192c');
      root.style.setProperty('--color-highlight', '#f59e0b');

      Object.entries(ORIGINAL_PRIMARY_SCALE).forEach(([step, hex]) => {
        root.style.setProperty(`--color-primary-${step}`, hex);
      });

      root.style.setProperty('--color-navy-700', '#334e68');
      root.style.setProperty('--color-navy-800', '#243b53');
      root.style.setProperty('--color-navy-900', '#102a43');
      root.style.setProperty('--color-navy-950', '#0a1929');

      root.style.setProperty('--color-gold-400', '#facc15');
      root.style.setProperty('--color-gold-500', '#eab308');

      root.style.setProperty('--blue', '#0284c7');
      root.style.setProperty('--purple', '#0b192c');
      root.style.setProperty('--amber', '#f59e0b');
      root.style.setProperty('--grad', '#0b192c');

      root.style.setProperty('--theme-gradient', '#0b192c');
      root.style.setProperty('--theme-gradient-vertical', '#0b192c');
      root.style.setProperty('--theme-gradient-diagonal', '#0b192c');
      return;
    }

    const p = t.primary_color || '#1F5BA6';
    const s = t.secondary_color || '#383087';
    const a = t.accent_color || '#5C2180';
    const h = t.highlight_color || '#f59e0b';

    root.style.setProperty('--color-primary', p);
    root.style.setProperty('--color-secondary', s);
    root.style.setProperty('--color-accent', a);
    root.style.setProperty('--color-highlight', h);

    // Sync Tailwind v4 semantic palette tokens so ALL pages, table headers, badges, & buttons follow Admin theme
    root.style.setProperty('--color-primary-50', `color-mix(in srgb, ${p} 8%, white)`);
    root.style.setProperty('--color-primary-100', `color-mix(in srgb, ${p} 16%, white)`);
    root.style.setProperty('--color-primary-200', `color-mix(in srgb, ${p} 30%, white)`);
    root.style.setProperty('--color-primary-300', `color-mix(in srgb, ${p} 50%, white)`);
    root.style.setProperty('--color-primary-400', `color-mix(in srgb, ${p} 72%, white)`);
    root.style.setProperty('--color-primary-500', `color-mix(in srgb, ${p} 88%, white)`);
    root.style.setProperty('--color-primary-600', p);
    root.style.setProperty('--color-primary-700', s);
    root.style.setProperty('--color-primary-800', a);
    root.style.setProperty('--color-primary-900', `color-mix(in srgb, ${a} 78%, #070d19)`);
    root.style.setProperty('--color-primary-950', `color-mix(in srgb, ${a} 60%, #050914)`);

    root.style.setProperty('--color-navy-700', `color-mix(in srgb, ${p} 65%, #1e293b)`);
    root.style.setProperty('--color-navy-800', `color-mix(in srgb, ${s} 70%, #0f172a)`);
    root.style.setProperty('--color-navy-900', `color-mix(in srgb, ${s} 60%, #081121)`);
    root.style.setProperty('--color-navy-950', `color-mix(in srgb, ${a} 50%, #050a14)`);

    root.style.setProperty('--color-gold-400', h);
    root.style.setProperty('--color-gold-500', `color-mix(in srgb, ${h} 86%, #000)`);

    // Sync Admin Ruang CSS variables
    root.style.setProperty('--blue', p);
    root.style.setProperty('--purple', a);
    root.style.setProperty('--amber', h);
    root.style.setProperty('--grad', `linear-gradient(120deg, ${p} 0%, ${s} 55%, ${a} 100%)`);

    // Gradient Variasi
    root.style.setProperty('--theme-gradient', `linear-gradient(to right, ${p}, ${s}, ${a})`);
    root.style.setProperty('--theme-gradient-vertical', `linear-gradient(to bottom, ${a}, ${s}, ${p})`);
    root.style.setProperty('--theme-gradient-diagonal', `linear-gradient(135deg, ${p}, ${s}, ${a})`);
  };

  const fetchTheme = () => {
    setLoading(true);
    api.get('/tema')
      .then((res) => {
        if (res.data) {
          setTheme(res.data);
          localStorage.setItem('app_theme', JSON.stringify(res.data));
          applyCssVariables(res.data);
        }
      })
      .catch(() => {
        applyCssVariables(DEFAULT_THEME);
      })
      .finally(() => setLoading(false));
  };

  const updateThemeState = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('app_theme', JSON.stringify(newTheme));
    applyCssVariables(newTheme);
  };

  useEffect(() => {
    applyCssVariables(theme);
    fetchTheme();
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, isOriginal: isOriginalTheme(theme), loading, updateThemeState, fetchTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
