import { html, useState } from '../deps.js';
import { ADMIN_EMAIL } from '../lib/config.js';
import { supabase } from '../lib/supabase.js';

export default function Login() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [resetNotice, setResetNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetSending, setResetSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setResetNotice('');
    const { error } = await supabase.auth.signInWithPassword({ email: ADMIN_EMAIL, password });
    setBusy(false);
    if (error) setError('Nope, try again');
  };

  const sendReset = async () => {
    setError('');
    setResetNotice('');
    setResetSending(true);
    const redirectTo = `${window.location.origin}${window.location.pathname}?reset=1`;
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(ADMIN_EMAIL, { redirectTo });
      if (resetError) {
        setError('Could not send a reset email. Please try again.');
        return;
      }
      setResetNotice('Check your inbox for a password reset link.');
    } catch {
      setError('Could not send a reset email. Please try again.');
    } finally {
      setResetSending(false);
    }
  };

  return html`<div class="wrap narrow">
    <form class="login" onSubmit=${submit}>
      <h1>Admin 🔑</h1>
      <div class="field">
        <label for="pw">Password</label>
        <input id="pw" type="password" autocomplete="current-password" value=${password}
          onInput=${(e) => setPassword(e.target.value)} autofocus />
        ${error && html`<span class="err" role="alert">${error}</span>`}
      </div>
      <button class="btn big" disabled=${busy || resetSending || !password}>${busy ? 'Checking…' : 'Let me in'}</button>
      <button class="link" type="button" disabled=${busy || resetSending} onClick=${sendReset}>
        ${resetSending ? 'Sending reset link…' : 'Forgot password? Send a reset link'}
      </button>
      ${resetNotice && html`<p class="help" role="status" aria-live="polite">${resetNotice}</p>`}
    </form>
  </div>`;
}
