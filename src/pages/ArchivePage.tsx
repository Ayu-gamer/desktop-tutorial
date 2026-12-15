import { useState } from 'react';
import type { FormEvent } from 'react';
import TodoList from '../components/TodoList';
import { addTodo, deleteTodo, getVisibleTodos, nextTodoId, toggleTodo } from '../todo';
import type { Filter, Todo } from '../todo';

const FILTERS: ReadonlyArray<{ readonly value: Filter; readonly label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '未完成' },
  { value: 'completed', label: '已完成' }
];

/**
 * 最小演示页：只有内存数据，不读写 localStorage、不走 API。
 * W15 起 TodoApp 的数据来自 /api/todos，这一页保持纯内存演示，两页互不影响。
 */
function ArchivePage() {
  const [todos, setTodos] = useState<readonly Todo[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [text, setText] = useState('');
  const visible = getVisibleTodos(todos, filter);

  function add(value: string): void {
    setTodos((current) => addTodo(current, value, nextTodoId(current)));
  }

  function toggle(id: number): void {
    setTodos((current) => toggleTodo(current, id));
  }

  function remove(id: number): void {
    setTodos((current) => deleteTodo(current, id));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const next = text.trim();
    if (!next) return;
    add(next);
    setText('');
  }

  return (
    <main className="page archive-page">
      <h1>归档（演示页）</h1>
      <p className="page-lead">这一页的数据只在内存里，刷新即清空；和待办页互不影响。</p>

      <form className="input-area" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="输入要归档的事项..."
          autoComplete="off"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit">添加</button>
      </form>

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
        <span>本页共 {todos.length} 项</span>
      </div>
    </main>
  );
}

export default ArchivePage;
