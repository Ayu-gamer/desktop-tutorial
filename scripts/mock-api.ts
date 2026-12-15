import type { Plugin } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';

export interface MockTodo {
  readonly id: number;
  readonly text: string;
  readonly completed: boolean;
}

const SEED: readonly MockTodo[] = [
  { id: 1, text: '买牛奶', completed: false },
  { id: 2, text: '写周报', completed: true }
];

function send(res: ServerResponse, status: number, body?: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(body === undefined ? '' : JSON.stringify(body));
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk: Buffer) => {
      raw += chunk.toString('utf8');
    });
    req.on('end', () => resolve(raw));
    req.on('error', reject);
  });
}

/**
 * 课程 Mock API：/api/todos（GET/POST/PUT/DELETE）与 /api/stats（GET）。
 * 支持 ?delay=毫秒 与 ?fail=404/500，用来验证加载态、错误态和重试。
 */
export function mockApi(): Plugin {
  const todos: MockTodo[] = SEED.map((item) => ({ ...item }));
  let nextId = 3;

  async function handler(req: IncomingMessage, res: ServerResponse, next: () => void): Promise<void> {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (!url.pathname.startsWith('/api/')) {
      next();
      return;
    }

    const delay = Number(url.searchParams.get('delay') ?? 0);
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));

    const fail = url.searchParams.get('fail');
    if (fail === '404' || fail === '500') {
      send(res, Number(fail), { error: fail === '404' ? 'Not Found' : 'Internal Server Error' });
      return;
    }

    const method = req.method ?? 'GET';

    if (method === 'GET' && url.pathname === '/api/todos') {
      send(res, 200, todos);
      return;
    }

    if (method === 'POST' && url.pathname === '/api/todos') {
      const raw = await readBody(req);
      let payload: unknown;
      try {
        payload = JSON.parse(raw);
      } catch {
        send(res, 400, { error: '请求体不是合法 JSON' });
        return;
      }
      const text = (payload as { text?: unknown })?.text;
      if (typeof text !== 'string' || !text.trim()) {
        send(res, 422, { error: '任务文本不能为空' });
        return;
      }
      const created: MockTodo = { id: nextId++, text: text.trim(), completed: false };
      todos.push(created);
      send(res, 201, created);
      return;
    }

    const idMatch = url.pathname.match(/^\/api\/todos\/(\d+)$/);
    if (idMatch && method === 'PUT') {
      const id = Number(idMatch[1]);
      const target = todos.find((item) => item.id === id);
      if (!target) {
        send(res, 404, { error: '任务不存在' });
        return;
      }
      let payload: unknown;
      try {
        payload = JSON.parse(await readBody(req));
      } catch {
        send(res, 400, { error: '请求体不是合法 JSON' });
        return;
      }
      const completed = (payload as { completed?: unknown })?.completed;
      if (typeof completed !== 'boolean') {
        send(res, 422, { error: 'completed 必须是布尔值' });
        return;
      }
      const index = todos.findIndex((item) => item.id === id);
      if (index >= 0) todos[index] = { ...target, completed };
      send(res, 200, { ...target, completed });
      return;
    }

    if (idMatch && method === 'DELETE') {
      const id = Number(idMatch[1]);
      const index = todos.findIndex((item) => item.id === id);
      if (index >= 0) todos.splice(index, 1);
      send(res, 204);
      return;
    }

    if (method === 'GET' && url.pathname === '/api/stats') {
      const completed = todos.filter((item) => item.completed).length;
      send(res, 200, { total: todos.length, active: todos.length - completed, completed });
      return;
    }

    send(res, 404, { error: 'Not Found' });
  }

  return {
    name: 'todo-mock-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        void handler(req, res, next);
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        void handler(req, res, next);
      });
    }
  };
}
