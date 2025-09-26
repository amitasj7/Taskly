import { useEffect, useCallback } from 'react';

interface KeyboardShortcuts {
  onNewTask: () => void;
  onToggleTask: () => void;
  onDeleteTask: () => void;
  onNavigateUp: () => void;
  onNavigateDown: () => void;
  onSelectAll: () => void;
  onEscape: () => void;
}

export default function useKeyboardShortcuts({
  onNewTask,
  onToggleTask,
  onDeleteTask,
  onNavigateUp,
  onNavigateDown,
  onSelectAll,
  onEscape,
}: KeyboardShortcuts) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Don't trigger shortcuts when typing in inputs
    const target = event.target as HTMLElement;
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.contentEditable === 'true'
    ) {
      // Allow Escape to blur inputs
      if (event.key === 'Escape') {
        target.blur();
        onEscape();
      }
      return;
    }

    // Prevent default for our shortcuts
    const shouldPreventDefault = ['n', 'j', 'k', 'Enter', 'Delete', 'Backspace', 'a'].includes(event.key) ||
      (event.ctrlKey && ['a'].includes(event.key));

    if (shouldPreventDefault) {
      event.preventDefault();
    }

    // Handle shortcuts
    switch (event.key) {
      case 'n':
        onNewTask();
        break;
      case 'j':
        onNavigateDown();
        break;
      case 'k':
        onNavigateUp();
        break;
      case 'Enter':
        onToggleTask();
        break;
      case 'Delete':
      case 'Backspace':
        onDeleteTask();
        break;
      case 'a':
        if (event.ctrlKey) {
          onSelectAll();
        }
        break;
      case 'Escape':
        onEscape();
        break;
    }
  }, [onNewTask, onToggleTask, onDeleteTask, onNavigateUp, onNavigateDown, onSelectAll, onEscape]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return {
    // Return keyboard shortcut help text
    shortcuts: [
      { key: 'n', description: 'New task' },
      { key: 'j/k', description: 'Navigate tasks' },
      { key: 'Enter', description: 'Toggle completion' },
      { key: 'Del', description: 'Delete task' },
      { key: 'Ctrl+A', description: 'Select all' },
      { key: 'Esc', description: 'Cancel/blur' },
    ],
  };
}
