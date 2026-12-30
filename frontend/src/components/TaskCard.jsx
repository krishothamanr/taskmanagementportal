import Status, { getLook } from './Status.jsx';
import './TaskCard.css';

export default function TaskCard({ task, onOpen }) {
  const look = getLook(task);

  return (
    <button className={`task-card look-${look}`} onClick={onOpen}>
      <span className="pictures">
        <i />
        <i />
        <i />
      </span>
      <strong>{task.title}</strong>
      <Status name={look} />
    </button>
  );
}
