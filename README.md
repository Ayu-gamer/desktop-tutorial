# Todo 列表 V4.0 · React

W11：把 W10 的原生 DOM 版本重构为 React 组件（Vite + TypeScript + Vitest）。

## 组件

- `src/components/TodoApp.tsx`：持有 todos / filter 两个 state，增删改全部走不可变更新（函数式 setState）
- `src/components/TodoForm.tsx`：受控输入框，提交时把文本交给父组件，回车也能添加
- `src/components/TodoList.tsx`：只负责列表渲染与空态
- `src/components/TodoItem.tsx`：单条待办，点击只把 id 往上抛
- `src/main.tsx`：`createRoot` 挂载入口（全项目唯一一处 `document.getElementById`）
- `src/todo.ts`：纯函数数据层，W9 保留未改，单测覆盖

## 命令

```bash
pnpm dev      # 开发服务器
pnpm build    # tsc --noEmit && vite build
pnpm test     # vitest run
pnpm lint     # eslint src/ --ext .ts,.tsx
```

## 验证

- `tsc --noEmit` 通过，`vite build` 成功
- 7 条单测全部通过（纯函数 `addTodo` / `toggleTodo` / `deleteTodo` / `parseTodoId` / `parseTodos`）
- 全项目无 `document.querySelector`、无 `innerHTML`；唯一的 DOM 访问是 React 挂载点
- 浏览器实测：添加 / 切换完成 / 删除 / 过滤 / 刷新持久化，页面与 state 一致

## 目录

```
src/
  components/
    TodoApp.tsx
    TodoForm.tsx
    TodoItem.tsx
    TodoList.tsx
  main.tsx
  todo.ts
tests/
  todo.test.ts
  ai-generated.test.ts   # W9 审核样本，不参与流水线
docs/
  w11-fake-react-fix.tsx # 任务 3：AI 修复「假 React」的完整版本
```
