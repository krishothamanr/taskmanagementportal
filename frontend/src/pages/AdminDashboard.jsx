import { useEffect, useState } from 'react';
import { api } from '../api.js';
import AdminTaskDetails from '../components/AdminTaskDetails.jsx';
import AppWindow from '../components/AppWindow.jsx';
import Icon from '../components/Icon.jsx';
import NewTaskDialog from '../components/NewTaskDialog.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskRow from '../components/TaskRow.jsx';
import './Dashboard.css';

// Gives each task its latest submission. The backend sends the newest submission first.
function addSubmissions(tasks, submissions) {
  return tasks.map((task) => {
    const submission = submissions.find((item) => item.task_id === task.id);
    return { ...task, submission, review_status: submission?.review_status };
  });
}

export default function AdminDashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('tasks');
  const [search, setSearch] = useState('');
  const [newestFirst, setNewestFirst] = useState(true);
  const [openId, setOpenId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  async function loadData() {
    try {
      const [taskData, submissionData, userData] = await Promise.all([
        api('/tasks'),
        api('/submissions'),
        api('/users'),
      ]);
      setTasks(addSubmissions(taskData.tasks, submissionData.submissions));
      setUsers(userData.users);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const waitingTasks = tasks.filter((task) => task.review_status === 'pending');
  const closedCount = tasks.filter((task) => task.status === 'closed').length;

  const menu = [
    { id: 'tasks', label: 'Tasks', icon: 'tasks', count: tasks.length },
    { id: 'reviews', label: 'Reviews', icon: 'inbox', count: waitingTasks.length },
  ];

  const searchText = search.trim().toLowerCase();
  const visibleTasks = tasks
    .filter((task) => view === 'tasks' || task.review_status === 'pending' || task.id === openId)
    .filter((task) => `${task.title} ${task.assigned_to_name}`.toLowerCase().includes(searchText))
    .sort((a, b) => (newestFirst ? b.id - a.id : a.id - b.id));

  const showCards = view === 'tasks' && !search && waitingTasks.length > 0;

  function selectView(id) {
    setView(id);
    setOpenId(null);
  }

  function openFromCard(id) {
    setOpenId(id);
    document.getElementById(`task-${id}`).scrollIntoView({ block: 'center' });
  }

  function handleCreated() {
    setIsCreating(false);
    selectView('tasks');
    setSearch('');
    loadData();
  }

  let emptyMessage = 'No tasks yet. Create the first one with “New task”.';
  if (search) {
    emptyMessage = `Nothing matches “${search}”.`;
  } else if (view === 'reviews') {
    emptyMessage = 'Nothing to review. New submissions will appear here.';
  }

  return (
    <AppWindow
      user={user}
      menu={menu}
      activeItem={view}
      onSelect={selectView}
      search={search}
      onSearch={setSearch}
      closedCount={closedCount}
      totalCount={tasks.length}
      onLogout={onLogout}
    >
      {error && (
        <div className="load-error" role="alert">
          <p className="form-error">
            <Icon name="alert" />
            {error}
          </p>
          <button className="button" onClick={loadData}>
            Try again
          </button>
        </div>
      )}

      {showCards && (
        <section>
          <h2 className="section-title">Waiting for review</h2>
          <div className="cards">
            {waitingTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                note={task.assigned_to_name}
                onOpen={() => openFromCard(task.id)}
              />
            ))}
          </div>
        </section>
      )}

      <div className="section-head">
        <h1 className="section-title">{view === 'tasks' ? 'All tasks' : 'Reviews'}</h1>
        <button className="button" onClick={() => setNewestFirst(!newestFirst)}>
          <Icon name="sort" />
          {newestFirst ? 'Newest first' : 'Oldest first'}
        </button>
        <button className="button button-metal" onClick={() => setIsCreating(true)}>
          <Icon name="plus" />
          New task
        </button>
      </div>

      {visibleTasks.length > 0 ? (
        <table className="tasks">
          <thead>
            <tr>
              <th>Task</th>
              <th>Status</th>
              <th>Assigned to</th>
              <th>Assigned on</th>
            </tr>
          </thead>
          <tbody>
            {visibleTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                info={task.assigned_to_name}
                isOpen={task.id === openId}
                onToggle={() => setOpenId(task.id === openId ? null : task.id)}
              >
                <AdminTaskDetails task={task} onChanged={loadData} />
              </TaskRow>
            ))}
          </tbody>
        </table>
      ) : (
        !error && <p className="empty">{isLoading ? 'Loading tasks…' : emptyMessage}</p>
      )}

      {isCreating && (
        <NewTaskDialog
          users={users}
          onClose={() => setIsCreating(false)}
          onCreated={handleCreated}
        />
      )}
    </AppWindow>
  );
}
