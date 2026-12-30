import Icon from './Icon.jsx';
import Status, { getLook } from './Status.jsx';
import TaskDetails from './TaskDetails.jsx';

function Review({ status }) {
  if (status === 'pending') return <Status name="completed" label="Waiting for review" />;
  if (status === 'approved') return <Status name="closed" label="Approved" />;
  if (status === 'rejected') return <Status name="changes" />;
  return 'Not submitted';
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export default function TaskRow({ task, isOpen, onToggle, onChanged }) {
  return (
    <>
      <tr id={`task-${task.id}`} className={isOpen ? 'row row-open' : 'row'} onClick={onToggle}>
        <td>
          <button className="row-title" aria-expanded={isOpen}>
            <Icon name="chevron" />
            <i className={`row-picture look-${getLook(task)}`} />
            <span>{task.title}</span>
          </button>
        </td>
        <td>
          <Status name={task.status} />
        </td>
        <td>
          <Review status={task.review_status} />
        </td>
        <td>{formatDate(task.created_at)}</td>
      </tr>

      {isOpen && (
        <tr className="row-details">
          <td colSpan={4}>
            <TaskDetails task={task} onChanged={onChanged} />
          </td>
        </tr>
      )}
    </>
  );
}
