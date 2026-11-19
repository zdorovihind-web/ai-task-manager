const STATUSES = ['new', 'in_progress', 'done'];
const STATUS_LABEL = {
  new: 'Новая',
  in_progress: 'В работе',
  done: 'Готово',
};

export default function TaskTable({ tasks, onChangeStatus, onDelete }) {
  if (tasks.length === 0) {
    return <p className="empty">Задач пока нет</p>;
  }

  return (
    <table className="task-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Заголовок</th>
          <th>Описание</th>
          <th>Статус</th>
          <th>Создана</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {tasks.map((task) => (
          <tr key={task.id}>
            <td>{task.id}</td>
            <td>{task.title}</td>
            <td>{task.description}</td>
            <td>
              <select
                value={task.status}
                onChange={(e) => onChangeStatus(task.id, e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </td>
            <td>{new Date(task.created_at).toLocaleString('ru-RU')}</td>
            <td>
              <button className="danger" onClick={() => onDelete(task.id)}>
                Удалить
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}