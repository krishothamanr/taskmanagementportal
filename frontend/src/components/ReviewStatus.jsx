import Status from './Status.jsx';

export default function ReviewStatus({ status }) {
  if (status === 'pending') return <Status name="completed" label="Waiting for review" />;
  if (status === 'approved') return <Status name="closed" label="Approved" />;
  if (status === 'rejected') return <Status name="changes" />;
  return 'Not submitted';
}
