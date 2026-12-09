import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, CheckCircle2, ArrowRight, HeartPulse } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LogoMark } from '../components/Logo';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'doctor' ? '/doctor' : '/patient', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (email, password) => setForm({ email, password });

  return (
    <main className="auth-page">
      <section className="auth-pane form">
        <motion.div
          className="auth-form-wrap"
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        >
          <h1>Welcome back 👋</h1>
          <p className="sub">Log in to manage your appointments and consultations.</p>

          {error && <div className="error-box">{error}</div>}

          <form onSubmit={submit}>
            <div className="field">
              <label>Email address</label>
              <div className="input-wrap">
                <Mail size={17} />
                <input
                  className="input" type="email" required placeholder="you@example.com"
                  value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>
            <div className="field">
              <label>Password</label>
              <div className="input-wrap">
                <Lock size={17} />
                <input
                  className="input" type="password" required placeholder="••••••••"
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
            </div>
            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy ? 'Logging in…' : <>Log in <ArrowRight size={17} /></>}
            </button>
          </form>

          <div className="demo-box">
            <b>Try a demo account:</b><br />
            Doctor — <code>doctor@afzaclinic.com</code> / <code>doctor123</code>{' '}
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('doctor@afzaclinic.com', 'doctor123')}>Use</button><br />
            Patient — <code>patient@afzaclinic.com</code> / <code>patient123</code>{' '}
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => fillDemo('patient@afzaclinic.com', 'patient123')}>Use</button>
          </div>

          <p className="auth-switch">
            New here? <Link to="/register">Create an account</Link>
          </p>
        </motion.div>
      </section>

      <section className="auth-pane visual">
        <motion.div
          className="auth-visual-inner"
          initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}
        >
          <div className="big-logo"><LogoMark size={52} /></div>
          <h2>Afza Clinic</h2>
          <p>Care, connection and convenience — all in one place. Your next appointment is just a click away.</p>
          <ul className="auth-visual-list">
            <li><CheckCircle2 size={20} /> Real-time booking updates</li>
            <li><CheckCircle2 size={20} /> In-clinic care at your booked time</li>
            <li><CheckCircle2 size={20} /> Trusted, experienced doctors</li>
          </ul>
          <HeartPulse size={30} style={{ opacity: 0.35, marginTop: 34 }} />
        </motion.div>
      </section>
    </main>
  );
}
