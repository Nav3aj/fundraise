import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money, day, CATEGORIES } from '../api';
import Progress from '../Progress';

export default function Home() {
  const [campaigns, setCampaigns] = useState(null);
  const [stats, setStats] = useState(null);
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/campaigns?category=${category}`).then(setCampaigns).catch((e) => setError(e.message));
  }, [category]);
  useEffect(() => {
    api('/stats').then(setStats).catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <h1>Back an idea you believe in</h1>
      {error && <p className="error">{error}</p>}
      {stats && (
        <section className="card">
          <p><strong>{money(stats.raised)}</strong> raised by <strong>{stats.supporters}</strong> supporters</p>
          {stats.categories.map((c) => (
            <span className="tag" key={c._id}>{c._id}: {money(c.raised)}</span>
          ))}
        </section>
      )}
      <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
        <option value="">All categories</option>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      {!campaigns && !error && <p>Loading…</p>}
      {campaigns?.length === 0 && <p>No approved campaigns yet.</p>}
      <div className="grid">
        {campaigns?.map((c) => (
          <Link className="card" to={`/campaigns/${c._id}`} key={c._id}>
            <span className="tag">{c.category}</span>
            <h3>{c.title}</h3>
            <p>by {c.creator?.name} · ends {day(c.deadline)}</p>
            <Progress raised={c.raised} goal={c.goal} />
          </Link>
        ))}
      </div>
    </>
  );
}
