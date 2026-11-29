import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { api, money, day } from '../api';
import { useAuth } from '../AuthContext';
import Progress from '../Progress';

export default function Campaign() {
  const { id } = useParams();
  const { user } = useAuth();
  const [campaign, setCampaign] = useState(null);
  const [pledges, setPledges] = useState([]);
  const [form, setForm] = useState({ amount: '', method: 'upi', simulateFailure: false });
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const load = () =>
      Promise.all([api(`/campaigns/${id}`), api(`/campaigns/${id}/pledges`)])
        .then(([c, p]) => { setCampaign(c); setPledges(p); })
        .catch((e) => setMessage({ error: true, text: e.message }));

    const socket = io(); // same origin, so it works locally and when deployed
    // Join on every (re)connect and reload, so nothing is missed while offline
    socket.on('connect', () => { socket.emit('watch', id); load(); });
    socket.on('pledge', load);
    load();
    return () => socket.disconnect();
  }, [id]);

  async function pledge(e) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const result = await api(`/campaigns/${id}/pledges`, {
        method: 'POST',
        body: { ...form, amount: Number(form.amount) }
      });
      setCampaign((c) => ({ ...c, raised: result.raised, supporters: result.supporters }));
      setForm({ ...form, amount: '' });
      setMessage({ text: `Thank you! Mock transaction ${result.transactionId.slice(0, 13)}` });
    } catch (err) {
      setMessage({ error: true, text: err.message });
    }
    setBusy(false);
  }

  if (!campaign) return <p className={message ? 'error' : ''}>{message?.text || 'Loading…'}</p>;
  const ended = new Date(campaign.deadline) < new Date();

  return (
    <>
      <span className="tag">{campaign.category}</span>
      <h1>{campaign.title}</h1>
      <p>by {campaign.creator.name} · {ended ? 'ended' : 'ends'} {day(campaign.deadline)}</p>
      <section className="card">
        <Progress raised={campaign.raised} goal={campaign.goal} />
        <p>{campaign.supporters} supporter(s)</p>
      </section>
      <p>{campaign.description}</p>

      {campaign.status !== 'approved' && <p className="error">This campaign is {campaign.status}.</p>}
      {campaign.status === 'approved' && !ended && user?.role === 'supporter' && (
        <form className="card narrow" onSubmit={pledge}>
          <h3>Pledge (demo, no real money)</h3>
          <input type="number" min="10" max="1000000" step="1" placeholder="Amount in ₹" required
            value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
            <option value="upi">Mock UPI</option>
            <option value="card">Mock card</option>
            <option value="wallet">Mock wallet</option>
          </select>
          <label>
            <input type="checkbox" checked={form.simulateFailure}
              onChange={(e) => setForm({ ...form, simulateFailure: e.target.checked })} /> Simulate a failed payment
          </label>
          <button disabled={busy}>{busy ? 'Processing…' : 'Pledge'}</button>
        </form>
      )}
      {!user && !ended && <p>Log in as a supporter to pledge.</p>}
      {message && <p className={message.error ? 'error' : 'success'}>{message.text}</p>}

      <h3>Recent pledges</h3>
      {pledges.length === 0 && <p>No pledges yet.</p>}
      <ul>
        {pledges.map((p) => <li key={p._id}>{p.supporter?.name} pledged {money(p.amount)}</li>)}
      </ul>
    </>
  );
}
