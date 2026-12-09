import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Stethoscope, CheckCircle2, ArrowRight, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LogoMark } from '../components/Logo';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient', specialty: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await register(form);
      navigate(user.role === 'doctor' ? '/doctor' : '/patient', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-pane form">
        <motion.div
          className="auth-form-wrap"
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        >
          <h1>Create your account</h1>
          <p className="sub">Join Afza Clinic in a few seconds. It's free.</p>

          {error && <div className="error-box">{error}</div>}

          <form onSubmit={submit}>
            <div className="role-toggle">
              <button
                type="button"
                className={`role-option ${form.role === 'patient' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, role: 'patient' })}
              >
                <UserRound size={22} /> I'm a patient
              </button>
              <button
                type="button"
                className={`role-option ${form.role === 'doctor' ? 'active' : ''}`}
                onClick={() => setForm({ ...form, role: 'doctor' })}
              >
                <Stethoscope size={22} /> I'm a doctor
              </button>
            </div>

            <div className="field">
              <label>Full name</label>
              <div className="input-wrap">
                <User size={17} />
                <input
                  className="input" required placeholder="e.g. Jane Doe"
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
            </div>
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
            {form.role === 'doctor' && (
              <motion.div className="field" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <label>Specialty</label>
                <div className="input-wrap">
                  <Stethoscope size={17} />
                  <input
                    className="input" placeholder="e.g. Cardiologist"
                    value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  />
                </div>
              </motion.div>
            )}
            <div className="field">
              <label>Password</label>
              <div className="input-wrap">
                <Lock size={17} />
                <input
                  className="input" type="password" required minLength={6} placeholder="At least 6 characters"
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
            </div>
            <button className="btn btn-primary btn-block" disabled={busy}>
              {busy ? 'Creating account…' : <>Create account <ArrowRight size={17} /></>}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </motion.div>
      </section>

      <section className="auth-pane visual">
        <motion.div
          className="auth-visual-inner"
          initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}
        >
          <div className="big-logo"><LogoMark size={52} /></div>
          <h2>Care starts here</h2>
          <p>Sign up as a patient to request appointments, or as a doctor to receive and confirm requests in real time.</p>
          <ul className="auth-visual-list">
            <li><CheckCircle2 size={20} /> Book slots that fit your day</li>
            <li><CheckCircle2 size={20} /> Get notified the moment it's confirmed</li>
            <li><CheckCircle2 size={20} /> Visit the clinic at your confirmed time</li>
          </ul>
        </motion.div>
      </section>
    </main>
  );
}
