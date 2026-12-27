import { isTodo } from '../todo';
import type { Todo } from '../todo';
import type { TodoStats } from './todos';

/**
 * GitHub Pages 只能托管静态资源，没有服务端来跑 /api/todos 的 Mock 中间件。
 * 部署到 Pages 时用 VITE_STATIC_DEMO=true 构建，接口实现退化为浏览器本地存储，
 * 对外暴露的函数签名与真实 API 层一致，组件与 Hook 不需要感知差别。
 * 本地开发 / 本地 preview 仍然走 scripts/mock-api.ts 提供的真实 HTTP 接口。
 */
const DEMO_KEY = 'todo-static-demo-v2';

const SEED: readonly Todo[] = [
  { id: 1, text: '买牛奶', completed: false },
  { id: 2, text: '写周报', completed: true }
];

function abortIfNeeded(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new DOMException('请求已取消', 'AbortError');
  }
}

function readTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (raw === null) {
      localStorage.setItem(DEMO_KEY, JSON.stringify(SEED));
      return SEED.map((item) => ({ ...item }));
    }
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter((item) => isTodo(item)).map((item) => ({ ...item }));
  } catch {
    return [];
  }
}

function writeTodos(todos: readonly Todo[]): void {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(todos));
  } catch {
    // 隐私模式或配额不足时仍继续返回内存结果
  }
}

export async function staticFetchTodos(signal?: AbortSignal): Promise<readonly Todo[]> {
  abortIfNeeded(signal);
  return readTodos();
}

export async function staticCreateTodo(text: string, signal?: AbortSignal): Promise<Todo> {
  abortIfNeeded(signal);
  const next = text.trim();
  if (!next) {
    throw new Error('任务文本不能为空');
  }
  const list = readTodos();
  const maxId = list.reduce((max, item) => Math.max(max, item.id), 0);
  const created: Todo = { id: maxId + 1, text: next, completed: false };
  writeTodos([...list, created]);
  return created;
}

export async function staticUpdateTodo(id: number, completed: boolean, signal?: AbortSignal): Promise<Todo> {
  abortIfNeeded(signal);
  const list = readTodos();
  const current = list.find((item) => item.id === id);
  if (!current) {
    throw new Error('任务不存在');
  }
  const updated: Todo = { ...current, completed };
  writeTodos(list.map((item) => (item.id === id ? updated : item)));
  return updated;
}

export async function staticDeleteTodo(id: number, signal?: AbortSignal): Promise<void> {
  abortIfNeeded(signal);
  writeTodos(readTodos().filter((item) => item.id !== id));
}

export async function staticFetchStats(signal?: AbortSignal): Promise<TodoStats> {
  abortIfNeeded(signal);
  const list = readTodos();
  const completed = list.filter((item) => item.completed).length;
  return { total: list.length, active: list.length - completed, completed };
}
