import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(localStorage.getItem('app-theme') || 'blue');

  useEffect(() => {
    // Remove all theme classes first
    const themeClasses = ['theme-blue', 'theme-emerald', 'theme-rose', 'theme-amber', 'theme-slate', 'theme-purple', 'theme-midnight'];
    document.documentElement.classList.remove(...themeClasses);
    
    // Add the selected one
    if (theme !== 'blue') {
      document.documentElement.classList.add(`theme-${theme}`);
    }
    
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
