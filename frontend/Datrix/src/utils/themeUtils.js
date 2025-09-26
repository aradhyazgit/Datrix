import { API_CONFIG, APP_CONFIG } from '../config';

/**
 * Available themes in the application
 * @type {Object}
 */
const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
};

/**
 * Theme configuration
 * @type {Object}
 */
const themeConfig = {
  // Default theme
  defaultTheme: THEMES.LIGHT,
  
  // Theme storage key
  storageKey: 'theme_preference',
  
  // HTML attribute for theme
  attribute: 'data-theme',
  
  // Class name for dark mode
  darkClass: 'dark',
};

/**
 * Gets the current theme preference from localStorage or system preference
 * @returns {string} The current theme preference
 */
export const getThemePreference = () => {
  // Check for saved theme preference
  const savedTheme = localStorage.getItem(themeConfig.storageKey);
  
  // If user has explicitly set a preference, use it
  if (savedTheme && Object.values(THEMES).includes(savedTheme)) {
    return savedTheme;
  }
  
  // Check system preference
  if (typeof window !== 'undefined' && window.matchMedia) {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? THEMES.DARK : THEMES.LIGHT;
  }
  
  // Default to light theme
  return themeConfig.defaultTheme;
};

/**
 * Applies the specified theme to the document
 * @param {string} theme - Theme to apply (light, dark, or system)
 */
export const applyTheme = (theme) => {
  // Save the theme preference
  localStorage.setItem(themeConfig.storageKey, theme);
  
  // Determine the actual theme to apply
  let themeToApply = theme;
  
  if (theme === THEMES.SYSTEM) {
    // Use system preference
    if (typeof window !== 'undefined' && window.matchMedia) {
      themeToApply = window.matchMedia('(prefers-color-scheme: dark)').matches 
        ? THEMES.DARK 
        : THEMES.LIGHT;
    } else {
      themeToApply = themeConfig.defaultTheme;
    }
  }
  
  // Apply the theme to the document
  const root = document.documentElement;
  
  if (themeToApply === THEMES.DARK) {
    root.classList.add(themeConfig.darkClass);
    root.setAttribute(themeConfig.attribute, THEMES.DARK);
  } else {
    root.classList.remove(themeConfig.darkClass);
    root.setAttribute(themeConfig.attribute, THEMES.LIGHT);
  }
};

/**
 * Initializes the theme based on user preference
 */
export const initializeTheme = () => {
  const theme = getThemePreference();
  applyTheme(theme);
  
  // Watch for system theme changes if using system preference
  if (typeof window !== 'undefined' && window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = () => {
      const currentTheme = localStorage.getItem(themeConfig.storageKey);
      if (currentTheme === THEMES.SYSTEM) {
        applyTheme(THEMES.SYSTEM);
      }
    };
    
    // Add event listener for system theme changes
    try {
      mediaQuery.addEventListener('change', handleChange);
    } catch (e) {
      // Fallback for older browsers
      mediaQuery.addListener(handleChange);
    }
    
    // Cleanup function
    return () => {
      try {
        mediaQuery.removeEventListener('change', handleChange);
      } catch (e) {
        mediaQuery.removeListener(handleChange);
      }
    };
  }
};

/**
 * Toggles between light and dark themes
 * @returns {string} The new theme
 */
export const toggleTheme = () => {
  const currentTheme = getThemePreference();
  let newTheme;
  
  // If current theme is system, toggle to light or dark based on system preference
  if (currentTheme === THEMES.SYSTEM) {
    newTheme = window.matchMedia('(prefers-color-scheme: dark)').matches 
      ? THEMES.LIGHT 
      : THEMES.DARK;
  } else {
    // Toggle between light and dark
    newTheme = currentTheme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
  }
  
  applyTheme(newTheme);
  return newTheme;
};

/**
 * Gets the current theme (resolved, not the preference)
 * @returns {string} The current active theme (light or dark)
 */
export const getCurrentTheme = () => {
  const preference = getThemePreference();
  
  if (preference === THEMES.SYSTEM) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches 
      ? THEMES.DARK 
      : THEMES.LIGHT;
  }
  
  return preference;
};

/**
 * Hook for using theme in React components
 * @returns {{
 *   theme: string,
 *   themePreference: string,
 *   setTheme: (theme: string) => void,
 *   toggleTheme: () => void,
 *   isDark: boolean
 * }}
 */
export const useTheme = () => {
  const [themePreference, setThemePreference] = React.useState(getThemePreference);
  const [currentTheme, setCurrentTheme] = React.useState(getCurrentTheme);
  
  React.useEffect(() => {
    // Apply theme on mount and when preference changes
    applyTheme(themePreference);
    setCurrentTheme(getCurrentTheme());
    
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = () => {
      if (themePreference === THEMES.SYSTEM) {
        setCurrentTheme(getCurrentTheme());
      }
    };
    
    try {
      mediaQuery.addEventListener('change', handleChange);
    } catch (e) {
      mediaQuery.addListener(handleChange);
    }
    
    return () => {
      try {
        mediaQuery.removeEventListener('change', handleChange);
      } catch (e) {
        mediaQuery.removeListener(handleChange);
      }
    };
  }, [themePreference]);
  
  const setTheme = (theme) => {
    if (!Object.values(THEMES).includes(theme)) {
      console.warn(`Invalid theme: ${theme}. Must be one of:`, Object.values(THEMES));
      return;
    }
    setThemePreference(theme);
  };
  
  return {
    theme: currentTheme,
    themePreference,
    setTheme,
    toggleTheme: () => setTheme(toggleTheme()),
    isDark: currentTheme === THEMES.DARK,
  };
};

export default {
  THEMES,
  getThemePreference,
  applyTheme,
  initializeTheme,
  toggleTheme,
  getCurrentTheme,
  useTheme,
};
