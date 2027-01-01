'use client';

import { useEffect, useState, useRef, useSyncExternalStore } from 'react';

type Theme = 'light' | 'dark' | 'system';

const THEME_EVENT = 'theme-change';

const subscribe = (onChange: () => void) => {
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
};

const readTheme = () => (localStorage.getItem('theme') as Theme | null) ?? 'system';

const applyTheme = (theme: Theme) => {
  const dark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
};

export default function ThemeToggle() {
  const currentTheme = useSyncExternalStore(subscribe, readTheme, () => 'system' as Theme);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Keep the <html> class in step with the theme and the OS setting
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => applyTheme(currentTheme);
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [currentTheme]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const setTheme = (theme: Theme) => {
    localStorage.setItem('theme', theme);
    window.dispatchEvent(new Event(THEME_EVENT));
    setIsOpen(false);
  };

  const getThemeIcon = (theme: Theme) => {
    switch (theme) {
      case 'light':
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
          </svg>
        );
      case 'dark':
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
          </svg>
        );
      case 'system':
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-2.22l.123.489.804.804A1 1 0 0113 18H7a1 1 0 01-.707-1.707l.804-.804L7.22 15H5a2 2 0 01-2-2V5zm5.771 7H5V5h10v7H8.771z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  const getThemeLabel = (theme: Theme) => {
    switch (theme) {
      case 'light':
        return 'Light';
      case 'dark':
        return 'Dark';
      case 'system':
        return 'System';
    }
  };

  const themes: Theme[] = ['light', 'dark', 'system'];

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex h-9 min-w-[100px] cursor-pointer items-center gap-2 rounded-xl border border-border bg-card/90 px-3 pr-8 shadow-sm backdrop-blur-sm transition-all duration-200 ease-out hover:bg-secondary hover:shadow-md"
        aria-label="Toggle theme"
        aria-expanded={isOpen}
      >
        <div className="text-foreground/75 transition-colors duration-200 group-hover:text-foreground">
          {getThemeIcon(currentTheme)}
        </div>
        <span className="text-sm font-medium text-foreground/75 transition-colors duration-200 group-hover:text-foreground">
          {getThemeLabel(currentTheme)}
        </span>
        <svg 
          className={`absolute right-2 h-3 w-3 text-muted-foreground transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`} 
          fill="currentColor" 
          viewBox="0 0 20 20"
        >
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
      
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-40 animate-in slide-in-from-top-2 rounded-2xl border border-border bg-popover/95 py-2 shadow-xl backdrop-blur-lg duration-200">
            <div className="mb-1 border-b border-border px-3 py-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Theme
            </div>
            {themes.map((theme) => (
              <button
                key={theme}
                onClick={() => setTheme(theme)}
                className={`group flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm font-medium transition-all duration-150 hover:bg-secondary ${
                  currentTheme === theme 
                    ? 'bg-accent text-accent-foreground border-r-2 border-primary'
                    : 'text-foreground/75 hover:text-foreground'
                }`}
              >
                <div className={`transition-transform duration-150 group-hover:scale-110 ${
                  currentTheme === theme ? 'text-primary' : ''
                }`}>
                  {getThemeIcon(theme)}
                </div>
                <span className="flex-1">{getThemeLabel(theme)}</span>
                {currentTheme === theme && (
                  <div className="h-1.5 w-1.5 rounded-full bg-primary"></div>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}