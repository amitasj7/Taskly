import { useCallback } from 'react';
import type { Todo, SyncSettings } from '../types';
import useLocalStorage from './useLocalStorage';
import { GoogleDriveSync } from '../utils/googleDrive';

export default function useSync() {
  const [syncSettings, setSyncSettings] = useLocalStorage<SyncSettings>('sync-settings', {
    enabled: false,
    provider: null,
    config: {},
    autoSync: false,
  });

  // Manual sync function
  const performSync = useCallback(async (todos: Todo[], isUpload: boolean) => {
    if (!syncSettings.enabled || syncSettings.provider !== 'google-drive') {
      throw new Error('Google Drive sync is not enabled or configured');
    }

    const { config } = syncSettings;

    if (!config.accessToken) {
      throw new Error('Google Drive access token is required');
    }

    try {
      const googleDrive = new GoogleDriveSync(config);
      // Note: This assumes Google Drive is already initialized
      // In practice, you'd want to initialize it properly
      
      if (isUpload) {
        const fileId = await googleDrive.uploadTodos(todos);
        // Update config with file ID if it was created
        if (fileId && !config.fileId) {
          const updatedSettings = {
            ...syncSettings,
            config: { ...syncSettings.config, fileId }
          };
          setSyncSettings(updatedSettings);
        }
        return { success: true, fileId };
      } else {
        const remoteTodos = await googleDrive.downloadTodos(config.fileId);
        return remoteTodos;
      }
    } catch (error) {
      console.error('Google Drive sync error:', error);
      throw new Error(`Google Drive sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, [syncSettings]);

  // Auto-sync function
  const autoSync = useCallback(async (todos: Todo[]) => {
    if (!syncSettings.enabled || !syncSettings.autoSync || syncSettings.provider !== 'google-drive') {
      return;
    }

    try {
      // Only auto-sync if it's been more than 5 minutes since last sync
      const lastSync = syncSettings.lastSync || 0;
      const fiveMinutes = 5 * 60 * 1000;
      
      if (Date.now() - lastSync < fiveMinutes) {
        return;
      }

      await performSync(todos, true);
      const updatedSettings = { ...syncSettings, lastSync: Date.now() };
      setSyncSettings(updatedSettings);
    } catch (error) {
      console.warn('Auto-sync failed:', error);
      // Don't throw error for auto-sync failures
    }
  }, [syncSettings, performSync]);

  // Upload todos
  const uploadTodos = useCallback(async (todos: Todo[]) => {
    const result = await performSync(todos, true);
    const updatedSettings = { ...syncSettings, lastSync: Date.now() };
    setSyncSettings(updatedSettings);
    return result;
  }, [performSync, syncSettings]);

  // Download todos
  const downloadTodos = useCallback(async () => {
    const todos = await performSync([], false);
    const updatedSettings = { ...syncSettings, lastSync: Date.now() };
    setSyncSettings(updatedSettings);
    return todos;
  }, [performSync, syncSettings]);

  // Test connection
  const testConnection = useCallback(async () => {
    if (!syncSettings.enabled || syncSettings.provider !== 'google-drive') {
      throw new Error('Google Drive sync is not enabled');
    }

    const { config } = syncSettings;

    if (!config.accessToken) {
      throw new Error('Google Drive access token is required');
    }

    try {
      const googleDrive = new GoogleDriveSync(config);
      await googleDrive.testConnection();
    } catch (error) {
      throw new Error(`Connection test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }, [syncSettings]);

  return {
    syncSettings,
    setSyncSettings,
    uploadTodos,
    downloadTodos,
    testConnection,
    autoSync,
  };
}
