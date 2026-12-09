import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CalendarDays, Stethoscope, Info, CheckCircle2, ArrowRight, MapPin } from 'lucide-react';
import api from '../api';

const today = () => new Date().toISOString().slice(0, 10);

export default function BookAppointment() {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(today());
  const [slots, setSlots] = useState([]);
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    api.get('/users/doctors').then((res) => {
      setDoctors(res.data);
      if (res.data.length) setDoctorId(String(res.data[0]._id));
    }).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (!doctorId || !date) return;
    setTime('');
    api.get('/appointments/slots', { params: { doctorId, date } })
      .then((res) => setSlots(res.data))
      .catch(() => setSlots([]));
  }, [doctorId, date]);

  const selectedDoctor = doctors.find((d) => String(d._id) === String(doctorId));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!doctorId || !date || !time) {
      setError('Please choose a doctor, date and time slot.');
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post('/appointments', { doctorId, date, time, reason });
      setSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (success) {
    return (
      <main className="container">
        <motion.div className="panel success-card" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <motion.div
            className="success-icon"
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.15 }}
          >
            <CheckCircle2 size={46} />
          </motion.div>
          <h1 style={{ marginBottom: 10 }}>Request sent! 🎉</h1>
          <p style={{ color: 'var(--muted)', lineHeight: 1.7, marginBottom: 24 }}>
            Your appointment request for <b>{success.date}</b> at <b>{success.time}</b> has been
            sent to the doctor. You'll be notified as soon as they respond.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/patient" className="btn btn-primary">View my appointments <ArrowRight size={17} /></Link>
            <button className="btn btn-outline" onClick={() => { setSuccess(null); setTime(''); setReason(''); }}>
              Book another
            </button>
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main>
      <div className="container page-head">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
          <span className="eyebrow"><CalendarDays size={14} /> New appointment</span>
          <h1 style={{ marginTop: 16 }}>Book your slot</h1>
          <p>Choose a doctor and a time that works for you. We'll notify you when it's accepted.</p>
        </motion.div>
      </div>

      <form className="container booking-layout" onSubmit={submit}>
        <div>
          {error && <div className="error-box">{error}</div>}

          <motion.div className="panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="panel-head">
              <span className="step-badge">1</span>
              <div><h2>Choose your doctor</h2><p>Select a specialist for your consultation</p></div>
            </div>
            {doctors.length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>No doctors available yet. Ask a doctor to register.</p>
            ) : (
              <div className="doctor-pick-grid">
                {doctors.map((d) => (
                  <button
                    type="button" key={d._id}
                    className={`doctor-pick ${String(d._id) === String(doctorId) ? 'selected' : ''}`}
                    onClick={() => setDoctorId(String(d._id))}
                  >
                    <span className="doc-av">{d.name?.replace(/^Dr\.\s*/, '').split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
                    <span><b>{d.name}</b><small>{d.specialty || 'General Physician'}</small></span>
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div className="panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="panel-head">
              <span className="step-badge">2</span>
              <div><h2>Pick a date & time</h2><p>Available consultation slots</p></div>
            </div>
            <div className="field">
              <label>Preferred date</label>
              <div className="input-wrap">
                <CalendarDays size={17} />
                <input
                  className="input date-input" type="date" min={today()}
                  value={date} onChange={(e) => setDate(e.target.value)} required
                />
              </div>
            </div>
            <label style={{ display: 'block', fontSize: 13.5, fontWeight: 700, margin: '18px 0 10px' }}>
              Available time slots
            </label>
            <div className="slot-grid">
              {slots.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 14 }}>Loading slots…</p>}
              {slots.map((s) => (
                <button
                  type="button" key={s.time} className={`slot ${time === s.time ? 'selected' : ''}`}
                  disabled={!s.available} onClick={() => setTime(s.time)}
                >
                  {s.time}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div className="panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="panel-head">
              <span className="step-badge">3</span>
              <div><h2>Tell us a little more</h2><p>Optional — helps your doctor prepare</p></div>
            </div>
            <div className="field">
              <label>Reason for visit</label>
              <textarea
                className="textarea" placeholder="Briefly describe what you'd like to discuss…"
                value={reason} onChange={(e) => setReason(e.target.value)}
              />
            </div>
            <button className="btn btn-primary btn-block" disabled={busy || !time}>
              {busy ? 'Sending request…' : <>Send booking request <ArrowRight size={17} /></>}
            </button>
          </motion.div>
        </div>

        <motion.aside className="panel side-card" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}>
          <div className="panel-head">
            <Stethoscope size={20} color="var(--blue-600)" />
            <div><h2 style={{ fontSize: 17 }}>Your summary</h2></div>
          </div>
          <div className="summary-row"><span>Doctor</span><b>{selectedDoctor?.name || <em className="summary-empty">Not selected</em>}</b></div>
          <div className="summary-row"><span>Specialty</span><b>{selectedDoctor?.specialty || '—'}</b></div>
          <div className="summary-row"><span>Date</span><b>{date || '—'}</b></div>
          <div className="summary-row"><span>Time</span><b>{time || <em className="summary-empty">Not selected</em>}</b></div>
          <div className="summary-row"><span>Status</span><b style={{ color: 'var(--amber)' }}>Awaiting doctor</b></div>
          <div className="info-note">
            <Info size={16} />
            <span>Once the doctor accepts your request, we'll notify you instantly. Please visit the clinic at your confirmed date and time.</span>
          </div>
          <div className="info-note" style={{ background: '#f0fdfa' }}>
            <MapPin size={16} />
            <span style={{ color: '#115e59' }}>Location: Afza Clinic, 12 Wellness Street, City. Please arrive a few minutes early.</span>
          </div>
        </motion.aside>
      </form>
    </main>
  );
}
