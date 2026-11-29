import { money } from './api';

export default function Progress({ raised, goal }) {
  const percent = Math.floor((raised / goal) * 100);
  return (
    <>
      <div className="bar"><div style={{ width: `${Math.min(percent, 100)}%` }} /></div>
      <p><strong>{money(raised)}</strong> of {money(goal)} ({percent}%)</p>
    </>
  );
}
