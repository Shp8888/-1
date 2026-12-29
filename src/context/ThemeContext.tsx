import React, { createContext, useContext, useState } from 'react';

export type ThemeMode = 'calm' | 'contrast';

const themes = {
  calm: {
    background: '#F7F3EB',
    card: '#FFFEFA',
    button: '#526B58',
    text: '#52617D',
    secondaryText: '#858477',
    border: '#EAE5D9',
    selected: '#EDF3E9',
    selectedText: '#526B58',
    input: '#F8F6F0',
    soft: '#EDF3E9',
    badge: '#FFF3D9',
    progress: '#8EAD91',
    decoration: '#A9C9C8',
  },
  contrast: {
    background: '#FFFFFF',
    card: '#FFFFFF',
    button: '#263F70',
    text: '#263F70',
    secondaryText: '#344D70',
    border: '#263F70',
    selected: '#263F70',
    selectedText: '#FFFFFF',
    input: '#FFFFFF',
    soft: '#F0F3F9',
    badge: '#E8EDF7',
    progress: '#263F70',
    decoration: '#263F70',
  },
};

type ThemeContextType = {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  colors: typeof themes.calm;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('calm');

  return (
    <ThemeContext.Provider
      value={{
        mode,
        setMode,
        colors: themes[mode],
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }

  return context;
}