import React, { useState, useEffect } from 'react';
import type { SyncSettings, Todo } from '../types';
import { GoogleDriveSync } from '../utils/googleDrive';

interface SyncSettingsProps {
  settings: SyncSettings;
  onUpdateSettings: (settings: SyncSettings) => void;
  todos: Todo[];
  onSyncComplete: (success: boolean, message: string, downloadedTodos?: Todo[]) => void;
}

const SyncSettingsComponent: React.FC<SyncSettingsProps> = ({
  settings,
  onUpdateSettings,
  todos,
  onSyncComplete,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [googleDrive, setGoogleDrive] = useState<GoogleDriveSync | null>(null);  // Google Client ID - From environment variables
  const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '785754863455-7tbtoqrkasolpnl79ugf5coeifhohfg9.apps.googleusercontent.com';
  useEffect(() => {
    // Always initialize Google Drive when component mounts to allow authentication
    initializeGoogleDrive();
  }, []);
  const initializeGoogleDrive = async () => {
    try {
      if (!GOOGLE_CLIENT_ID) {
        console.error('Google Client ID not found');
        onSyncComplete(false, 'Google Client ID not configured. Please check your environment setup.');
        return;
      }

      console.log('Initializing Google Drive with Client ID:', GOOGLE_CLIENT_ID.substring(0, 20) + '...');
      const drive = new GoogleDriveSync(settings.config);
      await drive.initialize(GOOGLE_CLIENT_ID);
      
      if (settings.config.accessToken) {
        drive.setAccessToken(settings.config.accessToken);
      }
      
      setGoogleDrive(drive);
    } catch (error) {
      console.error('Failed to initialize Google Drive:', error);
      onSyncComplete(false, 'Failed to initialize Google Drive API');
    }
  };
  const handleGoogleAuth = async () => {
    if (!googleDrive) {
      // Try to initialize Google Drive if not already done
      console.log('Google Drive not initialized, attempting to initialize...');
      await initializeGoogleDrive();
      
      if (!googleDrive) {
        onSyncComplete(false, 'Failed to initialize Google Drive. Please refresh the page and try again.');
        return;
      }
    }    setIsAuthenticating(true);
    try {
      const accessToken = await googleDrive.requestAccessToken();
      
      onUpdateSettings({
        ...settings,
        config: {
          ...settings.config,
          accessToken,
        }
      });

      onSyncComplete(true, 'Successfully authenticated with Google Drive');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        if (errorMessage.includes('invalid_client') || errorMessage.includes('Access blocked')) {
        onSyncComplete(false, 'Access blocked: Please configure authorized origins in Google Cloud Console. Check LOCALHOST_FIX.md or NGROK_SETUP.md for detailed instructions.');
      } else {
        onSyncComplete(false, `Authentication failed: ${errorMessage}`);
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleUpload = async () => {
    if (!googleDrive || !settings.config.accessToken) {
      onSyncComplete(false, 'Please authenticate with Google Drive first');
      return;
    }

    setIsSyncing(true);
    try {
      const fileId = await googleDrive.uploadTodos(todos);
      
      onUpdateSettings({
        ...settings,
        config: {
          ...settings.config,
          fileId,
        },
        lastSync: Date.now()
      });

      onSyncComplete(true, `Successfully uploaded ${todos.length} todos to Google Drive`);    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage.includes('insufficientScopes')) {
        onSyncComplete(false, 'Insufficient permissions: Please re-authenticate to grant Google Drive access.');
      } else if (errorMessage.includes('403')) {
        onSyncComplete(false, 'Access forbidden: Please ensure Google Drive API is enabled and re-authenticate.');
      } else {
        onSyncComplete(false, `Upload failed: ${errorMessage}`);
      }
    } finally {
      setIsSyncing(false);
    }
  };
  const handleDownload = async () => {
    if (!googleDrive || !settings.config.accessToken) {
      onSyncComplete(false, 'Please authenticate with Google Drive first');
      return;
    }    setIsSyncing(true);
    try {
      const remoteTodos = await googleDrive.downloadTodos();
      
      // Pass the downloaded todos back to the parent component
      onSyncComplete(true, `Found ${remoteTodos.length} todos in Google Drive`, remoteTodos);} catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage.includes('insufficientScopes')) {
        onSyncComplete(false, 'Insufficient permissions: Please re-authenticate to grant Google Drive access.');
      } else if (errorMessage.includes('403')) {
        onSyncComplete(false, 'Access forbidden: Please ensure Google Drive API is enabled and re-authenticate.');
      } else {
        onSyncComplete(false, `Download failed: ${errorMessage}`);
      }
    } finally {
      setIsSyncing(false);
    }
  };
  const testConnection = async () => {
    if (!googleDrive || !settings.config.accessToken) {
      onSyncComplete(false, 'Please authenticate with Google Drive first');
      return;
    }

    setTestingConnection(true);
    try {
      await googleDrive.testConnection();
      onSyncComplete(true, 'Connection to Google Drive successful');    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage.includes('403') || errorMessage.includes('forbidden') || errorMessage.includes('API access forbidden')) {
        onSyncComplete(false, 'API access forbidden: Please enable Google Drive API in Google Cloud Console. Check LOCALHOST_FIX.md for detailed steps.');
      } else if (errorMessage.includes('insufficientScopes')) {
        onSyncComplete(false, 'Insufficient permissions: Please re-authenticate to grant Google Drive access.');
      } else {
        onSyncComplete(false, `Connection test failed: ${errorMessage}`);
      }
    } finally {
      setTestingConnection(false);
    }
  };

  const isAuthenticated = !!settings.config.accessToken;

  return (
    <div className="sync-settings">
      <div className="sync-header">
        <button
          className="sync-toggle"
          onClick={() => setIsExpanded(!isExpanded)}
          title="Sync Settings"
        >
          <span role="img" aria-hidden="true">☁️</span>
          Sync
          <span className={`expand-icon ${isExpanded ? 'expanded' : ''}`}>▼</span>
        </button>
        
        {settings.enabled && (
          <div className="sync-status">
            <span className={`status-indicator ${settings.lastSync ? 'synced' : 'unsynced'}`}>
              {settings.lastSync ? '✓' : '⚠️'}
            </span>
            {settings.lastSync && (
              <span className="last-sync">
                Last: {new Date(settings.lastSync).toLocaleDateString()}
              </span>
            )}
          </div>
        )}
      </div>

      {isExpanded && (
        <div className="sync-content">
          <div className="sync-enable">
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => onUpdateSettings({
                  ...settings,
                  enabled: e.target.checked,
                  provider: e.target.checked ? 'google-drive' : null
                })}
              />
              <span className="checkmark"></span>
              Enable Google Drive sync
            </label>
          </div>

          {settings.enabled && (
            <>
              <div className="google-drive-info">
                <div className="info-section">
                  <h4>🔒 Privacy & Security</h4>
                  <ul>
                    <li>Your todos are stored in Google Drive's app data folder</li>
                    <li>Only this app can access your todo data</li>
                    <li>Data is encrypted in transit</li>
                    <li>You can revoke access anytime in your Google Account settings</li>
                  </ul>
                </div>
                
                <div className="auth-section">
                  {!isAuthenticated ? (
                    <div className="auth-required">
                      <p>Authentication required to sync with Google Drive</p>
                      <button
                        className="btn btn-primary"
                        onClick={handleGoogleAuth}
                        disabled={isAuthenticating || !GOOGLE_CLIENT_ID}
                      >
                        {isAuthenticating ? 'Authenticating...' : 'Sign in with Google'}
                      </button>
                      {!GOOGLE_CLIENT_ID && (
                        <small className="error">Google Client ID not configured</small>
                      )}
                    </div>
                  ) : (
                    <div className="auth-success">
                      <p>✅ Authenticated with Google Drive</p>
                      <small>You can now sync your todos</small>
                    </div>
                  )}
                </div>
              </div>

              <div className="auto-sync">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    checked={settings.autoSync}
                    onChange={(e) => onUpdateSettings({
                      ...settings,
                      autoSync: e.target.checked
                    })}
                    disabled={!isAuthenticated}
                  />
                  <span className="checkmark"></span>
                  Auto-sync on changes
                </label>
              </div>

              <div className="sync-actions">
                <button
                  className="btn btn-secondary"
                  onClick={testConnection}
                  disabled={!isAuthenticated || testingConnection}
                >
                  {testingConnection ? 'Testing...' : 'Test Connection'}
                </button>
                
                <button
                  className="btn btn-primary"
                  onClick={handleUpload}
                  disabled={!isAuthenticated || isSyncing}
                >
                  {isSyncing ? 'Uploading...' : `Upload (${todos.length})`}
                </button>
                
                <button
                  className="btn btn-secondary"
                  onClick={handleDownload}
                  disabled={!isAuthenticated || isSyncing}
                >
                  {isSyncing ? 'Downloading...' : 'Download'}
                </button>
              </div>

              <div className="sync-warning">
                <p><strong>⚠️ Warning:</strong> Downloading will replace your current todos. Make sure to backup your data first using the export feature.</p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SyncSettingsComponent;
