import { useEffect, useState } from 'react';
import { api } from './api.js';
import AuthPage from './pages/AuthPage.jsx';
import UserDashboard from './pages/UserDashboard.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  async function handleLogout() {
    await api('/auth/logout', 'POST');
    setUser(null);
  }

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <AuthPage onLogin={setUser} />;
  }

  if (user.role === 'user') {
    return <UserDashboard user={user} onLogout={() => setUser(null)} />;
  }

  // Temporary: the admin dashboard replaces this
  return (
    <main style={{ width: 320, margin: '20vh auto', padding: 24, borderRadius: 16, background: 'var(--window)' }}>
      <h1>Hi, {user.name}</h1>
      <p style={{ margin: '4px 0 16px' }}>You are logged in as {user.role}.</p>
      <button className="button" onClick={handleLogout}>Log out</button>
    </main>
  );
}
