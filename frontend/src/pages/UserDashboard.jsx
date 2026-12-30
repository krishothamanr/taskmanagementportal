import { useEffect, useState } from 'react';
import { api } from '../api.js';
import AppWindow from '../components/AppWindow.jsx';
import Icon from '../components/Icon.jsx';
import ReviewStatus from '../components/ReviewStatus.jsx';
import { STATUSES } from '../components/Status.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskDetails from '../components/TaskDetails.jsx';
import TaskRow from '../components/TaskRow.jsx';
import './Dashboard.css';

const FILTERS = ['pending', 'in_progress', 'completed', 'closed'];

export default function UserDashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [newestFirst, setNewestFirst] = useState(true);
  const [openId, setOpenId] = useState(null);

  async function loadTasks() {
    try {
      const data = await api('/tasks/mine');
      setTasks(data.tasks);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  const countOf = (status) => tasks.filter((task) => task.status === status).length;

  const menu = [
    { id: 'all', label: 'My tasks', icon: 'tasks', count: tasks.length },
    ...FILTERS.map((status) => ({
      id: status,
      label: STATUSES[status].label,
      icon: STATUSES[status].icon,
      count: countOf(status),
    })),
  ];

  const openTasks = tasks.filter((task) => task.status !== 'closed');
  // An opened task stays in the list even if its status no longer matches the filter
  const visibleTasks = tasks
    .filter((task) => filter === 'all' || task.status === filter || task.id === openId)
    .filter((task) => task.title.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => (newestFirst ? b.id - a.id : a.id - b.id));

  const showCards = filter === 'all' && !search && openTasks.length > 0;

  function selectFilter(id) {
    setFilter(id);
    setOpenId(null);
  }

  function openFromCard(id) {
    setOpenId(id);
    document.getElementById(`task-${id}`).scrollIntoView({ block: 'center' });
  }

  let emptyMessage = 'Tasks will appear here when an admin assigns them to you.';
  if (search) {
    emptyMessage = `No tasks match “${search}”.`;
  } else if (filter !== 'all') {
    emptyMessage = 'No tasks with this status.';
  }

  return (
    <AppWindow
      user={user}
      menu={menu}
      activeItem={filter}
      onSelect={selectFilter}
      search={search}
      onSearch={setSearch}
      closedCount={countOf('closed')}
      totalCount={tasks.length}
      onLogout={onLogout}
    >
      {error && (
        <div className="load-error" role="alert">
          <p className="form-error">
            <Icon name="alert" />
            {error}
          </p>
          <button className="button" onClick={loadTasks}>
            Try again
          </button>
        </div>
      )}

      {showCards && (
        <section>
          <h2 className="section-title">Open tasks</h2>
          <div className="cards">
            {openTasks.toReversed().map((task) => (
              <TaskCard key={task.id} task={task} onOpen={() => openFromCard(task.id)} />
            ))}
          </div>
        </section>
      )}

      <div className="section-head">
        <h1 className="section-title">{menu.find((item) => item.id === filter).label}</h1>
        <button className="button" onClick={() => setNewestFirst(!newestFirst)}>
          <Icon name="sort" />
          {newestFirst ? 'Newest first' : 'Oldest first'}
        </button>
      </div>

      {visibleTasks.length > 0 ? (
        <table className="tasks">
          <thead>
            <tr>
              <th>Task</th>
              <th>Status</th>
              <th>Review</th>
              <th>Assigned on</th>
            </tr>
          </thead>
          <tbody>
            {visibleTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                info={<ReviewStatus status={task.review_status} />}
                isOpen={task.id === openId}
                onToggle={() => setOpenId(task.id === openId ? null : task.id)}
              >
                <TaskDetails task={task} onChanged={loadTasks} />
              </TaskRow>
            ))}
          </tbody>
        </table>
      ) : (
        !error && <p className="empty">{isLoading ? 'Loading your tasks…' : emptyMessage}</p>
      )}
    </AppWindow>
  );
}
