import { useState } from 'react';
import { api } from '../api.js';
import Icon from './Icon.jsx';
import ReviewStatus from './ReviewStatus.jsx';

export default function AdminTaskDetails({ task, onChanged }) {
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const { submission } = task;

  async function review(decision) {
    setError('');
    setIsSaving(true);
    try {
      await api(`/submissions/${submission.id}`, 'PATCH', { decision, feedback });
      await onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="details">
      <div className="details-column">
        <section>
          <h3>Description</h3>
          <p>{task.description}</p>
        </section>

        {submission && (
          <section>
            <h3>Submitted work</h3>
            <p>{submission.description}</p>
            <a className="github-link" href={submission.github_link} target="_blank" rel="noreferrer">
              {submission.github_link}
            </a>
          </section>
        )}

        {submission?.feedback && (
          <section className={`feedback feedback-${submission.review_status}`}>
            <h3>Your feedback</h3>
            <p>{submission.feedback}</p>
          </section>
        )}
      </div>

      <div className="details-column">
        {submission?.review_status === 'pending' ? (
          <>
            <div className="field">
              <label htmlFor="feedback">Feedback</label>
              <textarea
                className="input"
                id="feedback"
                placeholder="Needed if you ask for changes"
                value={feedback}
                onChange={(event) => setFeedback(event.target.value)}
              />
            </div>
            <div className="review-buttons">
              <button
                className="button button-metal"
                disabled={isSaving}
                onClick={() => review('approved')}
              >
                Approve and close
              </button>
              <button
                className="button button-red"
                disabled={isSaving}
                onClick={() => review('rejected')}
              >
                Ask for changes
              </button>
            </div>
          </>
        ) : (
          <section>
            <h3>Review</h3>
            <p>
              <ReviewStatus status={submission?.review_status} />
            </p>
          </section>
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
