import { useState } from 'react';
import { api } from '../api.js';
import Icon from './Icon.jsx';
import Status, { STATUSES } from './Status.jsx';

const USER_STATUSES = ['pending', 'in_progress', 'completed'];

export default function TaskDetails({ task, onChanged }) {
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const isWaiting = task.review_status === 'pending';
  const isLocked = isWaiting || task.status === 'closed';

  async function save(path, method, body) {
    setError('');
    setIsSaving(true);
    try {
      await api(path, method, body);
      await onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const work = Object.fromEntries(new FormData(event.currentTarget));
    save(`/tasks/${task.id}/submissions`, 'POST', work);
  }

  return (
    <div className="details">
      <div className="details-column">
        <section>
          <h3>Description</h3>
          <p>{task.description}</p>
        </section>

        {task.feedback && (
          <section className={`feedback feedback-${task.review_status}`}>
            <h3>Feedback from the admin</h3>
            <p>{task.feedback}</p>
          </section>
        )}
      </div>

      <div className="details-column">
        <section>
          <h3>Status</h3>
          {isLocked ? (
            <>
              <Status
                name={task.status}
                label={isWaiting ? 'Waiting for review' : undefined}
              />
              <p>
                {isWaiting
                  ? 'An admin needs to review your work before you can change this.'
                  : 'An admin approved this task, so it can no longer be changed.'}
              </p>
            </>
          ) : (
            <div className="status-picker">
              {USER_STATUSES.map((status) => (
                <button
                  key={status}
                  aria-pressed={task.status === status}
                  disabled={isSaving}
                  onClick={() => save(`/tasks/${task.id}/status`, 'PATCH', { status })}
                >
                  {STATUSES[status].label}
                </button>
              ))}
            </div>
          )}
        </section>

        {!isLocked && task.status !== 'completed' && (
          <p>Mark the task as completed to submit your work.</p>
        )}

        {!isLocked && task.status === 'completed' && (
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="work">What did you do?</label>
              <textarea className="input" id="work" name="description" required />
            </div>
            <div className="field">
              <label htmlFor="link">GitHub link</label>
              <input
                className="input"
                id="link"
                name="github_link"
                type="url"
                placeholder="https://github.com/you/project"
                pattern="https://github\.com/.+"
                title="Use a link that starts with https://github.com/"
                maxLength={255}
                required
              />
            </div>
            <button className="button button-metal" disabled={isSaving}>
              {isSaving ? 'Submitting…' : 'Submit for review'}
            </button>
          </form>
        )}

        {error && (
          <p className="form-error" role="alert">
            <Icon name="alert" />
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
