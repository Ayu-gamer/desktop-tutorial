import { useEffect, useState } from 'react';
import {
  addTodo,
  clearCompleted,
  deleteTodo,
  getVisibleTodos,
  nextTodoId,
  parseTodos,
  STORAGE_KEY,
  toggleTodo
} from '../todo';
import type { JSX } from 'react';
import type { Filter, Todo } from '../todo';
import TodoForm from './TodoForm';
import TodoList from './TodoList';

const FILTERS: ReadonlyArray<{ readonly value: Filter; readonly label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '未完成' },
  { value: 'completed', label: '已完成' }
];

function loadTodos(): readonly Todo[] {
  try {
    return parseTodos(localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
}

/**
 * 状态都在这里：todos + filter。
 * 所有更新都走 todo.ts 的纯函数，再用 setTodos(下一个数组) 交给 React。
 */
function TodoApp(): JSX.Element {
  const [todos, setTodos] = useState<readonly Todo[]>(loadTodos);
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // 隐私模式或配额不足时页面仍可用，只是不持久化
    }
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
    <div className="todo-container">
      <h2>Todo 列表 V4.0 · React</h2>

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
