import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'supporter' });
  const [error, setError] = useState('');
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      await signIn(mode, form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>{mode === 'login' ? 'Log in' : 'Create account'}</h2>
      {mode === 'register' && (
        <>
          <input name="name" placeholder="Name" value={form.name} onChange={set} required />
          <select name="role" value={form.role} onChange={set}>
            <option value="supporter">I want to support</option>
            <option value="creator">I want to create campaigns</option>
          </select>
        </>
      )}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={set} required />
      <input name="password" type="password" placeholder="Password" minLength={6} value={form.password} onChange={set} required />
      {error && <p className="error">{error}</p>}
      <button>Continue</button>
      <button type="button" className="ghost" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'New here? Register' : 'Have an account? Log in'}
      </button>
    </form>
  );
}
