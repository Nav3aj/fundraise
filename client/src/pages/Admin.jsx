import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money } from '../api';

export default function Admin() {
  const [list, setList] = useState([]);
  const [error, setError] = useState('');
  const load = () => api('/admin/campaigns').then(setList).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function decide(id, status) {
    setError('');
    try {
      await api(`/admin/campaigns/${id}`, { method: 'PATCH', body: { status } });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1>Campaign approval</h1>
      {error && <p className="error">{error}</p>}
      {list.length === 0 && <p>No campaigns yet.</p>}
      {list.map((c) => (
        <section className="card" key={c._id}>
          <span className="tag">{c.status}</span>
          <h3><Link to={`/campaigns/${c._id}`}>{c.title}</Link></h3>
          <p>{c.creator?.name} ({c.creator?.email}) · {c.category} · goal {money(c.goal)}</p>
          {c.status !== 'approved' && <button onClick={() => decide(c._id, 'approved')}>Approve</button>}
          {c.status !== 'rejected' && <button className="ghost" onClick={() => decide(c._id, 'rejected')}>Reject</button>}
        </section>
      ))}
    </>
  );
}
