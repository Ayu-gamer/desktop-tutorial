import { useCallback, useState } from 'react';
import { addTodo, clearCompleted, deleteTodo, nextTodoId, toggleTodo } from '../todo';
import type { Todo } from '../todo';

export interface UseTodosResult {
  readonly todos: readonly Todo[];
  readonly add: (text: string) => void;
  readonly toggle: (id: number) => void;
  readonly remove: (id: number) => void;
  readonly clearDone: () => void;
}

/**
 * 待办数据的增删改逻辑。
 * 只负责逻辑复用：每次调用 useTodos 都是一个新的 useState，状态互不共享。
 * 四个操作都用 useCallback 固定引用——页面拿不到 setTodos，回调只能由 Hook 提供，
 * 引用稳定后 memo 的 TodoItem 才能真正跳过重渲染。
 */
export function useTodos(
  initialState: readonly Todo[] | (() => readonly Todo[])
): UseTodosResult {
  const [todos, setTodos] = useState<readonly Todo[]>(initialState);

  const add = useCallback((text: string): void => {
    setTodos((current) => addTodo(current, text, nextTodoId(current)));
  }, []);

  const toggle = useCallback((id: number): void => {
    setTodos((current) => toggleTodo(current, id));
  }, []);

  const remove = useCallback((id: number): void => {
    setTodos((current) => deleteTodo(current, id));
  }, []);

  const clearDone = useCallback((): void => {
    setTodos((current) => clearCompleted(current));
  }, []);

  return { todos, add, toggle, remove, clearDone };
}
