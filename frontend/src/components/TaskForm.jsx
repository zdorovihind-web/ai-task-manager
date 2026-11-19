import { useState } from 'react';

export default function TaskForm({ onSubmit }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Введите заголовок задачи');
      return;
    }

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
      });
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err.message || 'Не удалось создать задачу');
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h2>Новая задача</h2>

      <input
        type="text"
        placeholder="Заголовок"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <textarea
        placeholder="Описание"
        rows={3}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      {error && <p className="error">{error}</p>}

      <button type="submit">Добавить</button>
    </form>
  );
}