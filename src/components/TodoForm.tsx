import { useState } from 'react';
import type { FormEvent, JSX } from 'react';

interface TodoFormProps {
  readonly onAdd: (text: string) => void;
}

/** 输入区：只有它自己管输入框的内容，提交时把文本交给父组件。 */
function TodoForm({ onAdd }: TodoFormProps): JSX.Element {
  const [text, setText] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const next = text.trim();
    if (!next) return;
    onAdd(next);
    setText('');
  }

  return (
    <form className="input-area" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="输入待办事项..."
        autoComplete="off"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit">添加</button>
    </form>
  );
}

export default TodoForm;
