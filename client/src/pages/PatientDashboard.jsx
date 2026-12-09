import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  CalendarDays, Clock3, MapPin, CalendarPlus, CheckCircle2, Hourglass,
  XCircle, Trash2, Stethoscope, ArrowRight,
} from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const TABS = ['all', 'pending', 'accepted', 'rejected'];

export default function PatientDashboard() {
  const { user } = useAuth();
  const { pushToast } = useSocket();
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/appointments/mine');
      setAppointments(data);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    window.addEventListener('afza:appointments-changed', load);
    return () => window.removeEventListener('afza:appointments-changed', load);
  }, [load]);

  const filtered = tab === 'all' ? appointments : appointments.filter((a) => a.status === tab);
  const counts = {
    all: appointments.length,
    pending: appointments.filter((a) => a.status === 'pending').length,
    accepted: appointments.filter((a) => a.status === 'accepted').length,
    rejected: appointments.filter((a) => a.status === 'rejected').length,
  };

  const cancel = async (id) => {
    try {
      await api.delete(`/appointments/${id}`);
      setAppointments((prev) => prev.filter((a) => String(a._id) !== String(id)));
      pushToast('Appointment cancelled.', 'info');
    } catch (err) {
      pushToast(err.message, 'error');
    }
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  return (
    <main className="dash-layout">
      <div className="container">
        <motion.div className="dash-top" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <div>
            <span className="eyebrow">Patient dashboard</span>
            <h1 style={{ marginTop: 12 }}>Hello, {user?.name?.split(' ')[0]} 👋</h1>
            <p>Track your appointment requests and see your confirmed clinic visits.</p>
          </div>
          <Link to="/book" className="btn btn-primary"><CalendarPlus size={17} /> Book new appointment</Link>
        </motion.div>

        <div className="stat-grid">
          <div className="stat-card"><span className="stat-icon"><CalendarDays size={22} /></span><div><small>Total requests</small><strong>{counts.all}</strong></div></div>
          <div className="stat-card"><span className="stat-icon"><Hourglass size={22} /></span><div><small>Pending</small><strong>{counts.pending}</strong></div></div>
          <div className="stat-card"><span className="stat-icon"><CheckCircle2 size={22} /></span><div><small>Confirmed</small><strong>{counts.accepted}</strong></div></div>
          <div className="stat-card"><span className="stat-icon"><XCircle size={22} /></span><div><small>Declined</small><strong>{counts.rejected}</strong></div></div>
        </div>

        <div className="tabs">
          {TABS.map((t) => (
            <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t[0].toUpperCase() + t.slice(1)} ({counts[t]})
            </button>
          ))}
        </div>

        <div className="appt-list">
          {filtered.length === 0 && (
            <div className="empty">
              <CalendarPlus size={48} />
              <h3>No appointments here yet</h3>
              <p style={{ marginBottom: 18 }}>Ready to see a doctor? Book your slot in a minute.</p>
              <Link to="/book" className="btn btn-primary btn-sm">Book an appointment <ArrowRight size={15} /></Link>
            </div>
          )}
          <AnimatePresence>
            {filtered.map((a) => (
              <motion.div
                className="appt-card" key={a._id}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
              >
                <div className="appt-main">
                  <span className="appt-av">{a.doctor?.name?.replace(/^Dr\.\s*/, '').split(' ').map((w) => w[0]).join('').slice(0, 2) || 'DR'}</span>
                  <div>
                    <b>{a.doctor?.name || 'Doctor'}</b>
                    <div className="appt-meta">
                      <span><Stethoscope size={13} /> {a.doctor?.specialty || 'Consultation'}</span>
                      <span><CalendarDays size={13} /> {a.date}</span>
                      <span><Clock3 size={13} /> {a.time}</span>
                    </div>
                    {a.reason && <div className="reason-box">“{a.reason}”</div>}
                    {a.status === 'accepted' && (
                      <div className="reason-box" style={{ background: '#ecfdf5', color: '#065f46' }}>
                        📍 Afza Clinic, 12 Wellness Street, City — please arrive a few minutes early.
                      </div>
                    )}
                  </div>
                </div>
                <div className="appt-actions">
                  <span className={`badge ${a.status}`}>{a.status}</span>
                  {a.status === 'accepted' && (
                    <span className="visit-chip">
                      <MapPin size={14} /> Visit clinic at {a.time}
                    </span>
                  )}
                  {['pending', 'accepted'].includes(a.status) && (
                    <button className="btn btn-ghost btn-sm" onClick={() => cancel(a._id)} title="Cancel appointment">
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
