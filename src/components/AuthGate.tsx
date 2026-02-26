import { useState, type ReactNode } from 'react';

const APP_PASSWORD = import.meta.env.VITE_APP_PASSWORD;
const AUTH_KEY = 'pr-gameplan-auth';

function isAuthenticated(): boolean {
  if (!APP_PASSWORD) return true; // no password set = no gate
  return localStorage.getItem(AUTH_KEY) === APP_PASSWORD;
}

export default function AuthGate({ children }: { children: ReactNode }) {
  const [authed, setAuthed] = useState(isAuthenticated);
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  if (authed) return <>{children}</>;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input === APP_PASSWORD) {
      localStorage.setItem(AUTH_KEY, APP_PASSWORD);
      setAuthed(true);
    } else {
      setError(true);
      setTimeout(() => setError(false), 1500);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center bg-bg p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-xs">
        <div className="text-center mb-8">
          <div className="text-3xl mb-2">🇨🇦</div>
          <h1 className="text-xl font-bold tracking-tight text-text">PR Gameplan</h1>
          <p className="text-sm text-text-muted mt-1">Enter password to continue</p>
        </div>
        <input
          type="password"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Password"
          autoFocus
          className={`w-full px-4 py-3 bg-surface border rounded-xl text-text text-sm font-mono focus:outline-none focus:border-accent-blue transition-colors
            ${error ? 'border-accent-red animate-[shake_0.3s]' : 'border-border'}`}
        />
        <button
          type="submit"
          className="w-full mt-3 py-3 rounded-xl text-sm font-semibold bg-accent-blue text-white active:opacity-80 transition-opacity"
        >
          Unlock
        </button>
        {error && (
          <p className="text-center text-accent-red text-xs mt-2 font-medium">Wrong password</p>
        )}
      </form>
    </div>
  );
}
