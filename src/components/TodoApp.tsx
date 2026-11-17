import { useEffect, useState } from 'react';
import {
  addTodo,
  clearCompleted,
  deleteTodo,
  getVisibleTodos,
  nextTodoId,
  toggleTodo
} from '../todo';
import type { JSX } from 'react';
import type { Filter, Todo } from '../todo';
import { loadTodos, saveTodos } from '../storage';
import { useTheme } from '../context/ThemeContext';
import TodoForm from './TodoForm';
import TodoList from './TodoList';

const FILTERS: ReadonlyArray<{ readonly value: Filter; readonly label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '未完成' },
  { value: 'completed', label: '已完成' }
];

/**
 * 状态都在这里：todos + filter。
 * 持久化只有两条路：进入时惰性读一次，todos 变化时写一次。
 */
function TodoApp(): JSX.Element {
  const [todos, setTodos] = useState<readonly Todo[]>(loadTodos);
  const [filter, setFilter] = useState<Filter>('all');
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  useEffect(() => {
    if (import.meta.env.DEV) {
      console.log('[todos]', todos);
    }
  }, [todos]);

  function handleAdd(text: string): void {
    setTodos((current) => addTodo(current, text, nextTodoId(current)));
  }

  function handleToggle(id: number): void {
    setTodos((current) => toggleTodo(current, id));
  }

  function handleDelete(id: number): void {
    setTodos((current) => deleteTodo(current, id));
  }

  const visible = getVisibleTodos(todos, filter);
  const remaining = todos.filter((todo) => !todo.completed).length;

  return (
    <div className="todo-container" data-theme={theme}>
      <div className="app-header">
        <h2>Todo 列表 V4.0 · React</h2>
        <button type="button" className="theme-toggle" onClick={toggleTheme}>
          {theme === 'dark' ? '☀️ 亮色' : '🌙 暗色'}
        </button>
      </div>

      <TodoForm onAdd={handleAdd} />

      <div className="filters">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            data-filter={item.value}
            className={filter === item.value ? 'active' : undefined}
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="list-wrapper">
        <TodoList todos={visible} onToggle={handleToggle} onDelete={handleDelete} />
      </div>

      <div className="footer">
        <span>
          {remaining} 项未完成 / 共 {todos.length} 项
        </span>
        <button type="button" onClick={() => setTodos((current) => clearCompleted(current))}>
          清除已完成
        </button>
      </div>
    </div>
  );
}

export default TodoApp;
