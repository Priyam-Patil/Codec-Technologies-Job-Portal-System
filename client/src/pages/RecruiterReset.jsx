import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../lib/api';

const panel = 'panel mx-auto my-12 w-full max-w-md';
export default function RecruiterReset() {
  const [token, setToken] = useState(() => {
    const value = new URLSearchParams(window.location.hash.slice(1)).get('token') || '';
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return value;
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function submit(event) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setMessage('');
    try {
      if (token) {
        const { data } = await api.post('/api/company/password-reset/confirm', { token, password });
        setToken(''); setPassword(''); setMessage(data.message);
      } else {
        const { data } = await api.post('/api/company/password-reset/request', { email });
        setMessage(data.message);
      }
    } catch (error) { toast.error(error.response?.data?.message || 'Unable to complete recovery. Try again later.'); }
    finally { setBusy(false); }
  }
  return <main className={panel}>
    <h1 className="text-2xl font-semibold text-slate-800">Recruiter password recovery</h1>
    <p className="my-3 text-slate-600">{token ? 'Choose a new password for your recruiter account.' : 'Enter your account email. If eligible, a recovery link will be sent.'}</p>
    <form onSubmit={submit} className="grid gap-4" aria-label="Recruiter password recovery">
      {!token && <label className="grid gap-1">Recruiter email<input className="form-input" type="email" autoComplete="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} /></label>}
      {token && <label className="grid gap-1">New password<input className="form-input" type="password" autoComplete="new-password" minLength={10} maxLength={72} required value={password} onChange={e => setPassword(e.target.value)} /></label>}
      <button className="primary-button" disabled={busy}>{busy ? 'Please wait…' : token ? 'Update password' : 'Send recovery link'}</button>
    </form>
    {message && <p role="status" className="mt-4 text-slate-700">{message}</p>}
    <Link to="/" className="mt-5 inline-block text-teal-800 underline">Return to InsiderJobs</Link>
  </main>;
}
