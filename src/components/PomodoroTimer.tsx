import React, { useState, useEffect, useCallback } from 'react';
import type { Todo, PomodoroSession } from '../types';

interface PomodoroTimerProps {
  todo: Todo | null;
  onSessionComplete: (session: PomodoroSession) => void;
  onUpdateTodo: (todoId: string, updates: Partial<Todo>) => void;
}

const PomodoroTimer: React.FC<PomodoroTimerProps> = ({ 
  todo, 
  onSessionComplete, 
  onUpdateTodo 
}) => {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [isRunning, setIsRunning] = useState(false);
  const [sessionType, setSessionType] = useState<'work' | 'break'>('work');
  const [currentSession, setCurrentSession] = useState<PomodoroSession | null>(null);
  const [completedSessions, setCompletedSessions] = useState(0);

  const WORK_DURATION = 25 * 60; // 25 minutes
  const SHORT_BREAK_DURATION = 5 * 60; // 5 minutes
  const LONG_BREAK_DURATION = 15 * 60; // 15 minutes

  // Generate session ID
  const generateSessionId = () => `pomodoro-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // Reset timer to appropriate duration
  const resetTimer = useCallback((type: 'work' | 'break' = sessionType) => {
    if (type === 'work') {
      setTimeLeft(WORK_DURATION);
    } else {
      // Long break every 4 sessions, otherwise short break
      const isLongBreak = completedSessions > 0 && completedSessions % 4 === 0;
      setTimeLeft(isLongBreak ? LONG_BREAK_DURATION : SHORT_BREAK_DURATION);
    }
    setSessionType(type);
  }, [sessionType, completedSessions]);

  // Start timer
  const startTimer = () => {
    if (!todo) return;

    setIsRunning(true);
    const session: PomodoroSession = {
      id: generateSessionId(),
      todoId: todo.id,
      startTime: Date.now(),
      type: sessionType,
      completed: false,
      duration: sessionType === 'work' ? 25 : (completedSessions % 4 === 0 ? 15 : 5),
    };
    setCurrentSession(session);
  };

  // Pause timer
  const pauseTimer = () => {
    setIsRunning(false);
    if (currentSession) {
      // Calculate time spent so far
      const timeSpent = Math.floor((Date.now() - currentSession.startTime) / 1000 / 60);
      const updatedSession = {
        ...currentSession,
        endTime: Date.now(),
      };
      setCurrentSession(updatedSession);
    }
  };

  // Complete session
  const completeSession = useCallback(() => {
    if (!currentSession || !todo) return;

    const completedSession: PomodoroSession = {
      ...currentSession,
      endTime: Date.now(),
      completed: true,
    };

    // Update todo with new session and time spent
    const newSessions = [...(todo.pomodoroSessions || []), completedSession];
    const timeSpentThisSession = completedSession.duration;
    const newTimeSpent = (todo.timeSpent || 0) + timeSpentThisSession;

    onUpdateTodo(todo.id, {
      pomodoroSessions: newSessions,
      timeSpent: newTimeSpent,
    });

    onSessionComplete(completedSession);

    // Update state
    if (sessionType === 'work') {
      setCompletedSessions(prev => prev + 1);
    }

    setCurrentSession(null);
    setIsRunning(false);

    // Auto-switch to break or work
    const nextType = sessionType === 'work' ? 'break' : 'work';
    resetTimer(nextType);

    // Show notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(
        sessionType === 'work' ? 'Work session completed!' : 'Break time over!',
        {
          body: sessionType === 'work' 
            ? 'Time for a break! Take 5-15 minutes to rest.'
            : 'Break time is over. Ready for another work session?',
          icon: '/favicon.ico',
        }
      );
    }
  }, [currentSession, todo, sessionType, onSessionComplete, onUpdateTodo, resetTimer]);

  // Timer countdown effect
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            completeSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, completeSession]);

  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Get progress percentage
  const getProgress = () => {
    const totalDuration = sessionType === 'work' ? WORK_DURATION : 
      (completedSessions % 4 === 0 ? LONG_BREAK_DURATION : SHORT_BREAK_DURATION);
    return ((totalDuration - timeLeft) / totalDuration) * 100;
  };

  // Reset everything
  const resetAll = () => {
    setIsRunning(false);
    setCurrentSession(null);
    setCompletedSessions(0);
    resetTimer('work');
  };

  if (!todo) {
    return (
      <div className="pomodoro-timer disabled">
        <div className="timer-content">
          <h3>Pomodoro Timer</h3>
          <p>Select a task to start a Pomodoro session</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`pomodoro-timer ${sessionType} ${isRunning ? 'running' : 'paused'}`}>
      <div className="timer-header">
        <h3>
          <span className="timer-icon">{sessionType === 'work' ? '🍅' : '☕'}</span>
          {sessionType === 'work' ? 'Focus Time' : 'Break Time'}
        </h3>
        <div className="session-counter">
          Session {completedSessions + 1} • {completedSessions} completed
        </div>
      </div>

      <div className="timer-task">
        <span className="task-name">{todo.text}</span>
        {todo.timeSpent > 0 && (
          <span className="time-spent">
            Total: {Math.floor(todo.timeSpent / 60)}h {todo.timeSpent % 60}m
          </span>
        )}
      </div>

      <div className="timer-display">
        <div className="time-circle">
          <svg className="progress-ring" width="200" height="200">
            <circle
              className="progress-ring-background"
              cx="100"
              cy="100"
              r="90"
              strokeWidth="8"
              fill="transparent"
            />
            <circle
              className="progress-ring-progress"
              cx="100"
              cy="100"
              r="90"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={`${2 * Math.PI * 90}`}
              strokeDashoffset={`${2 * Math.PI * 90 * (1 - getProgress() / 100)}`}
            />
          </svg>
          <div className="time-text">
            <span className="time-minutes">{formatTime(timeLeft)}</span>
            <span className="time-label">
              {sessionType === 'work' ? 'Focus' : 'Break'}
            </span>
          </div>
        </div>
      </div>

      <div className="timer-controls">
        {!isRunning ? (
          <button
            className="btn btn-primary timer-btn"
            onClick={startTimer}
            disabled={timeLeft === 0}
          >
            {currentSession ? 'Resume' : 'Start'}
          </button>
        ) : (
          <button
            className="btn btn-secondary timer-btn"
            onClick={pauseTimer}
          >
            Pause
          </button>
        )}
        
        <button
          className="btn btn-outline timer-btn"
          onClick={() => resetTimer()}
          disabled={isRunning}
        >
          Reset
        </button>

        <button
          className="btn btn-outline timer-btn"
          onClick={resetAll}
          disabled={isRunning}
        >
          Reset All
        </button>
      </div>

      <div className="timer-switch">
        <button
          className={`switch-btn ${sessionType === 'work' ? 'active' : ''}`}
          onClick={() => !isRunning && resetTimer('work')}
          disabled={isRunning}
        >
          Work (25m)
        </button>
        <button
          className={`switch-btn ${sessionType === 'break' ? 'active' : ''}`}
          onClick={() => !isRunning && resetTimer('break')}
          disabled={isRunning}
        >
          Break ({completedSessions % 4 === 0 ? '15m' : '5m'})
        </button>
      </div>

      {todo.pomodoroSessions && todo.pomodoroSessions.length > 0 && (
        <div className="session-history">
          <h4>Recent Sessions</h4>
          <div className="session-list">
            {todo.pomodoroSessions.slice(-5).map(session => (
              <div key={session.id} className="session-item">
                <span className={`session-type ${session.type}`}>
                  {session.type === 'work' ? '🍅' : '☕'}
                </span>
                <span className="session-duration">{session.duration}m</span>
                <span className="session-date">
                  {new Date(session.startTime).toLocaleDateString()}
                </span>
                {session.completed && <span className="session-completed">✓</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PomodoroTimer;
