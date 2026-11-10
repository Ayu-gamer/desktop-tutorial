import type { JSX } from 'react';
import type { Todo } from '../todo';
import TodoItem from './TodoItem';

interface TodoListProps {
  readonly todos: readonly Todo[];
  readonly onToggle: (id: number) => void;
  readonly onDelete: (id: number) => void;
}

/** 列表容器：只负责把数据渲染成 TodoItem，不持有任何状态。 */
function TodoList({ todos, onToggle, onDelete }: TodoListProps): JSX.Element {
  if (todos.length === 0) {
    return <p className="empty-message">暂无待办事项 ✨</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} />
      ))}
    </ul>
  );
}

export default TodoList;
