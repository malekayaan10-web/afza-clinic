import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays, Clock3, MapPin, CheckCircle2, Hourglass, XCircle,
  Check, X, Stethoscope, Inbox,
} from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const TABS = ['pending', 'accepted', 'all', 'rejected'];

export default function DoctorDashboard() {
  const { user } = useAuth();
  const { pushToast } = useSocket();
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(null);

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

  const respond = async (id, status) => {
    setActing(id);
    try {
      const { data } = await api.patch(`/appointments/${id}/status`, { status });
      setAppointments((prev) => prev.map((a) => (String(a._id) === String(id) ? data : a)));
      pushToast(
        status === 'accepted' ? 'Appointment accepted. The patient has been notified.' : 'Request declined.',
        status === 'accepted' ? 'success' : 'error'
      );
    } catch (err) {
      pushToast(err.message, 'error');
    } finally {
      setActing(null);
    }
  };

  const filtered = tab === 'all' ? appointments : appointments.filter((a) => a.status === tab);
  const counts = {
    all: appointments.length,
    pending: appointments.filter((a) => a.status === 'pending').length,
    accepted: appointments.filter((a) => a.status === 'accepted').length,
    rejected: appointments.filter((a) => a.status === 'rejected').length,
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  return (
    <main className="dash-layout">
      <div className="container">
        <motion.div className="dash-top" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <div>
            <span className="eyebrow">Doctor dashboard</span>
            <h1 style={{ marginTop: 12 }}>Good to see you, {user?.name} 👋</h1>
            <p>Review incoming requests and confirm your consultations.</p>
          </div>
          <div className="user-chip" style={{ background: '#fff', padding: '10px 16px', borderRadius: 12, border: '1px solid var(--line)' }}>
            <span className="stat-icon"><Stethoscope size={20} /></span>
            <span>{user?.specialty || 'General Physician'}</span>
          </div>
        </motion.div>

        <div className="stat-grid">
          <div className="stat-card"><span className="stat-icon"><Inbox size={22} /></span><div><small>Total requests</small><strong>{counts.all}</strong></div></div>
          <div className="stat-card"><span className="stat-icon"><Hourglass size={22} /></span><div><small>Needs action</small><strong>{counts.pending}</strong></div></div>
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
              <Inbox size={48} />
              <h3>Nothing here right now</h3>
              <p>New patient requests will appear here in real time.</p>
            </div>
          )}
          <AnimatePresence>
            {filtered.map((a) => (
              <motion.div
                className="appt-card" key={a._id}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
              >
                <div className="appt-main">
                  <span className="appt-av">{a.patient?.name?.split(' ').map((w) => w[0]).join('').slice(0, 2) || 'PT'}</span>
                  <div>
                    <b>{a.patient?.name || 'Patient'}</b>
                    <div className="appt-meta">
                      <span><CalendarDays size={13} /> {a.date}</span>
                      <span><Clock3 size={13} /> {a.time}</span>
                      <span><Stethoscope size={13} /> {a.patient?.email}</span>
                    </div>
                    {a.reason && <div className="reason-box">“{a.reason}”</div>}
                  </div>
                </div>
                <div className="appt-actions">
                  <span className={`badge ${a.status}`}>{a.status}</span>
                  {a.status === 'pending' && (
                    <>
                      <button
                        className="btn btn-success btn-sm" disabled={acting === a._id}
                        onClick={() => respond(a._id, 'accepted')}
                      >
                        <Check size={15} /> {acting === a._id ? 'Working…' : 'Accept'}
                      </button>
                      <button
                        className="btn btn-danger btn-sm" disabled={acting === a._id}
                        onClick={() => respond(a._id, 'rejected')}
                      >
                        <X size={15} /> Decline
                      </button>
                    </>
                  )}
                  {a.status === 'accepted' && (
                    <span className="visit-chip">
                      <MapPin size={14} /> Clinic visit · {a.time}
                    </span>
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
