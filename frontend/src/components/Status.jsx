import Icon from './Icon.jsx';
import './Status.css';

export const STATUSES = {
  pending: { label: 'Pending', icon: 'dashedCircle' },
  in_progress: { label: 'In progress', icon: 'halfCircle' },
  completed: { label: 'Completed', icon: 'clock' },
  closed: { label: 'Closed', icon: 'check' },
  changes: { label: 'Needs changes', icon: 'alert' },
};

// A rejected task stays "Needs changes" until the user marks it completed again
export function getLook(task) {
  const needsChanges = task.review_status === 'rejected' && task.status !== 'completed';
  return needsChanges ? 'changes' : task.status;
}

export default function Status({ name, label = STATUSES[name].label }) {
  return (
    <span className={`status status-${name}`}>
      <Icon name={STATUSES[name].icon} />
      {label}
    </span>
  );
}
