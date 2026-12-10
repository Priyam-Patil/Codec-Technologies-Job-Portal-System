import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { AppContext } from '../context/AppContext';
import axios from '../lib/api';
import Navbar from '../components/Navbar';

function DecisionForm({ label, options, onSubmit, disabled }) {
  const [status, setStatus] = useState(options[0]);
  const [reason, setReason] = useState('');
  return <form className="mt-3 flex flex-wrap gap-3 items-start" onSubmit={async event => {
    event.preventDefault();
    if (!window.confirm(`Apply ${status} decision? This changes platform access or content visibility.`)) return;
    if (await onSubmit(status, reason)) setReason('');
  }}>
    <label className="field-label">Decision<select aria-label="Decision" className="field" value={status} onChange={event => setStatus(event.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</select></label>
    <label className="field-label flex-1 min-w-[180px]">{label}<textarea className="field min-h-24" required maxLength={1000} value={reason} onChange={event => setReason(event.target.value)} /></label>
    <button className="primary-button self-end" disabled={disabled || !reason.trim()}>{disabled ? 'Saving…' : 'Save decision'}</button>
  </form>;
}

function History({ entries }) {
  if (!entries?.length) return null;
  return <details className="mt-4 text-sm text-slate-600"><summary className="cursor-pointer font-medium">Recent decision history</summary><ol className="mt-2 space-y-2">{entries.slice().reverse().map((entry,index)=><li key={index} className="border-l-2 border-blue-100 pl-3 break-words">{entry.status} · {new Date(entry.at).toLocaleString()} · {entry.reason}<span className="block text-xs">Administrator: {entry.actor}</span></li>)}</ol></details>;
}

export default function Admin() {
  const { backendUrl } = useContext(AppContext);
  const { getToken } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('jobs');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const latest = useRef(0);
  const request = useCallback(async (path, options = {}) => {
    const token = await getToken();
    if (!token) throw new Error('Sign in to continue');
    const response = await axios({ url: backendUrl + '/api/admin' + path, ...options, headers: { Authorization: `Bearer ${token}` } });
    if (!response.data.success) throw new Error(response.data.message || 'Administrator request failed');
    return response.data;
  }, [backendUrl, getToken]);
  const load = useCallback(async () => {
    const sequence = ++latest.current;
    setLoading(true); setError('');
    try {
      const [overview, listing] = await Promise.all([request('/statistics'), request(`/${['candidates','recruiters'].includes(tab) ? 'accounts/'+tab : tab}?page=${page}&status=${encodeURIComponent(filter)}`)]);
      if (sequence === latest.current) setData({ ...listing, tab, filter, statistics: overview.statistics });
    } catch (failure) { if (sequence === latest.current) { setData(null); setError(failure.response?.data?.message || failure.message); } }
    finally { if (sequence === latest.current) setLoading(false); }
  }, [request, tab, page, filter]);
  useEffect(() => {
    // Fetch the authorized overview and selected page, including refresh feedback.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);
  const decide = async (path, body) => {
    setSaving(true); setNotice(''); setError('');
    try { await request(path, { method: 'PUT', data: body }); await load(); setNotice('Decision saved'); return true; }
    catch (failure) { setError(failure.response?.data?.message || failure.message); return false; }
    finally { setSaving(false); }
  };
  return <><Navbar /><main className="max-w-6xl mx-auto p-4 sm:p-8">
    <h1 className="text-3xl font-bold">Platform administration</h1>
    <p className="my-3 text-gray-600">Review reports, moderate listings and restrict candidate or recruiter access. Account suspension preserves records; job visibility is moderated separately. Access requires a Clerk administrator role assigned by the platform owner.</p>
    {error && <div role="alert" className="panel my-4"><p>{error}</p><button className="secondary-button mt-3" disabled={loading} onClick={load}>Retry</button></div>}
    {notice && <p role="status" className="my-3 text-green-700">{notice}</p>}
    {loading || (data && (data.tab !== tab || data.page !== page || data.filter !== filter)) ? <p role="status">Loading administration…</p> : data && <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 my-6">{Object.entries(data.statistics).map(([key, count]) => <div className="panel" key={key}><p className="text-gray-600">{key.replace(/([A-Z])/g, ' $1')}</p><p className="text-2xl font-bold">{count}</p></div>)}</div>
      <div className="flex flex-wrap gap-3 mb-4">
        <button className={tab === 'jobs' ? 'primary-button' : 'secondary-button'} onClick={() => { setTab('jobs'); setFilter(''); setPage(1); }}>Job moderation</button>
        <button className={tab === 'reports' ? 'primary-button' : 'secondary-button'} onClick={() => { setTab('reports'); setFilter(''); setPage(1); }}>Content reports</button>
        <label>Status <select className="border rounded p-2" value={filter} onChange={event => { setFilter(event.target.value); setPage(1); }}><option value="">All</option>{(tab === 'jobs' ? ['Approved', 'Blocked'] : tab === 'reports' ? ['Open', 'Resolved', 'Dismissed'] : ['Active','Suspended']).map(value => <option key={value}>{value}</option>)}</select></label>
        {['candidates','recruiters'].map(kind=><button key={kind} className={tab===kind?'primary-button':'secondary-button'} onClick={()=>{setTab(kind);setFilter('');setPage(1);}}>{kind==='candidates'?'Candidate access':'Recruiter access'}</button>)}
        <button className="secondary-button" onClick={load}>Refresh</button>
      </div>
      <div className="space-y-4">{tab === 'jobs' ? data.jobs.map(job => <article className="panel" key={job._id}>
        <h2 className="font-bold text-lg break-words">{job.title}</h2><p>{job.companyId?.name || 'Unavailable recruiter'} · {job.location}</p>
        <p>Moderation: {job.moderationStatus || 'Approved'} · Recruiter visibility: {job.visible ? 'Visible' : 'Hidden'}</p>
        {job.moderationReason && <p className="break-words">Last reason: {job.moderationReason}</p>}
        <DecisionForm label="Moderation reason" options={['Blocked', 'Approved']} disabled={saving} onSubmit={(status, reason) => decide(`/jobs/${job._id}/moderation`, { status, reason })} />
        <History entries={job.moderationHistory} />
      </article>) : tab === 'reports' ? data.reports.map(report => <article className="panel" key={report._id}>
        <h2 className="font-bold text-lg">{report.jobId?.title || 'Unavailable job'}</h2><p className="break-words">{report.reason}</p><p>Status: {report.status}</p>
        {report.resolution && <p className="break-words">Resolution: {report.resolution}</p>}
        <DecisionForm label="Review resolution" options={['Resolved', 'Dismissed']} disabled={saving} onSubmit={(status, resolution) => decide(`/reports/${report._id}`, { status, resolution })} />
      </article>) : data.accounts.map(account=><article className="panel" key={account._id}>
        <h2 className="font-bold text-lg break-words">{account.name}</h2>
        <p className="text-sm break-all text-slate-500">Account: {account._id}</p>
        <p>Access: {account.moderationStatus || 'Active'}</p>
        {account.moderationReason && <p className="break-words">Last reason: {account.moderationReason}</p>}
        <DecisionForm label="Account moderation reason" options={['Suspended','Active']} disabled={saving} onSubmit={(status,reason)=>decide(`/accounts/${tab}/${encodeURIComponent(account._id)}/moderation`,{status,reason,confirm:true})} />
        <History entries={account.moderationHistory} />
      </article>)}</div>
      {data.total === 0 && <p className="panel">No {tab} match this filter.</p>}
      <nav aria-label="Admin pagination" className="flex items-center gap-4 my-5"><button className="secondary-button" disabled={page === 1} onClick={() => setPage(value => value - 1)}>Previous</button><span>Page {page} of {Math.max(1, data.pages)}</span><button className="secondary-button" disabled={page >= data.pages} onClick={() => setPage(value => value + 1)}>Next</button></nav>
    </>}
  </main></>;
}
