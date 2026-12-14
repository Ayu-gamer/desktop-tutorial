import { useEffect, useMemo, useState } from 'react';
import { getVisibleTodos } from '../todo';
import type { JSX } from 'react';
import type { Filter } from '../todo';
import { loadTodos, saveTodos } from '../storage';
import { useTheme } from '../context/ThemeContext';
import { useTodos } from '../hooks/useTodos';
import TodoForm from './TodoForm';
import TodoList from './TodoList';

const FILTERS: ReadonlyArray<{ readonly value: Filter; readonly label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '未完成' },
  { value: 'completed', label: '已完成' }
];

/**
 * 待办页的业务壳：todos 的增删改交给 useTodos，这里只保留过滤和持久化。
 */
function TodoApp(): JSX.Element {
  const { todos, add, toggle, remove, clearDone } = useTodos(loadTodos);
  const [filter, setFilter] = useState<Filter>('all');
  const [draft, setDraft] = useState('');
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  useEffect(() => {
    if (import.meta.env.DEV) {
      console.log('[todos]', todos);
    }
  }, [todos]);

  const visible = useMemo(() => getVisibleTodos(todos, filter), [todos, filter]);
  const remaining = todos.filter((todo) => !todo.completed).length;

  return (
    <div className="todo-container" data-theme={theme}>
      <div className="app-header">
        <h2>Todo 列表 V4.0 · React</h2>
        <button type="button" className="theme-toggle" onClick={toggleTheme}>
          {theme === 'dark' ? '☀️ 亮色' : '🌙 暗色'}
        </button>
      </div>

      <TodoForm value={draft} onChange={setDraft} onAdd={add} />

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
        <TodoList todos={visible} onToggle={toggle} onDelete={remove} />
      </div>

      <div className="footer">
        <span>
          {remaining} 项未完成 / 共 {todos.length} 项
        </span>
        <button type="button" onClick={clearDone}>
          清除已完成
        </button>
      </div>
    </div>
  );
}

export default TodoApp;
