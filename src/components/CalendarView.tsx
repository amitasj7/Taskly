import React, { useState, useMemo } from 'react';
import Calendar from 'react-calendar';
import type { Todo } from '../types';
import { format, isSameDay } from 'date-fns';
import 'react-calendar/dist/Calendar.css';

interface CalendarViewProps {
  todos: Todo[];
  onSelectTodo: (todo: Todo) => void;
  onDateSelect?: (date: Date) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ todos, onSelectTodo, onDateSelect }) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [view, setView] = useState<'month' | 'week'>('month');

  // Get todos for a specific date
  const getTodosForDate = (date: Date) => {
    return todos.filter(todo => {
      if (!todo.dueDate) return false;
      return isSameDay(new Date(todo.dueDate), date);
    });
  };

  // Get todos for the selected date
  const selectedDateTodos = useMemo(() => {
    return getTodosForDate(selectedDate);
  }, [todos, selectedDate]);

  // Create tile content for calendar dates
  const tileContent = ({ date, view }: { date: Date; view: string }) => {
    if (view === 'month') {
      const dayTodos = getTodosForDate(date);
      if (dayTodos.length === 0) return null;

      const completed = dayTodos.filter(t => t.completed).length;
      const total = dayTodos.length;

      return (
        <div className="calendar-tile-content">
          <div className="todo-count">
            <span className="count-badge">{total}</span>
            {completed > 0 && (
              <span className="completed-badge">{completed}</span>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  // Add class names to calendar tiles
  const tileClassName = ({ date, view }: { date: Date; view: string }) => {
    if (view === 'month') {
      const dayTodos = getTodosForDate(date);
      if (dayTodos.length === 0) return '';

      const hasOverdue = dayTodos.some(todo => 
        !todo.completed && todo.dueDate && new Date(todo.dueDate) < new Date()
      );
      const hasCompleted = dayTodos.some(todo => todo.completed);
      const allCompleted = dayTodos.every(todo => todo.completed);

      let className = 'has-todos';
      if (hasOverdue) className += ' has-overdue';
      if (allCompleted) className += ' all-completed';
      else if (hasCompleted) className += ' has-completed';

      return className;
    }
    return '';
  };
  const handleDateChange = (value: any) => {
    if (value && !Array.isArray(value)) {
      setSelectedDate(value);
      onDateSelect?.(value);
    }
  };

  const handleDateClick = (value: Date) => {
    setSelectedDate(value);
    onDateSelect?.(value);
  };

  // Week view logic
  const getWeekDays = () => {
    const startOfWeek = new Date(selectedDate);
    startOfWeek.setDate(selectedDate.getDate() - selectedDate.getDay());
    
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const weekDays = getWeekDays();

  return (
    <div className="calendar-view">
      <div className="calendar-header">
        <div className="view-toggle">
          <button
            className={`view-btn ${view === 'month' ? 'active' : ''}`}
            onClick={() => setView('month')}
          >
            Month
          </button>
          <button
            className={`view-btn ${view === 'week' ? 'active' : ''}`}
            onClick={() => setView('week')}
          >
            Week
          </button>
        </div>
      </div>

      {view === 'month' ? (
        <div className="month-view">
          <Calendar
            onChange={handleDateChange}
            onClickDay={handleDateClick}
            value={selectedDate}
            tileContent={tileContent}
            tileClassName={tileClassName}
            className="todo-calendar"
          />
        </div>
      ) : (
        <div className="week-view">
          <div className="week-header">
            <button
              className="nav-btn"
              onClick={() => {
                const newDate = new Date(selectedDate);
                newDate.setDate(selectedDate.getDate() - 7);
                setSelectedDate(newDate);
              }}
            >
              ← Previous Week
            </button>
            <h3>{format(weekDays[0], 'MMM d')} - {format(weekDays[6], 'MMM d, yyyy')}</h3>
            <button
              className="nav-btn"
              onClick={() => {
                const newDate = new Date(selectedDate);
                newDate.setDate(selectedDate.getDate() + 7);
                setSelectedDate(newDate);
              }}
            >
              Next Week →
            </button>
          </div>
          
          <div className="week-grid">
            {weekDays.map((day, index) => {
              const dayTodos = getTodosForDate(day);
              const isSelected = isSameDay(day, selectedDate);
              
              return (
                <div
                  key={index}
                  className={`week-day ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedDate(day)}
                >
                  <div className="day-header">
                    <span className="day-name">{format(day, 'EEE')}</span>
                    <span className="day-number">{format(day, 'd')}</span>
                  </div>
                  
                  <div className="day-todos">
                    {dayTodos.slice(0, 3).map(todo => (
                      <div
                        key={todo.id}
                        className={`week-todo ${todo.completed ? 'completed' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectTodo(todo);
                        }}
                        title={todo.text}
                      >
                        <span className="todo-text">{todo.text}</span>
                        <span className={`priority-indicator priority-${todo.meta.priority}`}></span>
                      </div>
                    ))}
                    {dayTodos.length > 3 && (
                      <div className="more-todos">+{dayTodos.length - 3} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Selected Date Details */}
      <div className="selected-date-details">
        <h3>
          {format(selectedDate, 'EEEE, MMMM d, yyyy')}
          {selectedDateTodos.length > 0 && (
            <span className="todo-count-header">({selectedDateTodos.length} task{selectedDateTodos.length !== 1 ? 's' : ''})</span>
          )}
        </h3>
        
        {selectedDateTodos.length === 0 ? (
          <p className="no-todos">No tasks scheduled for this date.</p>
        ) : (
          <div className="date-todos-list">
            {selectedDateTodos.map(todo => (
              <div
                key={todo.id}
                className={`date-todo-item ${todo.completed ? 'completed' : ''}`}
                onClick={() => onSelectTodo(todo)}
              >
                <div className="todo-info">
                  <span className="todo-text">{todo.text}</span>
                  <div className="todo-badges">
                    <span className={`priority-badge priority-${todo.meta.priority}`}>
                      {todo.meta.priority}
                    </span>
                    {todo.meta.tags.map(tag => (
                      <span key={tag} className="tag-badge">#{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="todo-status">
                  {todo.completed ? '✅' : '⏳'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarView;
