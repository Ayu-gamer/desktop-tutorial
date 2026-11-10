import type { JSX } from 'react';
import type { Todo } from '../todo';

interface TodoItemProps {
  readonly todo: Todo;
  readonly onToggle: (id: number) => void;
  readonly onDelete: (id: number) => void;
}

/** 单条待办：纯展示组件，点击只把 id 往上抛，自己不改任何数据。 */
function TodoItem({ todo, onToggle, onDelete }: TodoItemProps): JSX.Element {
  const className = todo.completed ? 'todo-item completed' : 'todo-item';

  return (
    <li className={className}>
      <input
        type="checkbox"
        checked={todo.completed}
        aria-label={`切换 ${todo.text}`}
        onChange={() => onToggle(todo.id)}
      />
      <span className="todo-text">{todo.text}</span>
      <button type="button" className="remove-btn" aria-label={`删除 ${todo.text}`} onClick={() => onDelete(todo.id)}>
        ×
      </button>
    </li>
  );
}

export default TodoItem;
