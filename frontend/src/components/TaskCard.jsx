export default function TaskCard({ title, status }) {
  return (
    <article>
      <h2>{title}</h2>
      <p>Status: {status}</p>
    </article>
  );
}
