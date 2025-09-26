import { useEffect } from 'react';
import type { Todo } from '../types';
import { createNextRecurringTodo } from '../utils';

export default function useRecurringScheduler(
  todos: Todo[],
  onAddTodo: (todo: Todo) => void
) {
  useEffect(() => {
    // Process completed recurring tasks and create next instances
    const processRecurringTasks = () => {
      todos.forEach(todo => {
        if (todo.completed && todo.isRecurring && todo.recurrence && todo.dueDate) {
          // Check if we already have a next instance of this recurring task
          const hasNextInstance = todos.some(t => 
            t.isRecurring && 
            t.text === todo.text && 
            !t.completed && 
            t.dueDate && 
            todo.dueDate &&
            t.dueDate > todo.dueDate
          );
          
          if (!hasNextInstance) {
            const nextTodo = createNextRecurringTodo(todo);
            if (nextTodo) {
              // Add a small delay to avoid duplicate creation
              setTimeout(() => {
                onAddTodo(nextTodo);
              }, 100);
            }
          }
        }
      });
    };

    // Run scheduler when component mounts and when todos change
    processRecurringTasks();
  }, [todos, onAddTodo]);
}
