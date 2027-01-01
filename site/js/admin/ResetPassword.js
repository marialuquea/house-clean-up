import { html, useEffect, useState } from '../deps.js';
import { supabase } from '../lib/supabase.js';

export default function ResetPassword() {
  const [sessionReady, setSessionReady] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    let current = true;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!current) return;
      setHasSession(Boolean(session));
      setSessionReady(true);
    });

    supabase.auth.getSession().then(({ data: sessionData, error: sessionError }) => {
      if (!current) return;
      setHasSession(Boolean(sessionData?.session));
      setSessionReady(true);
      if (sessionError) setError('This reset link is invalid or expired. Request a new one.');
    }).catch(() => {
      if (!current) return;
      setHasSession(false);
      setSessionReady(true);
      setError('This reset link is invalid or expired. Request a new one.');
    });

    return () => {
      current = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!hasSession) {
      setError('This reset link is invalid or expired. Request a new one.');
      return;
    }
    if (password.length < 6) {
      setError('Use at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError('Could not update the password. Request a new reset link and try again.');
      return;
    }
    setUpdated(true);
    setPassword('');
    setConfirmPassword('');
  };

  const adminHref = `${window.location.pathname}#/admin`;

  if (!sessionReady) {
    return html`<div class="wrap narrow"><div class="empty" role="status">Checking reset link…</div></div>`;
  }

  if (updated) {
    return html`<div class="wrap narrow">
      <section class="login" aria-live="polite">
        <h1>Password updated</h1>
        <p class="muted">Your admin password has been changed.</p>
        <a class="btn big" href=${adminHref}>Go to admin</a>
      </section>
    </div>`;
  }

  if (!hasSession) {
    return html`<div class="wrap narrow">
      <section class="login">
        <h1>Reset admin password</h1>
        <p class="err" role="alert">${error || 'This reset link is invalid or expired. Request a new one.'}</p>
        <a class="btn ghost" href=${adminHref}>Back to admin</a>
      </section>
    </div>`;
  }

  return html`<div class="wrap narrow">
    <form class="login" onSubmit=${submit}>
      <h1>Set a new admin password</h1>
      <p class="muted">Choose a new password for the clear-out admin page.</p>
      <div class="field">
        <label for="new-password">New password</label>
        <input id="new-password" type="password" autocomplete="new-password" minlength="6"
          value=${password} onInput=${(e) => setPassword(e.target.value)} disabled=${busy} />
      </div>
      <div class="field">
        <label for="confirm-password">Confirm new password</label>
        <input id="confirm-password" type="password" autocomplete="new-password" minlength="6"
          value=${confirmPassword} onInput=${(e) => setConfirmPassword(e.target.value)} disabled=${busy} />
      </div>
      ${error && html`<span class="err" role="alert">${error}</span>`}
      <button class="btn big" disabled=${busy || password.length < 6 || password !== confirmPassword}>
        ${busy ? 'Updating…' : 'Update password'}
      </button>
    </form>
  </div>`;
}
