export function notFound(req, res) {
  res.status(404).json({ error: 'Not found' });
}

export function handleError(error, req, res, next) {
  const status = error.status ?? 500;
  if (status >= 500) {
    console.error(error);
    return res.status(status).json({ error: 'Something went wrong. Please try again.' });
  }
  res.status(status).json({ error: 'Invalid request' });
}
