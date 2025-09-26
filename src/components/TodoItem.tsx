import React, { useState } from 'react';
import type { Todo, Subtask } from '../types';
import { formatDateTime, isOverdue, isDueSoon, getPriorityColor, getOverallProgress, formatRecurrenceRule } from '../utils';
import ProgressBar from './ProgressBar';
import SubtaskList from './SubtaskList';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  onUpdateSubtasks: (todoId: string, subtasks: Subtask[]) => void;
  onSelectForPomodoro?: (todo: Todo) => void;
}

const TodoItem: React.FC<TodoItemProps> = ({ todo, onToggle, onEdit, onDelete, onUpdateSubtasks, onSelectForPomodoro }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleDoubleClick = () => {
    if (!todo.completed) {
      onEdit(todo);
    }
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this todo?')) {
      onDelete(todo.id);
    }
  };
  const handleToggleSubtask = (subtaskId: string) => {
    const subtasks = todo.subtasks || [];
    const updatedSubtasks = subtasks.map(subtask =>
      subtask.id === subtaskId
        ? { ...subtask, completed: !subtask.completed }
        : subtask
    );
    onUpdateSubtasks(todo.id, updatedSubtasks);
  };

  const handleAddSubtask = (text: string) => {
    const subtasks = todo.subtasks || [];
    const newSubtask: Subtask = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      text,
      completed: false,
      createdAt: Date.now(),
    };
    onUpdateSubtasks(todo.id, [...subtasks, newSubtask]);
  };

  const handleEditSubtask = (subtaskId: string, text: string) => {
    const subtasks = todo.subtasks || [];
    const updatedSubtasks = subtasks.map(subtask =>
      subtask.id === subtaskId
        ? { ...subtask, text }
        : subtask
    );
    onUpdateSubtasks(todo.id, updatedSubtasks);
  };

  const handleDeleteSubtask = (subtaskId: string) => {
    const subtasks = todo.subtasks || [];
    const updatedSubtasks = subtasks.filter(subtask => subtask.id !== subtaskId);
    onUpdateSubtasks(todo.id, updatedSubtasks);
  };

  const getDueDateStatus = () => {
    if (!todo.dueDate) return '';
    if (isOverdue(todo.dueDate)) return 'overdue';
    if (isDueSoon(todo.dueDate)) return 'due-soon';
    return 'due-later';
  };
  const priorityColor = getPriorityColor(todo.meta.priority);
  const progress = getOverallProgress(todo);
  const hasSubtasks = (todo.subtasks || []).length > 0;
  return (
    <li className={`todo-item ${todo.completed ? 'completed' : ''} ${getDueDateStatus()} ${todo.isSelected ? 'selected' : ''}`}>
      <div className="todo-content">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
          className="todo-checkbox"
          aria-label={`Mark "${todo.text}" as ${todo.completed ? 'incomplete' : 'complete'}`}
        />
        
        <div className="todo-info">
          <div className="todo-main">
            <span
              className="todo-text"
              onDoubleClick={handleDoubleClick}
              title="Double-click to edit"
            >
              {todo.text}
              {todo.isRecurring && (
                <span className="recurring-indicator" title={`Recurring: ${formatRecurrenceRule(todo.recurrence!)}`}>
                  🔄
                </span>
              )}
            </span>
            
            <div className="todo-priority" 
                 style={{ backgroundColor: priorityColor }}
                 title={`Priority: ${todo.meta.priority}`}>
              {todo.meta.priority.charAt(0).toUpperCase()}
            </div>

            {hasSubtasks && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="btn btn-expand"
                aria-label={`${isExpanded ? 'Collapse' : 'Expand'} subtasks`}
                title={`${isExpanded ? 'Collapse' : 'Expand'} subtasks`}
              >
                {isExpanded ? '▼' : '▶'}
              </button>
            )}
          </div>
          
          {/* Progress Bar */}
          {(hasSubtasks || progress > 0) && (
            <div className="todo-progress">
              <ProgressBar progress={progress} showPercentage={true} />
            </div>
          )}
          
          <div className="todo-meta">
            {todo.dueDate && (
              <span className={`due-date ${getDueDateStatus()}`}>
                📅 {formatDateTime(todo.dueDate)}
                {isOverdue(todo.dueDate) && !todo.completed && ' (Overdue)'}
                {isDueSoon(todo.dueDate) && !todo.completed && ' (Due Soon)'}
              </span>
            )}
            
            {todo.meta.tags.length > 0 && (
              <div className="todo-tags">
                {todo.meta.tags.map((tag) => (
                  <span key={tag} className="tag">
                    #{tag}
                  </span>
                ))}
              </div>
            )}            {hasSubtasks && (
              <span className="subtasks-summary">
                {(todo.subtasks || []).filter(s => s.completed).length} of {(todo.subtasks || []).length} subtasks completed
              </span>
            )}
          </div>          {/* Expanded Subtasks */}
          {isExpanded && hasSubtasks && (
            <div className="todo-subtasks-expanded">
              <SubtaskList
                subtasks={todo.subtasks || []}
                onToggleSubtask={handleToggleSubtask}
                onAddSubtask={handleAddSubtask}
                onDeleteSubtask={handleDeleteSubtask}
                onEditSubtask={handleEditSubtask}
                disabled={todo.completed}
              />
            </div>
          )}
        </div>
      </div>
        <div className="todo-actions">
        {onSelectForPomodoro && !todo.completed && (
          <button
            onClick={() => onSelectForPomodoro(todo)}
            className="btn btn-pomodoro"
            aria-label={`Start Pomodoro for "${todo.text}"`}
            title="Start Pomodoro timer"
          >
            🍅
          </button>
        )}
        <button
          onClick={() => onEdit(todo)}
          className="btn btn-edit"
          aria-label={`Edit "${todo.text}"`}
          disabled={todo.completed}
        >
          ✏️
        </button>
        <button
          onClick={handleDelete}
          className="btn btn-delete"
          aria-label={`Delete "${todo.text}"`}
        >
          🗑️
        </button>
      </div>
    </li>
  );
};

export default TodoItem;
