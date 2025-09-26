import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

const ThemeToggle: React.FC = () => {
  const { theme, setTheme, effectiveTheme } = useTheme();

  const getIcon = () => {
    switch (theme) {
      case 'light':
        return '☀️';
      case 'dark':
        return '🌙';
      case 'system':
      default:
        return effectiveTheme === 'dark' ? '🌙' : '☀️';
    }
  };

  const getNextTheme = () => {
    switch (theme) {
      case 'light':
        return 'dark';
      case 'dark':
        return 'system';
      case 'system':
      default:
        return 'light';
    }
  };

  const getLabel = () => {
    switch (theme) {
      case 'light':
        return 'Light mode';
      case 'dark':
        return 'Dark mode';
      case 'system':
      default:
        return `System (${effectiveTheme})`;
    }
  };

  return (
    <button
      className="theme-toggle"
      onClick={() => setTheme(getNextTheme())}
      title={`Switch to ${getNextTheme()} theme`}
      aria-label={`Current theme: ${getLabel()}. Click to change theme.`}
    >
      <span className="theme-toggle-icon" role="img" aria-hidden="true">
        {getIcon()}
      </span>
      <span className="theme-toggle-label">
        {getLabel()}
      </span>
    </button>
  );
};

export default ThemeToggle;
