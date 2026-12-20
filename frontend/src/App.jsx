import { useEffect, useState, useCallback } from 'react';
import TaskForm from './components/TaskForm.jsx';
import TaskTable from './components/TaskTable.jsx';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from './api/tasks.js';


function csvField(value) {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}


function buildAndDownloadCsv(tasks) {
  const header = ['id', 'title', 'description', 'status', 'created_at'];
  const rows = [header.join(',')];
  for (const task of [...tasks].sort((a, b) => a.id - b.id)) {
    rows.push(header.map((field) => csvField(task[field])).join(','));
  }

  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

  
  const blob = new Blob(['\uFEFF' + rows.join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `tasks_${stamp}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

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

  const handleDownloadCsv = async () => {
    try {
      setDownloading(true);
      setError('');
      
      const freshTasks = await getTasks();
      buildAndDownloadCsv(freshTasks);
    } catch (err) {
      setError(err.message || 'Не удалось скачать CSV');
    } finally {
      setDownloading(false);
    }
  };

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
   
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, status } : task))
    );

    try {
      setError('');
      await updateTask(id, { status });
    } catch (err) {
      setError(err.message || 'Не удалось изменить статус');
      await loadTasks(); 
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

      <div className="csv-download">
        <button
          className="download-btn"
          onClick={handleDownloadCsv}
          disabled={downloading}
        >
          {downloading ? 'Готовим файл…' : 'Скачать задачи в CSV'}
        </button>
      </div>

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
