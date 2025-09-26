// Google Drive API utility for syncing todos
import type { Todo } from '../types';

// Google Drive API configuration
const DISCOVERY_DOC = 'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest';
const SCOPES = 'https://www.googleapis.com/auth/drive.appdata';
const TODO_FILE_NAME = 'todos-app-data.json';

declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

interface GoogleDriveConfig {
  accessToken?: string;
  refreshToken?: string;
  fileId?: string;
  clientId?: string;
}

export class GoogleDriveSync {
  private isInitialized = false;
  private tokenClient: any = null;
  private config: GoogleDriveConfig = {};

  constructor(config: GoogleDriveConfig = {}) {
    this.config = config;
  }

  async initialize(clientId: string): Promise<void> {
    if (this.isInitialized) return;

    // Load Google API script if not already loaded
    if (!window.gapi) {
      await this.loadGoogleAPI();
    }

    // Initialize the API
    await new Promise<void>((resolve, reject) => {
      window.gapi.load('client', async () => {
        try {
          await window.gapi.client.init({
            discoveryDocs: [DISCOVERY_DOC],
          });
          resolve();
        } catch (error) {
          reject(error);
        }
      });
    });

    // Initialize Google Identity Services
    if (!window.google?.accounts?.oauth2) {
      await this.loadGoogleIdentity();
    }

    this.tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPES,
      callback: '', // Will be set when requesting access
    });

    this.isInitialized = true;
  }

  private async loadGoogleAPI(): Promise<void> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://apis.google.com/js/api.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Google API'));
      document.head.appendChild(script);
    });
  }

  private async loadGoogleIdentity(): Promise<void> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Google Identity'));
      document.head.appendChild(script);
    });
  }

  async requestAccessToken(): Promise<string> {
    return new Promise((resolve, reject) => {
      this.tokenClient.callback = (resp: any) => {
        if (resp.error !== undefined) {
          console.error('OAuth error:', resp.error);
          if (resp.error === 'popup_blocked_by_browser') {
            reject(new Error('Popup blocked by browser. Please allow popups and try again.'));
          } else if (resp.error === 'access_denied') {
            reject(new Error('Access denied. Please grant permission to access Google Drive.'));
          } else if (resp.error === 'invalid_client') {
            reject(new Error('Invalid client configuration. Please check the Google Client ID setup.'));
          } else {
            reject(new Error(`Authentication failed: ${resp.error}`));
          }
          return;
        }
        this.config.accessToken = resp.access_token;
        window.gapi.client.setToken({ access_token: resp.access_token });
        resolve(resp.access_token);
      };

      try {
        this.tokenClient.requestAccessToken({ 
          prompt: 'consent',
          hint: 'Please allow access to Google Drive to sync your todos'
        });
      } catch (error) {
        console.error('Failed to request access token:', error);
        reject(new Error('Failed to open authentication popup. Please check if popups are blocked.'));
      }
    });
  }

  setAccessToken(token: string): void {
    this.config.accessToken = token;
    window.gapi.client.setToken({ access_token: token });
  }

  async findTodoFile(): Promise<string | null> {
    try {
      const response = await window.gapi.client.drive.files.list({
        spaces: 'appDataFolder',
        q: `name='${TODO_FILE_NAME}'`,
        pageSize: 1,
      });

      const files = response.result.files;
      return files && files.length > 0 ? files[0].id : null;
    } catch (error) {
      console.error('Error finding todo file:', error);
      return null;
    }
  }
  async downloadTodos(): Promise<Todo[]> {
    try {
      let fileId = this.config.fileId;
      if (!fileId) {
        const foundFileId = await this.findTodoFile();
        if (!foundFileId) {
          throw new Error('No todo file found on Google Drive');
        }
        fileId = foundFileId;
        this.config.fileId = fileId;
      }

      const response = await window.gapi.client.drive.files.get({
        fileId: fileId,
        alt: 'media',
      });

      const data = JSON.parse(response.body);
      return data.todos || [];
    } catch (error) {
      console.error('Error downloading todos:', error);
      throw new Error('Failed to download todos from Google Drive');
    }
  }  async uploadTodos(todos: Todo[]): Promise<string> {
    try {
      let fileId = this.config.fileId;
      if (!fileId) {
        const foundFileId = await this.findTodoFile();
        fileId = foundFileId || undefined;
      }

      if (fileId) {
        await this.updateTodoFile(fileId, todos);
        return fileId;
      } else {
        return await this.createTodoFile(todos);
      }
    } catch (error) {
      console.error('Error uploading todos:', error);
      throw new Error('Failed to upload todos to Google Drive');
    }
  }

  private async createTodoFile(todos: Todo[]): Promise<string> {
    try {
      const fileContent = JSON.stringify({
        todos,
        exportedAt: Date.now(),
        version: '1.0',
        source: 'Advanced Todo App'
      }, null, 2);

      const fileMetadata = {
        name: TODO_FILE_NAME,
        parents: ['appDataFolder'], // Store in app data folder for privacy
      };

      const response = await window.gapi.client.request({
        path: 'https://www.googleapis.com/upload/drive/v3/files',
        method: 'POST',
        params: {
          uploadType: 'multipart',
        },
        headers: {
          'Content-Type': 'multipart/related; boundary="foo_bar_baz"',
        },
        body: `--foo_bar_baz\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(fileMetadata)}\r\n--foo_bar_baz\r\nContent-Type: application/json\r\n\r\n${fileContent}\r\n--foo_bar_baz--`,
      });

      this.config.fileId = response.result.id;
      return response.result.id;
    } catch (error) {
      console.error('Error creating todo file:', error);
      throw new Error('Failed to create todo file on Google Drive');
    }
  }

  async updateTodoFile(fileId: string, todos: Todo[]): Promise<void> {
    try {
      const fileContent = JSON.stringify({
        todos,
        exportedAt: Date.now(),
        version: '1.0',
        source: 'Advanced Todo App'
      }, null, 2);

      await window.gapi.client.request({
        path: `https://www.googleapis.com/upload/drive/v3/files/${fileId}`,
        method: 'PATCH',
        params: {
          uploadType: 'media',
        },
        headers: {
          'Content-Type': 'application/json',
        },
        body: fileContent,
      });
    } catch (error) {
      console.error('Error updating todo file:', error);
      throw new Error('Failed to update todo file on Google Drive');
    }
  }

  async testConnection(): Promise<void> {
    try {
      // Check if we have an access token
      if (!this.config.accessToken) {
        throw new Error('No access token available. Please authenticate first.');
      }

      // Test access to appdata folder (which is what we use for storing todos)
      const response = await window.gapi.client.request({
        path: 'https://www.googleapis.com/drive/v3/files',
        method: 'GET',
        params: {
          spaces: 'appDataFolder',
          pageSize: 1,
        }
      });

      if (response.status !== 200) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      console.log('Google Drive connection test successful');
    } catch (error: any) {
      console.error('Connection test failed:', error);
      
      // Provide more specific error messages based on the error type
      if (error.status === 403) {
        throw new Error('Google Drive API access forbidden. Please ensure the Google Drive API is enabled in your Google Cloud Console.');
      } else if (error.status === 401) {
        throw new Error('Authentication expired. Please sign in again.');
      } else if (error.message?.includes('API key')) {
        throw new Error('API key configuration issue. Please check your Google Cloud Console setup.');
      } else {
        throw new Error(`Connection test failed: ${error.message || 'Unknown error'}`);
      }
    }
  }

  getConfig(): GoogleDriveConfig {
    return { ...this.config };
  }

  updateConfig(config: Partial<GoogleDriveConfig>): void {
    this.config = { ...this.config, ...config };
  }
}

export default GoogleDriveSync;
