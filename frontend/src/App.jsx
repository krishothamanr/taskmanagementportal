import { useEffect, useState } from 'react';
import { api } from './api.js';
import AdminDashboard from './pages/AdminDashboard.jsx';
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

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <AuthPage onLogin={setUser} />;
  }

  const Dashboard = user.role === 'admin' ? AdminDashboard : UserDashboard;
  return <Dashboard user={user} onLogout={() => setUser(null)} />;
}
