/**
 * 第 11 周 · 任务 3 —— 「假 React」代码的规范修复版
 *
 * 修复要点（对应报告里的每一条）：
 *  - 全部不可变更新：不再出现 listRef.push / t.completed = ... / setTodos(同一个引用)
 *  - 彻底删除 document.getElementById + innerHTML，页面只由 state 驱动
 *  - 补齐「删除」能力
 *  - id 用 randomUUID + 模块级自增兜底，保证唯一（不再用 Date.now）
 *  - 空文本（含纯空格）不能添加，落库前 trim
 *  - 全部 props / state 显式类型；额外拆出 TodoForm / TodoList / TodoItem
 *  - 业务逻辑抽成纯函数 addTodo / toggleTodo / removeTodo，便于单测
 *
 * 依赖：仅 react（无第三方 UI 库、无 class 组件、不用 useRef 存列表）
 */

import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

/* ------------------------------------------------------------------ */
/* 类型                                                                */
/* ------------------------------------------------------------------ */

export interface Todo {
  readonly id: string;
  readonly text: string;
  readonly completed: boolean;
}

export interface TodoAppProps {
  /** 可选的初始待办，便于测试/演示；默认空列表 */
  readonly initialTodos?: Todo[];
}

export interface TodoFormProps {
  /** 向上传递：新增一条待办（文本已由 onSubmit 校验非空，但父级仍会再 trim） */
  readonly onAdd: (text: string) => void;
}

export interface TodoListProps {
  readonly todos: Todo[];
  readonly onToggle: (id: string) => void;
  readonly onRemove: (id: string) => void;
}

export interface TodoItemProps {
  readonly todo: Todo;
  readonly onToggle: (id: string) => void;
  readonly onRemove: (id: string) => void;
}

/* ------------------------------------------------------------------ */
/* id 生成：同一毫秒内多次添加也不会撞                                          */
/* ------------------------------------------------------------------ */

let idSeed = 0;

export function createTodoId(): string {
  idSeed += 1;
  const hasRandomUUID =
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.randomUUID === 'function';

  const unique = hasRandomUUID
    ? globalThis.crypto.randomUUID()
    : `${Date.now().toString(36)}-${idSeed}-${Math.random().toString(36).slice(2, 8)}`;

  return `todo-${unique}`;
}

/* ------------------------------------------------------------------ */
/* 纯函数业务逻辑（可单测，不碰 React）                                       */
/* ------------------------------------------------------------------ */

/** 新增：返回新数组；空文本/纯空格原样返回（不产生变更，引用不变） */
export function addTodo(todos: Todo[], rawText: string, makeId: () => string = createTodoId): Todo[] {
  const text = rawText.trim();
  if (text === '') return todos;
  return [...todos, { id: makeId(), text, completed: false }];
}

/** 切换完成状态：map + 对象展开，绝不影响原对象 */
export function toggleTodo(todos: Todo[], id: string): Todo[] {
  return todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo,
  );
}

/** 删除：filter 生成新数组 */
export function removeTodo(todos: Todo[], id: string): Todo[] {
  return todos.filter((todo) => todo.id !== id);
}

/* ------------------------------------------------------------------ */
/* 子组件                                                              */
/* ------------------------------------------------------------------ */

function TodoForm({ onAdd }: TodoFormProps) {
  const [text, setText] = useState<string>('');
  const isEmpty = text.trim() === '';

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (text.trim() === '') return;
    onAdd(text.trim());
    setText('');
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    setText(event.target.value);
  }

  return (
    <form onSubmit={handleSubmit} className="todo-form">
      <input
        type="text"
        value={text}
        onChange={handleChange}
        placeholder="输入待办事项，回车或点“添加”"
        aria-label="待办内容"
      />
      <button type="submit" disabled={isEmpty}>
        添加
      </button>
    </form>
  );
}

function TodoItem({ todo, onToggle, onRemove }: TodoItemProps) {
  return (
    <li className={todo.completed ? 'todo-item todo-item--done' : 'todo-item'}>
      <span
        style={{ textDecoration: todo.completed ? 'line-through' : 'none' }}
      >
        {todo.text}
      </span>
      <button
        type="button"
        onClick={() => onToggle(todo.id)}
        aria-pressed={todo.completed}
      >
        {todo.completed ? '撤销' : '完成'}
      </button>
      <button type="button" onClick={() => onRemove(todo.id)}>
        删除
      </button>
      {todo.completed ? <span aria-hidden="true"> ✔</span> : null}
    </li>
  );
}

function TodoList({ todos, onToggle, onRemove }: TodoListProps) {
  if (todos.length === 0) {
    return <p className="todo-empty">暂无待办，先添加一条吧。</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onRemove={onRemove} />
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* 根组件                                                              */
/* ------------------------------------------------------------------ */

export default function TodoApp({ initialTodos = [] }: TodoAppProps) {
  const [todos, setTodos] = useState<Todo[]>(() => [...initialTodos]);

  const remaining = todos.filter((todo) => !todo.completed).length;

  function handleAdd(text: string): void {
    // 用函数式更新，避免拿闭包里的旧 todos
    setTodos((prev) => addTodo(prev, text));
  }

  function handleToggle(id: string): void {
    setTodos((prev) => toggleTodo(prev, id));
  }

  function handleRemove(id: string): void {
    setTodos((prev) => removeTodo(prev, id));
  }

  return (
    <div className="todo-app" style={{ maxWidth: 480, margin: '24px auto', fontFamily: 'system-ui, sans-serif' }}>
      <h2>待办清单</h2>
      <TodoForm onAdd={handleAdd} />
      <TodoList todos={todos} onToggle={handleToggle} onRemove={handleRemove} />
      <p className="todo-summary">
        共 {todos.length} 条，未完成 {remaining} 条
      </p>
    </div>
  );
}
