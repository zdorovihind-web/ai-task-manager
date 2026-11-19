import { useEffect, useState, useCallback } from 'react';
import TaskForm from './components/TaskForm.jsx';
import TaskTable from './components/TaskTable.jsx';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from './api/tasks.js';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message || 'Не удалось загрузить задачи');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleCreate = async (payload) => {
    try {
      setError('');
      await createTask(payload);
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Не удалось создать задачу');
    }
  };

  const handleChangeStatus = async (id, status) => {
    // Оптимистично показываем новый статус.
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, status } : task))
    );

    try {
      setError('');
      await updateTask(id, { status });
    } catch (err) {
      setError(err.message || 'Не удалось изменить статус');
      await loadTasks(); // Загружаем данные заново, чтобы отменить изменение.
    }
  };

  const handleDelete = async (id) => {
    try {
      setError('');
      await deleteTask(id);
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Не удалось удалить задачу');
    }
  };

  return (
    <main>
      <h1>Менеджер задач</h1>

      {error && <p role="alert">{error}</p>}

      <TaskForm onSubmit={handleCreate} />

      {loading ? (
        <p>Загрузка задач…</p>
      ) : (
        <TaskTable
          tasks={tasks}
          onChangeStatus={handleChangeStatus}
          onDelete={handleDelete}
        />
      )}
    </main>
  );
}