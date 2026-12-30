import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import Icon from './Icon.jsx';
import './Dialog.css';

export default function NewTaskDialog({ users, onClose, onCreated }) {
  const dialog = useRef(null);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const { title, description, assigned_to } = Object.fromEntries(new FormData(event.currentTarget));

    setError('');
    setIsSaving(true);
    try {
      await api('/tasks', 'POST', { title, description, assigned_to: Number(assigned_to) });
      onCreated();
    } catch (err) {
      setError(err.message);
      setIsSaving(false);
    }
  }

  return (
    <dialog ref={dialog} className="dialog" aria-labelledby="dialog-title" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <h2 id="dialog-title">New task</h2>

        <div className="field">
          <label htmlFor="title">Title</label>
          <input className="input" id="title" name="title" maxLength={200} required />
        </div>

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea className="input" id="description" name="description" required />
        </div>

        <div className="field">
          <label htmlFor="assigned_to">Assign to</label>
          <select className="input" id="assigned_to" name="assigned_to" defaultValue="" required>
            <option value="" disabled>
              Choose a person
            </option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p className="form-error" role="alert">
            <Icon name="alert" />
            {error}
          </p>
        )}

        <div className="dialog-buttons">
          <button type="button" className="button" onClick={onClose}>
            Cancel
          </button>
          <button className="button button-metal" disabled={isSaving}>
            {isSaving ? 'Creating…' : 'Create task'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
