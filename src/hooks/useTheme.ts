import { useState, useEffect, useCallback } from 'react';

export type Theme = 'light' | 'dark';

// Custom hook for managing theme state
// Tried to make it work with system preferences but had some issues initially
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    // First check if user has a saved preference
    const stored = localStorage.getItem('calendar-theme') as Theme;
    if (stored && (stored === 'light' || stored === 'dark')) {
      return stored;
    }

    // Default to light mode instead of system preference
    // Makes it easier to demonstrate both themes
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;

    // Apply dark class to html element for Tailwind
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Save to localStorage so it persists
    localStorage.setItem('calendar-theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  return { theme, toggleTheme };
}
