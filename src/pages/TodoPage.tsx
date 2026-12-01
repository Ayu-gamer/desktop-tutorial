import TodoApp from '../components/TodoApp';

/** 待办页：只做一层壳，TodoApp 里的状态/持久化/主题消费一行都没改。 */
function TodoPage() {
  return (
    <main className="page todo-page">
      <TodoApp />
    </main>
  );
}

export default TodoPage;
