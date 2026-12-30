import Icon from './Icon.jsx';
import Status, { getLook } from './Status.jsx';

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

// `info` fills the third column. `children` is what opens under the row.
export default function TaskRow({ task, info, isOpen, onToggle, children }) {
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
        <td>{info}</td>
        <td>{formatDate(task.created_at)}</td>
      </tr>

      {isOpen && (
        <tr className="row-details">
          <td colSpan={4}>{children}</td>
        </tr>
      )}
    </>
  );
}
