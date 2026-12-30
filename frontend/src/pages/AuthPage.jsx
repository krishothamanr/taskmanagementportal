import { useState } from 'react';
import { api } from '../api.js';
import Icon from '../components/Icon.jsx';
import './AuthPage.css';

export default function AuthPage({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const { name, email, password } = Object.fromEntries(new FormData(event.currentTarget));

    setError('');
    setIsSending(true);
    try {
      if (isRegistering) {
        await api('/auth/register', 'POST', { name, email, password });
      }
      const { user } = await api('/auth/login', 'POST', { email, password });
      onLogin(user);
    } catch (err) {
      setError(err.message);
      setIsSending(false);
    }
  }

  function switchMode() {
    setIsRegistering(!isRegistering);
    setError('');
  }

  const title = isRegistering ? 'Create your account' : 'Log in';
  const buttonText = isRegistering ? 'Create account' : 'Log in';

  return (
    <main className="auth">
      <div className="auth-window">
        <section className="auth-form">
          <p className="brand">TMP</p>

          <form onSubmit={handleSubmit}>
            <div>
              <h1>{title}</h1>
              <p className="auth-intro">
                {isRegistering
                  ? 'Your admin can assign you tasks as soon as you join.'
                  : 'See your tasks and pick up where you left off.'}
              </p>
            </div>

            {isRegistering && (
              <div className="field">
                <label htmlFor="name">Name</label>
                <input className="input" id="name" name="name" autoComplete="name" maxLength={100} required />
              </div>
            )}

            <div className="field">
              <label htmlFor="email">Email</label>
              <input className="input" id="email" name="email" type="email" autoComplete="email" required />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <div className="password">
                <input
                  className="input"
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegistering ? 'new-password' : 'current-password'}
                  minLength={isRegistering ? 8 : undefined}
                  aria-describedby={isRegistering ? 'password-hint' : undefined}
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} />
                </button>
              </div>
              {isRegistering && (
                <p className="auth-hint" id="password-hint">
                  Use at least 8 characters.
                </p>
              )}
            </div>

            {error && (
              <p className="form-error" role="alert">
                <Icon name="alert" />
                {error}
              </p>
            )}

            <button className="button button-white" disabled={isSending}>
              {isSending ? 'Please wait…' : buttonText}
            </button>
          </form>

          <p className="auth-switch">
            {isRegistering ? 'Already have an account?' : 'New here?'}{' '}
            <button type="button" className="link-button" onClick={switchMode}>
              {isRegistering ? 'Log in' : 'Create an account'}
            </button>
          </p>
        </section>

        <div className="auth-glass" />
      </div>
    </main>
  );
}
