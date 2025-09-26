import React, { useState } from 'react';
import type { Subtask } from '../types';

interface SubtaskListProps {
  subtasks: Subtask[];
  onToggleSubtask: (subtaskId: string) => void;
  onAddSubtask: (text: string) => void;
  onDeleteSubtask: (subtaskId: string) => void;
  onEditSubtask: (subtaskId: string, text: string) => void;
  disabled?: boolean;
}

const SubtaskList: React.FC<SubtaskListProps> = ({
  subtasks,
  onToggleSubtask,
  onAddSubtask,
  onDeleteSubtask,
  onEditSubtask,
  disabled = false,
}) => {
  const [newSubtaskText, setNewSubtaskText] = useState('');
  const [editingSubtask, setEditingSubtask] = useState<{ id: string; text: string } | null>(null);

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedText = newSubtaskText.trim();
    if (trimmedText && !disabled) {
      onAddSubtask(trimmedText);
      setNewSubtaskText('');
    }
  };

  const handleEditSubtask = (subtask: Subtask) => {
    if (disabled) return;
    setEditingSubtask({ id: subtask.id, text: subtask.text });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSubtask && editingSubtask.text.trim()) {
      onEditSubtask(editingSubtask.id, editingSubtask.text.trim());
      setEditingSubtask(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingSubtask(null);
  };

  return (
    <div className="subtask-list">
      {subtasks.map((subtask) => (
        <div key={subtask.id} className="subtask-item">          {editingSubtask && editingSubtask.id === subtask.id ? (
            <div className="subtask-edit-form">
              <input
                type="text"
                value={editingSubtask.text}
                onChange={(e) => setEditingSubtask({ ...editingSubtask, text: e.target.value })}
                className="subtask-edit-input"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Escape') handleCancelEdit();
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSaveEdit(e as any);
                  }
                }}
              />
              <div className="subtask-edit-actions">
                <button 
                  type="button" 
                  onClick={(e) => handleSaveEdit(e as any)} 
                  className="btn btn-save" 
                  disabled={!editingSubtask.text.trim()}
                >
                  ✓
                </button>
                <button type="button" onClick={handleCancelEdit} className="btn btn-cancel">
                  ✕
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="subtask-content">
                <input
                  type="checkbox"
                  checked={subtask.completed}
                  onChange={() => onToggleSubtask(subtask.id)}
                  className="subtask-checkbox"
                  disabled={disabled}
                  aria-label={`Mark subtask "${subtask.text}" as ${subtask.completed ? 'incomplete' : 'complete'}`}
                />
                <span
                  className={`subtask-text ${subtask.completed ? 'completed' : ''}`}
                  onDoubleClick={() => handleEditSubtask(subtask)}
                  title="Double-click to edit"
                >
                  {subtask.text}
                </span>
              </div>
              {!disabled && (
                <div className="subtask-actions">
                  <button
                    onClick={() => handleEditSubtask(subtask)}
                    className="btn btn-edit-subtask"
                    aria-label={`Edit subtask "${subtask.text}"`}
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => onDeleteSubtask(subtask.id)}
                    className="btn btn-delete-subtask"
                    aria-label={`Delete subtask "${subtask.text}"`}
                  >
                    🗑️
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      ))}      {!disabled && (
        <div className="subtask-add-form">
          <input
            type="text"
            value={newSubtaskText}
            onChange={(e) => setNewSubtaskText(e.target.value)}
            placeholder="Add a subtask..."
            className="subtask-add-input"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddSubtask(e as any);
              }
            }}
          />
          <button
            type="button"
            onClick={(e) => handleAddSubtask(e as any)}
            className="btn btn-add-subtask"
            disabled={!newSubtaskText.trim()}
          >
            +
          </button>
        </div>
      )}
    </div>
  );
};

export default SubtaskList;
