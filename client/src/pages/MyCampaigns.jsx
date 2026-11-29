import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, CATEGORIES } from '../api';
import Progress from '../Progress';

const empty = { title: '', description: '', goal: '', deadline: '', category: CATEGORIES[0] };

export default function MyCampaigns() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const load = () => api('/campaigns/mine').then(setList).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  async function run(action) {
    setError('');
    try {
      await action();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const reset = () => { setForm(empty); setEditing(null); };

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      await api(editing ? `/campaigns/${editing}` : '/campaigns', {
        method: editing ? 'PUT' : 'POST',
        body: { ...form, goal: Number(form.goal) }
      });
      reset();
    });
  };

  function edit(c) {
    setEditing(c._id);
    // en-CA gives YYYY-MM-DD, the format date inputs need
    const deadline = new Date(c.deadline).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    setForm({ title: c.title, description: c.description, goal: c.goal, deadline, category: c.category });
  }

  return (
    <>
      <form className="card narrow" onSubmit={submit}>
        <h2>{editing ? 'Edit campaign' : 'New campaign'}</h2>
        <input name="title" placeholder="Title" maxLength={100} value={form.title} onChange={set} required />
        <textarea name="description" placeholder="Description" maxLength={2000} rows={4} value={form.description} onChange={set} required />
        <input name="goal" type="number" min="100" placeholder="Goal in ₹" value={form.goal} onChange={set} required />
        <input name="deadline" type="date" value={form.deadline} onChange={set} required />
        <select name="category" value={form.category} onChange={set}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button>{editing ? 'Save and resubmit' : 'Submit for approval'}</button>
        {editing && <button type="button" className="ghost" onClick={reset}>Cancel</button>}
        {error && <p className="error">{error}</p>}
      </form>

      <h2>My campaigns</h2>
      {list.map((c) => (
        <section className="card" key={c._id}>
          <span className="tag">{c.status}</span>
          <h3><Link to={`/campaigns/${c._id}`}>{c.title}</Link></h3>
          <Progress raised={c.raised} goal={c.goal} />
          {c.status !== 'approved' && <button onClick={() => edit(c)}>Edit</button>}
          {c.raised === 0 && (
            <button className="ghost" onClick={() => window.confirm('Delete this campaign?') &&
              run(() => api(`/campaigns/${c._id}`, { method: 'DELETE' }))}>Delete</button>
          )}
        </section>
      ))}
    </>
  );
}
