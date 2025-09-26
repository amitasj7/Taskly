import { useState, useMemo, useCallback } from 'react';
import type { Todo, FilterType, PriorityType, SortType, Subtask, RecurrenceRule, ViewType, PomodoroSession } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import useNotifications from './hooks/useNotifications';
import useRecurringScheduler from './hooks/useRecurringScheduler';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';
import useSync from './hooks/useSync';
import { ThemeProvider } from './contexts/ThemeContext';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';
import FilterBar from './components/FilterBar';
import CalendarView from './components/CalendarView';
import PomodoroTimer from './components/PomodoroTimer';
import ThemeToggle from './components/ThemeToggle';
import ImportExport from './components/ImportExport';
import SyncSettings from './components/SyncSettings';
import KeyboardHelpModal from './components/KeyboardHelpModal';
import { sortTodos, areAllSubtasksCompleted } from './utils';
import './App.css';

function AppContent() {
  const [rawTodos, setRawTodos] = useLocalStorage<Todo[]>('todos', []);
  
  // Migrate existing todos to new format
  const todos = useMemo(() => {
    return rawTodos.map(todo => ({
      ...todo,
      subtasks: todo.subtasks || [],
      isRecurring: todo.isRecurring || false,
      pomodoroSessions: todo.pomodoroSessions || [],
      timeSpent: todo.timeSpent || 0,
      meta: {
        priority: todo.meta?.priority || 'medium',
        tags: todo.meta?.tags || [],
      },
    }));
  }, [rawTodos]);
  
  const setTodos = (newTodos: Todo[]) => {
    setRawTodos(newTodos);
  };
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortType>('createdAt');
  const [priorityFilter, setPriorityFilter] = useState<PriorityType | 'all'>('all');
  const [tagFilter, setTagFilter] = useState('');
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [selectedTodoIndex, setSelectedTodoIndex] = useState<number>(-1);
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
  const [currentView, setCurrentView] = useState<ViewType>('list');
  const [selectedTodoForPomodoro, setSelectedTodoForPomodoro] = useState<Todo | null>(null);

  // Set up notifications for reminders
  const { hasPermission, requestPermission } = useNotifications(todos);

  // Set up sync functionality
  const { 
    syncSettings, 
    setSyncSettings, 
    autoSync 
  } = useSync();

  // Generate unique ID
  const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // Add new todo (used by recurring scheduler)
  const addTodoDirectly = useCallback((todo: Todo) => {
    const updatedTodos = [todo, ...todos];
    setTodos(updatedTodos);
    // Auto-sync if enabled
    autoSync(updatedTodos);
  }, [todos, setTodos, autoSync]);

  // Set up recurring task scheduler
  useRecurringScheduler(todos, addTodoDirectly);

  // Add new todo
  const addTodo = (data: {
    text: string;
    dueDate?: number;
    priority: PriorityType;
    tags: string[];
    subtasks: Subtask[];
    recurrence?: RecurrenceRule;
    isRecurring: boolean;
  }) => {
    const newTodo: Todo = {
      id: generateId(),
      text: data.text,
      completed: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      dueDate: data.dueDate,
      subtasks: data.subtasks,
      recurrence: data.recurrence,
      isRecurring: data.isRecurring,
      pomodoroSessions: [],
      timeSpent: 0,
      meta: {
        priority: data.priority,
        tags: data.tags,
      },
    };
    const updatedTodos = [newTodo, ...todos];
    setTodos(updatedTodos);
    // Auto-sync if enabled
    autoSync(updatedTodos);
  };

  // Edit todo
  const editTodo = (data: {
    text: string;
    dueDate?: number;
    priority: PriorityType;
    tags: string[];
    subtasks: Subtask[];
    recurrence?: RecurrenceRule;
    isRecurring: boolean;
  }) => {
    if (editingTodo) {
      setTodos(todos.map(todo =>
        todo.id === editingTodo.id
          ? {
              ...todo,
              text: data.text,
              dueDate: data.dueDate,
              subtasks: data.subtasks,
              recurrence: data.recurrence,
              isRecurring: data.isRecurring,
              meta: {
                priority: data.priority,
                tags: data.tags,
              },
              updatedAt: Date.now(),
            }
          : todo
      ));
      setEditingTodo(null);
    }
  };

  // Start editing
  const startEdit = (todo: Todo) => {
    setEditingTodo(todo);
  };

  // Cancel edit
  const cancelEdit = () => {
    setEditingTodo(null);
  };

  // Toggle todo completion
  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo => {
      if (todo.id === id) {
        const newCompleted = !todo.completed;
        const subtasks = todo.subtasks || [];
        
        // If marking as complete and has subtasks, check if all subtasks are completed
        if (newCompleted && subtasks.length > 0 && !areAllSubtasksCompleted(subtasks)) {
          // Auto-complete all subtasks when main task is completed
          return {
            ...todo,
            completed: newCompleted,
            subtasks: subtasks.map(subtask => ({ ...subtask, completed: true })),
            updatedAt: Date.now(),
          };
        }
        return { ...todo, completed: newCompleted, updatedAt: Date.now() };
      }
      return todo;
    }));
  };

  // Update subtasks
  const updateSubtasks = (todoId: string, subtasks: Subtask[]) => {
    setTodos(todos.map(todo => {
      if (todo.id === todoId) {
        const updatedTodo = { ...todo, subtasks, updatedAt: Date.now() };
        
        // Auto-complete main task if all subtasks are completed
        if (!todo.completed && areAllSubtasksCompleted(subtasks)) {
          updatedTodo.completed = true;
        }
        // Auto-uncomplete main task if it was completed but now has incomplete subtasks
        else if (todo.completed && subtasks.length > 0 && !areAllSubtasksCompleted(subtasks)) {
          updatedTodo.completed = false;
        }
        
        return updatedTodo;
      }
      return todo;
    }));
  };

  // Update todo (for Pomodoro sessions)
  const updateTodo = (todoId: string, updates: Partial<Todo>) => {
    const updatedTodos = todos.map(todo =>
      todo.id === todoId ? { ...todo, ...updates, updatedAt: Date.now() } : todo
    );
    setTodos(updatedTodos);
    // Auto-sync if enabled
    autoSync(updatedTodos);
  };

  // Handle Pomodoro session completion
  const handlePomodoroSessionComplete = (session: PomodoroSession) => {
    // Session is already added to the todo via updateTodo
    console.log('Pomodoro session completed:', session);
  };

  const handleSyncComplete = (success: boolean, message: string, downloadedTodos?: Todo[]) => {
    if (success) {
      console.log('Sync success:', message);
      
      // If this is a download operation with todos, handle the merge
      if (downloadedTodos && Array.isArray(downloadedTodos)) {
        const confirmed = window.confirm(
          `This will replace your current ${todos.length} todos with ${downloadedTodos.length} todos from Google Drive. Continue?`
        );
        if (confirmed) {
          setTodos(downloadedTodos);
          alert(`Successfully downloaded and applied ${downloadedTodos.length} todos from Google Drive`);
        } else {
          alert('Download cancelled by user');
        }
        return;
      }
    } else {
      console.error('Sync error:', message);
    }
    alert(message);
  };

  // Delete todo
  const deleteTodo = (id: string) => {
    const updatedTodos = todos.filter(todo => todo.id !== id);
    setTodos(updatedTodos);
    if (editingTodo && editingTodo.id === id) {
      setEditingTodo(null);
    }
    if (selectedTodoForPomodoro && selectedTodoForPomodoro.id === id) {
      setSelectedTodoForPomodoro(null);
    }
    // Auto-sync if enabled
    autoSync(updatedTodos);
  };

  // Clear completed todos
  const clearCompleted = () => {
    setTodos(todos.filter(todo => !todo.completed));
  };

  // Handle import of todos
  const handleImportTodos = useCallback((importedTodos: Todo[]) => {
    const updatedTodos = [...importedTodos, ...todos];
    setTodos(updatedTodos);
  }, [todos, setTodos]);

  // Get all unique tags
  const availableTags = useMemo(() => {
    const tags = new Set<string>();
    todos.forEach(todo => {
      todo.meta.tags.forEach(tag => tags.add(tag));
    });
    return Array.from(tags).sort();
  }, [todos]);

  // Filter, search, and sort todos
  const filteredTodos = useMemo(() => {
    let filtered = todos;

    // Apply completion filter
    if (filter === 'active') {
      filtered = filtered.filter(todo => !todo.completed);
    } else if (filter === 'completed') {
      filtered = filtered.filter(todo => todo.completed);
    }

    // Apply priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(todo => todo.meta.priority === priorityFilter);
    }

    // Apply tag filter
    if (tagFilter) {
      filtered = filtered.filter(todo => todo.meta.tags.includes(tagFilter));
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(todo =>
        todo.text.toLowerCase().includes(query) ||
        todo.meta.tags.some(tag => tag.toLowerCase().includes(query)) ||
        todo.subtasks.some(subtask => subtask.text.toLowerCase().includes(query))
      );
    }

    // Sort todos
    return sortTodos(filtered, sortBy);
  }, [todos, filter, priorityFilter, tagFilter, searchQuery, sortBy]);

  // Calculate counts
  const activeCount = todos.filter(todo => !todo.completed).length;
  const completedCount = todos.filter(todo => todo.completed).length;

  // Keyboard navigation callbacks (defined after filteredTodos)
  const handleNewTask = useCallback(() => {
    const taskInput = document.querySelector('.todo-form input[type="text"]') as HTMLInputElement;
    if (taskInput) {
      taskInput.focus();
    }
  }, []);

  const handleToggleTask = useCallback(() => {
    if (selectedTodoIndex >= 0 && selectedTodoIndex < filteredTodos.length) {
      const selectedTodo = filteredTodos[selectedTodoIndex];
      toggleTodo(selectedTodo.id);
    }
  }, [selectedTodoIndex, filteredTodos]);

  const handleDeleteTask = useCallback(() => {
    if (selectedTodoIndex >= 0 && selectedTodoIndex < filteredTodos.length) {
      const selectedTodo = filteredTodos[selectedTodoIndex];
      deleteTodo(selectedTodo.id);
      setSelectedTodoIndex(Math.max(0, Math.min(selectedTodoIndex, filteredTodos.length - 2)));
    }
  }, [selectedTodoIndex, filteredTodos]);

  const handleNavigateUp = useCallback(() => {
    setSelectedTodoIndex(prev => Math.max(-1, prev - 1));
  }, []);

  const handleNavigateDown = useCallback(() => {
    setSelectedTodoIndex(prev => Math.min(filteredTodos.length - 1, prev + 1));
  }, [filteredTodos.length]);

  const handleSelectAll = useCallback(() => {
    const allCompleted = filteredTodos.every(todo => todo.completed);
    filteredTodos.forEach(todo => {
      if (todo.completed === allCompleted) {
        toggleTodo(todo.id);
      }
    });
  }, [filteredTodos]);

  const handleEscape = useCallback(() => {
    setSelectedTodoIndex(-1);
    setEditingTodo(null);
    setShowKeyboardHelp(false);
  }, []);

  // Set up keyboard shortcuts
  const { shortcuts } = useKeyboardShortcuts({
    onNewTask: handleNewTask,
    onToggleTask: handleToggleTask,
    onDeleteTask: handleDeleteTask,
    onNavigateUp: handleNavigateUp,
    onNavigateDown: handleNavigateDown,
    onSelectAll: handleSelectAll,
    onEscape: handleEscape,
  });

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">My Todo App</h1>
        <div className="app-controls">
          <ThemeToggle />
          <ImportExport todos={todos} onImport={handleImportTodos} />
          <SyncSettings 
            settings={syncSettings}
            onUpdateSettings={setSyncSettings}
            todos={todos}
            onSyncComplete={handleSyncComplete}
          />
          <button
            className="help-button"
            onClick={() => setShowKeyboardHelp(true)}
            title="Keyboard shortcuts help"
            aria-label="Show keyboard shortcuts help"
          >
            <span role="img" aria-hidden="true">⌨️</span>
          </button>
        </div>
      </header>

      <div className="view-controls">
        <div className="view-selector">
          <button
            className={`view-option ${currentView === 'list' ? 'active' : ''}`}
            onClick={() => setCurrentView('list')}
          >
            <span role="img" aria-hidden="true">📋</span>
            List
          </button>
          <button
            className={`view-option ${currentView === 'calendar' ? 'active' : ''}`}
            onClick={() => setCurrentView('calendar')}
          >
            <span role="img" aria-hidden="true">📅</span>
            Calendar
          </button>
        </div>
      </div>

      <main className="app-main">
        <TodoForm
          onSubmit={editingTodo ? editTodo : addTodo}
          editingTodo={editingTodo ? {
            id: editingTodo.id,
            text: editingTodo.text,
            dueDate: editingTodo.dueDate,
            priority: editingTodo.meta.priority,
            tags: editingTodo.meta.tags,
            subtasks: editingTodo.subtasks,
            recurrence: editingTodo.recurrence,
            isRecurring: editingTodo.isRecurring,
          } : null}
          onCancelEdit={cancelEdit}
        />

        <FilterBar
          currentFilter={filter}
          onFilterChange={setFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeCount={activeCount}
          completedCount={completedCount}
          onClearCompleted={clearCompleted}
          sortBy={sortBy}
          onSortChange={setSortBy}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          tagFilter={tagFilter}
          onTagFilterChange={setTagFilter}
          availableTags={availableTags}
          hasNotificationPermission={hasPermission}
          onRequestNotifications={requestPermission}
        />

        {currentView === 'list' ? (
          <TodoList
            todos={filteredTodos.map((todo, index) => ({
              ...todo,
              isSelected: index === selectedTodoIndex,
            }))}
            onToggle={toggleTodo}
            onEdit={startEdit}
            onDelete={deleteTodo}
            onUpdateSubtasks={updateSubtasks}
            onSelectForPomodoro={setSelectedTodoForPomodoro}
          />
        ) : (
          <CalendarView
            todos={filteredTodos}
            onSelectTodo={(todo) => {
              setSelectedTodoForPomodoro(todo);
              setCurrentView('list'); // Switch back to list view to show selected todo
            }}
            onDateSelect={(date) => {
              // You can add logic here to filter todos by selected date
              console.log('Selected date:', date);
            }}
          />
        )}

        {/* Pomodoro Timer - shown when a todo is selected */}
        {selectedTodoForPomodoro && (
          <PomodoroTimer
            todo={selectedTodoForPomodoro}
            onSessionComplete={handlePomodoroSessionComplete}
            onUpdateTodo={updateTodo}
          />
        )}
      </main>

      <KeyboardHelpModal
        isOpen={showKeyboardHelp}
        onClose={() => setShowKeyboardHelp(false)}
        shortcuts={shortcuts}
      />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
