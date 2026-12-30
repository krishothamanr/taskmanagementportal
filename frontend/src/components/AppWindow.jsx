import { useState } from 'react';
import { api } from '../api.js';
import Icon from './Icon.jsx';
import './AppWindow.css';

export default function AppWindow({
  user,
  menu,
  activeItem,
  onSelect,
  search,
  onSearch,
  closedCount,
  totalCount,
  onLogout,
  children,
}) {
  const [logoutError, setLogoutError] = useState('');

  async function handleLogout() {
    try {
      await api('/auth/logout', 'POST');
      onLogout();
    } catch (err) {
      setLogoutError(err.message);
    }
  }

  return (
    <div className="window">
      <aside className="sidebar">
        <p className="brand">TMP</p>

        <div className="search">
          <Icon name="search" />
          <input
            type="search"
            placeholder="Search"
            aria-label="Search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
          />
        </div>

        <nav className="menu" aria-label="Main">
          {menu.map((item) => (
            <button
              key={item.id}
              aria-current={item.id === activeItem ? 'page' : undefined}
              onClick={() => onSelect(item.id)}
            >
              <Icon name={item.icon} />
              {item.label}
              <span className="menu-count">{item.count}</span>
            </button>
          ))}
        </nav>

        <div className="account">
          <div className="account-user">
            <span className="avatar" />
            <div>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </div>
          </div>
          <label className="account-progress">
            {closedCount} of {totalCount} tasks closed
            <progress value={closedCount} max={totalCount || 1} />
          </label>
          <button className="button" onClick={handleLogout} aria-label="Log out">
            <Icon name="logout" />
            <span>Log out</span>
          </button>
          {logoutError && (
            <p className="form-error" role="alert">
              {logoutError}
            </p>
          )}
        </div>
      </aside>

      <main className="content">{children}</main>
    </div>
  );
}
