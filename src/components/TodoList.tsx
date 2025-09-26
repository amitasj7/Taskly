import React from 'react';
import type { Todo, Subtask } from '../types';
import TodoItem from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  onUpdateSubtasks: (todoId: string, subtasks: Subtask[]) => void;
  onSelectForPomodoro?: (todo: Todo) => void;
}

const TodoList: React.FC<TodoListProps> = ({ todos, onToggle, onEdit, onDelete, onUpdateSubtasks, onSelectForPomodoro }) => {
  if (todos.length === 0) {
    return (
      <div className="empty-state">
        <p>No todos found. Add one above to get started!</p>
      </div>
    );
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
          onUpdateSubtasks={onUpdateSubtasks}
          onSelectForPomodoro={onSelectForPomodoro}
        />
      ))}
    </ul>
  );
};

export default TodoList;
