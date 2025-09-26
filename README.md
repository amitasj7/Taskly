# Advanced Todo App

A feature-rich, privacy-focused todo application with Google Drive synchronization.

## ✨ Features

- **Task Management**: Create, edit, delete, and organize todos with priorities, categories, and due dates
- **Privacy-Focused Google Drive Sync**: Secure synchronization using Google Drive's app data folder
- **Dark/Light Theme**: Toggle between themes with system preference detection
- **Pomodoro Timer**: Built-in productivity timer with customizable intervals
- **Calendar View**: Visualize your tasks in a calendar format
- **Keyboard Shortcuts**: Efficient navigation and task management
- **Import/Export**: Backup and restore your data
- **Progress Tracking**: Visual progress indicators and statistics
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## 🚀 Quick Start

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone or download the project**
```bash
cd my-todo
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
   - Copy `.env.example` to `.env`
   - The Google Client ID is already configured for immediate use
   - For production deployment, replace with your own Google Cloud Console credentials

4. **Start the development server**
```bash
npm run dev
```

5. **Open your browser**
   - Navigate to `http://localhost:5173`
   - Start managing your todos!

## 🔧 Environment Configuration

The app uses environment variables for configuration. Create a `.env` file in the root directory:

```env
# Google Drive API Configuration
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

**Note**: The Google Client ID is safe to expose in frontend code as it's designed for public OAuth flows and only allows access to files created by this specific app.

## 🔐 Google Drive Setup (Optional)

The app comes pre-configured with a working Google Client ID. However, for production use or custom deployments, you can set up your own Google Cloud Console project:

1. Follow the detailed setup guide in `GOOGLE_DRIVE_SETUP.md`
2. Replace the `VITE_GOOGLE_CLIENT_ID` in your `.env` file
3. Restart the development server

## 📋 Usage Guide

### Basic Task Management

1. **Adding Tasks**
   - Type in the input field and press Enter or click the add button
   - Set due dates, priorities, and tags
   - Add subtasks for complex projects

2. **Managing Tasks**
   - Double-click to edit tasks
   - Use checkboxes to mark as complete
   - Delete with the trash icon
   - Click the 🍅 button to start a Pomodoro session

### Calendar View

1. **Switch Views**
   - Click the "Calendar" button to switch from list view
   - Toggle between Month and Week views

2. **Navigation**
   - Click on dates to see tasks for that day
   - Use navigation arrows in week view

### Pomodoro Timer

1. **Starting a Session**
   - Click the 🍅 button on any task
   - Timer will appear at the bottom
   - Click "Start" to begin

2. **Managing Sessions**
   - Pause/Resume as needed
   - Timer automatically switches between work and break
   - View session history for each task

### Sync & Backup

#### Google Drive Sync

1. **Setup (One-time)**
   - To enable Google Drive sync, you'll need to set up Google Cloud Console:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable the Google Drive API
   - Create credentials (OAuth 2.0 Client ID) for a web application
   - Add your domain to authorized JavaScript origins
   - Copy the Client ID and add it to the `GOOGLE_CLIENT_ID` variable in `SyncSettings.tsx`

2. **Usage**
   - Click the cloud icon to open sync settings
   - Enable Google Drive sync
   - Click "Sign in with Google" to authenticate
   - Click "Upload" to sync your todos to Google Drive
   - Click "Download" to restore from Google Drive
   - Enable "Auto-sync" for automatic synchronization

3. **Privacy & Security**
   - Your todos are stored in Google Drive's app data folder
   - Only this app can access your todo data
   - Data is encrypted in transit
   - You can revoke access anytime in your Google Account settings

#### Import/Export

1. **Export**
   - Click the export button to download your todos as JSON
   - This creates a backup file you can save anywhere

2. **Import**
   - Click the import button to select a JSON file
   - Your existing todos will be preserved (import adds to existing data)

### Keyboard Shortcuts

- `n` - Create new task
- `j` / `k` - Navigate up/down tasks
- `Enter` - Toggle task completion
- `Delete` - Delete selected task
- `Ctrl+A` - Select all tasks
- `Esc` - Cancel current action
- `?` - Show keyboard shortcuts help (click ⌨️ button)

## 🔧 Technical Details

### Built With
- **React 18** - Modern React with hooks
- **TypeScript** - Full type safety
- **Vite** - Fast build tool and dev server
- **CSS Custom Properties** - Theme system
- **Web APIs** - Notifications, localStorage
- **date-fns** - Date manipulation
- **react-calendar** - Calendar component

### Key Features Implemented
- **Local Storage Persistence** - All data saved locally
- **Dark/Light Theme System** - Complete theme switching
- **Notification System** - Browser notifications for reminders
- **Keyboard Navigation** - Full app control via keyboard
- **Import/Export** - JSON backup and restore
- **Sync Integration** - Multiple sync providers
- **Pomodoro Timer** - Complete productivity timer
- **Calendar Integration** - Monthly and weekly views
- **Advanced Filtering** - Multiple filter and sort options

## 🎯 Recent Updates

✅ **Calendar/Timeline View** - Month and week views with task visualization
✅ **Pomodoro Timer Integration** - 25/5 minute timer with session tracking
✅ **Google Drive Sync** - Secure, privacy-focused sync with Google Drive
✅ **Enhanced UI** - Improved responsive design and accessibility
✅ **Time Tracking** - Track time spent on each task
✅ **Session History** - View past Pomodoro sessions
✅ **Auto-sync** - Automatic synchronization capabilities

## 📱 Mobile Support

The app is fully responsive and works well on mobile devices with touch-friendly interface and optimized layouts.

## 🔒 Privacy & Data

- **Local-First** - All data stored locally by default
- **Privacy-Focused Sync** - Google Drive sync uses app data folder (only accessible by this app)
- **Optional Sync** - Sync is completely optional
- **No Tracking** - No analytics or tracking
- **Open Source** - Full code transparency

---

**Happy Productivity!** 🚀
