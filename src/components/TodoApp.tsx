import { useMemo, useState } from 'react';
import { getVisibleTodos } from '../todo';
import type { JSX } from 'react';
import type { Filter } from '../todo';
import { useTheme } from '../context/ThemeContext';
import { useTodos } from '../hooks/useTodos';
import { useStats } from '../hooks/useStats';
import TodoForm from './TodoForm';
import TodoList from './TodoList';

const FILTERS: ReadonlyArray<{ readonly value: Filter; readonly label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '未完成' },
  { value: 'completed', label: '已完成' }
];

/**
 * 待办页：todos 来自 /api/todos，stats 来自 /api/stats，两套请求状态互相独立。
 */
function TodoApp(): JSX.Element {
  const { todos, loading, error, submitting, reload, add, toggle, remove } = useTodos();
  const { stats, loading: statsLoading, error: statsError } = useStats();
  const [filter, setFilter] = useState<Filter>('all');
  const [draft, setDraft] = useState('');
  const { theme, toggleTheme } = useTheme();

  const visible = useMemo(() => getVisibleTodos(todos, filter), [todos, filter]);
  const remaining = todos.filter((todo) => !todo.completed).length;

  return (
    <div className="todo-container" data-theme={theme}>
      <div className="app-header">
        <h2>Todo 列表 V5.0 · API</h2>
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
        {loading ? (
          <p className="api-status" data-testid="todos-loading">
            正在加载待办…
          </p>
        ) : error ? (
          <div className="api-error" data-testid="todos-error" role="alert">
            <p>
              加载失败（{error.kind}）：{error.message}
            </p>
            <button type="button" onClick={reload}>
              重试
            </button>
          </div>
        ) : (
          <TodoList todos={visible} onToggle={toggle} onDelete={remove} />
        )}
      </div>

      <div className="stats-bar" data-testid="stats">
        {statsLoading ? (
          <span>统计加载中…</span>
        ) : statsError ? (
          <span>统计加载失败（{statsError.kind}）：{statsError.message}</span>
        ) : stats ? (
          <span>
            共 {stats.total} 项 · 进行中 {stats.active} 项 · 已完成 {stats.completed} 项
          </span>
        ) : null}
      </div>

      <div className="footer">
        <span>
          {remaining} 项未完成 / 共 {todos.length} 项{submitting ? ' · 提交中…' : ''}
        </span>
      </div>
    </div>
  );
}

export default TodoApp;
