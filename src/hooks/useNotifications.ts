import { useEffect, useRef } from 'react';
import type { Todo } from '../types';

export default function useNotifications(todos: Todo[]) {
  const timeoutsRef = useRef<Map<string, number>>(new Map());
  const permissionGrantedRef = useRef<boolean>(false);

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission().then((permission) => {
          permissionGrantedRef.current = permission === 'granted';
        });
      } else {
        permissionGrantedRef.current = Notification.permission === 'granted';
      }
    }
  }, []);

  // Set up reminders for todos with due dates
  useEffect(() => {
    // Clear existing timeouts
    timeoutsRef.current.forEach((timeout) => clearTimeout(timeout));
    timeoutsRef.current.clear();

    if (!permissionGrantedRef.current || !('Notification' in window)) {
      return;
    }

    const now = Date.now();

    todos.forEach((todo) => {
      if (todo.completed || !todo.dueDate) return;

      const timeUntilDue = todo.dueDate - now;
      
      // Set reminder 5 minutes before due date
      const reminderTime = timeUntilDue - (5 * 60 * 1000);
      
      if (reminderTime > 0 && reminderTime <= 24 * 60 * 60 * 1000) { // Within 24 hours
        const reminderTimeout = setTimeout(() => {
          new Notification('Task Reminder', {
            body: `"${todo.text}" is due in 5 minutes!`,
            icon: '/vite.svg',
            tag: `reminder-${todo.id}`,
          });
        }, reminderTime);

        timeoutsRef.current.set(`reminder-${todo.id}`, reminderTimeout);
      }

      // Set notification for when task becomes overdue
      if (timeUntilDue > 0 && timeUntilDue <= 24 * 60 * 60 * 1000) { // Within 24 hours
        const overdueTimeout = setTimeout(() => {
          new Notification('Task Overdue', {
            body: `"${todo.text}" is now overdue!`,
            icon: '/vite.svg',
            tag: `overdue-${todo.id}`,
          });
        }, timeUntilDue);

        timeoutsRef.current.set(`overdue-${todo.id}`, overdueTimeout);
      }
    });

    // Cleanup on unmount
    return () => {
      timeoutsRef.current.forEach((timeout) => clearTimeout(timeout));
      timeoutsRef.current.clear();
    };
  }, [todos]);

  return {
    hasPermission: permissionGrantedRef.current,
    requestPermission: () => {
      if ('Notification' in window && Notification.permission === 'default') {
        return Notification.requestPermission().then((permission) => {
          permissionGrantedRef.current = permission === 'granted';
          return permission === 'granted';
        });
      }
      return Promise.resolve(permissionGrantedRef.current);
    }
  };
}
