import React, { useRef } from 'react';
import type { Todo } from '../types';

interface ImportExportProps {
  todos: Todo[];
  onImport: (todos: Todo[]) => void;
}

const ImportExport: React.FC<ImportExportProps> = ({ todos, onImport }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportTodos = () => {
    const dataStr = JSON.stringify(todos, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `todos-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };
  const handleFileRead = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const importedTodos = JSON.parse(content) as Todo[];
        
        // Validate the imported data
        if (!Array.isArray(importedTodos)) {
          throw new Error('Invalid file format: expected an array of todos');
        }

        // Validate each todo has required fields
        const validTodos = importedTodos.filter(todo => 
          todo && 
          typeof todo.id === 'string' && 
          typeof todo.text === 'string' && 
          typeof todo.completed === 'boolean'
        );

        if (validTodos.length === 0) {
          throw new Error('No valid todos found in the file');
        }

        // Generate new IDs to avoid conflicts
        const todosWithNewIds = validTodos.map(todo => ({
          ...todo,
          id: `imported-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          subtasks: (todo.subtasks || []).map(subtask => ({
            ...subtask,
            id: `imported-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          })),
          importedAt: Date.now(),
        }));

        onImport(todosWithNewIds);
        
        // Show success message
        alert(`Successfully imported ${todosWithNewIds.length} todos!`);
        
      } catch (error) {
        console.error('Error importing todos:', error);
        alert(`Error importing todos: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    };
    
    reader.readAsText(file);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerImport = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="import-export">
      <button
        className="btn btn-secondary"
        onClick={exportTodos}
        title="Export all todos as JSON file"
        aria-label="Export todos"
      >
        <span role="img" aria-hidden="true">💾</span>
        Export ({todos.length})
      </button>
      
      <button
        className="btn btn-secondary"
        onClick={triggerImport}
        title="Import todos from JSON file"
        aria-label="Import todos"
      >
        <span role="img" aria-hidden="true">📁</span>
        Import
      </button>
      
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileRead}
        style={{ display: 'none' }}
        aria-hidden="true"
      />
    </div>
  );
};

export default ImportExport;
