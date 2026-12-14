import type { FormEvent, JSX } from 'react';

interface TodoFormProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly onAdd: (text: string) => void;
}

/** 输入区：受控组件，文本由父组件持有（方便观察一次输入到底触发了多少重渲染）。 */
function TodoForm({ value, onChange, onAdd }: TodoFormProps): JSX.Element {
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const next = value.trim();
    if (!next) return;
    onAdd(next);
    onChange('');
  }

  return (
    <form className="input-area" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="输入待办事项..."
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <button type="submit">添加</button>
    </form>
  );
}

export default TodoForm;
