import React, { useState, useEffect } from 'react';
import type { PriorityType, RecurrenceRule, Subtask } from '../types';
import { formatDateTimeLocal, parseTagsFromText, formatTagsForDisplay } from '../utils';
import SubtaskList from './SubtaskList';

interface TodoFormProps {
  onSubmit: (data: {
    text: string;
    dueDate?: number;
    priority: PriorityType;
    tags: string[];
    subtasks: Subtask[];
    recurrence?: RecurrenceRule;
    isRecurring: boolean;
  }) => void;
  editingTodo?: { 
    id: string; 
    text: string; 
    dueDate?: number;
    priority: PriorityType;
    tags: string[];
    subtasks: Subtask[];
    recurrence?: RecurrenceRule;
    isRecurring: boolean;
  } | null;
  onCancelEdit?: () => void;
}

const TodoForm: React.FC<TodoFormProps> = ({ onSubmit, editingTodo, onCancelEdit }) => {
  const [text, setText] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<PriorityType>('medium');
  const [tags, setTags] = useState('');
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceType, setRecurrenceType] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [recurrenceInterval, setRecurrenceInterval] = useState(1);
  const [recurrenceEndDate, setRecurrenceEndDate] = useState('');

  const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  useEffect(() => {
    if (editingTodo) {
      setText(editingTodo.text);
      setDueDate(editingTodo.dueDate ? formatDateTimeLocal(editingTodo.dueDate) : '');
      setPriority(editingTodo.priority);
      setTags(formatTagsForDisplay(editingTodo.tags));
      setSubtasks(editingTodo.subtasks || []);
      setIsRecurring(editingTodo.isRecurring || false);
      
      if (editingTodo.recurrence) {
        setRecurrenceType(editingTodo.recurrence.type);
        setRecurrenceInterval(editingTodo.recurrence.interval);
        setRecurrenceEndDate(editingTodo.recurrence.endDate ? formatDateTimeLocal(editingTodo.recurrence.endDate) : '');
      }
    } else {
      setText('');
      setDueDate('');
      setPriority('medium');
      setTags('');
      setSubtasks([]);
      setIsRecurring(false);
      setRecurrenceType('daily');
      setRecurrenceInterval(1);
      setRecurrenceEndDate('');
    }
  }, [editingTodo]);

  const handleAddSubtask = (subtaskText: string) => {
    const newSubtask: Subtask = {
      id: generateId(),
      text: subtaskText,
      completed: false,
      createdAt: Date.now(),
    };
    setSubtasks([...subtasks, newSubtask]);
  };

  const handleToggleSubtask = (subtaskId: string) => {
    setSubtasks(subtasks.map(subtask =>
      subtask.id === subtaskId
        ? { ...subtask, completed: !subtask.completed }
        : subtask
    ));
  };

  const handleEditSubtask = (subtaskId: string, newText: string) => {
    setSubtasks(subtasks.map(subtask =>
      subtask.id === subtaskId
        ? { ...subtask, text: newText }
        : subtask
    ));
  };

  const handleDeleteSubtask = (subtaskId: string) => {
    setSubtasks(subtasks.filter(subtask => subtask.id !== subtaskId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Parse text for hashtags and clean it
    const { cleanText, tags: extractedTags } = parseTagsFromText(text);
    
    // Parse manual tags input
    const manualTags = tags
      .split(/[,\s]+/)
      .map(tag => tag.replace(/^#/, '').toLowerCase())
      .filter(tag => tag.length > 0);
    
    // Combine and deduplicate tags
    const allTags = [...new Set([...extractedTags, ...manualTags])];
    
    const trimmedText = cleanText.trim();
    if (trimmedText) {
      const recurrence: RecurrenceRule | undefined = isRecurring && dueDate ? {
        type: recurrenceType,
        interval: recurrenceInterval,
        endDate: recurrenceEndDate ? new Date(recurrenceEndDate).getTime() : undefined,
      } : undefined;

      onSubmit({
        text: trimmedText,
        dueDate: dueDate ? new Date(dueDate).getTime() : undefined,
        priority,
        tags: allTags,
        subtasks,
        recurrence,
        isRecurring: isRecurring && !!dueDate,
      });
      
      if (!editingTodo) {
        setText('');
        setDueDate('');
        setPriority('medium');
        setTags('');
        setSubtasks([]);
        setIsRecurring(false);
        setRecurrenceType('daily');
        setRecurrenceInterval(1);
        setRecurrenceEndDate('');
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && editingTodo && onCancelEdit) {
      onCancelEdit();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="todo-form">
      <div className="form-row">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={editingTodo ? 'Edit todo...' : 'Add a new todo... (use #tags)'}
          className="todo-input"
          autoFocus={!!editingTodo}
        />
      </div>
      
      <div className="form-row form-meta">
        <div className="form-group">
          <label htmlFor="due-date">Due Date</label>
          <input
            id="due-date"
            type="datetime-local"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="date-input"
            min={new Date().toISOString().slice(0, 16)}
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="priority">Priority</label>
          <select
            id="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as PriorityType)}
            className="priority-select"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        
        <div className="form-group form-group-tags">
          <label htmlFor="tags">Tags</label>
          <input
            id="tags"
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="work, personal, #urgent"
            className="tags-input"
          />
        </div>
      </div>

      {/* Recurring Task Settings */}
      {dueDate && (
        <div className="form-row">
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="recurring-checkbox"
              />
              Make this a recurring task
            </label>
          </div>
        </div>
      )}

      {isRecurring && dueDate && (
        <div className="form-row form-meta">
          <div className="form-group">
            <label htmlFor="recurrence-type">Repeat</label>
            <select
              id="recurrence-type"
              value={recurrenceType}
              onChange={(e) => setRecurrenceType(e.target.value as 'daily' | 'weekly' | 'monthly')}
              className="recurrence-select"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="recurrence-interval">Every</label>
            <input
              id="recurrence-interval"
              type="number"
              min="1"
              max="365"
              value={recurrenceInterval}
              onChange={(e) => setRecurrenceInterval(parseInt(e.target.value) || 1)}
              className="recurrence-interval"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="recurrence-end">End Date (Optional)</label>
            <input
              id="recurrence-end"
              type="datetime-local"
              value={recurrenceEndDate}
              onChange={(e) => setRecurrenceEndDate(e.target.value)}
              className="date-input"
              min={dueDate}
            />
          </div>
        </div>
      )}

      {/* Subtasks Section */}
      <div className="form-section">
        <h3>Subtasks</h3>
        <SubtaskList
          subtasks={subtasks}
          onToggleSubtask={handleToggleSubtask}
          onAddSubtask={handleAddSubtask}
          onDeleteSubtask={handleDeleteSubtask}
          onEditSubtask={handleEditSubtask}
        />
      </div>

      <div className="form-buttons">
        <button type="submit" className="btn btn-primary">
          {editingTodo ? 'Save' : 'Add'}
        </button>
        {editingTodo && onCancelEdit && (
          <button type="button" onClick={onCancelEdit} className="btn btn-secondary">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default TodoForm;
