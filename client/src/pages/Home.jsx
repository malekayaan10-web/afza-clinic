import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight, CalendarCheck2, MapPin, BellRing, ShieldCheck,
  Star, CheckCircle2, HeartPulse, Stethoscope, Sparkles, CalendarDays,
} from 'lucide-react';
import api from '../api';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };

const features = [
  {
    icon: <CalendarDays size={25} />,
    title: 'Easy slot booking',
    text: 'Pick a doctor, choose a time that suits you, and send a booking request in seconds.',
  },
  {
    icon: <BellRing size={25} />,
    title: 'Instant notifications',
    text: 'Doctors are alerted the moment you request. You get notified as soon as they accept.',
  },
  {
    icon: <MapPin size={25} />,
    title: 'Visit our clinic',
    text: 'Once confirmed, come to Afza Clinic at your booked date and time — no virtual calls needed.',
  },
];

const steps = [
  { title: 'Request a slot', text: 'Choose your doctor and a convenient date & time.' },
  { title: 'Doctor accepts', text: 'The doctor reviews your request and confirms it.' },
  { title: 'Visit & get care', text: 'Come to the clinic at your confirmed date and time.' },
];

const fallbackDoctors = [
  { name: 'Dr. Sarah Ahmed', specialty: 'Cardiologist', _id: 'demo1' },
  { name: 'Dr. Michael Chen', specialty: 'General Physician', _id: 'demo2' },
  { name: 'Dr. Aisha Khan', specialty: 'Dermatologist', _id: 'demo3' },
];

export default function Home() {
  const [doctors, setDoctors] = useState(fallbackDoctors);

  useEffect(() => {
    api.get('/users/doctors').then((res) => {
      if (res.data.length) setDoctors(res.data.slice(0, 3));
    }).catch(() => {});
  }, []);

  return (
    <main>
      {/* ------------------------------- HERO ------------------------------- */}
      <section className="hero">
        <div className="blob one float-anim" />
        <div className="blob two float-anim delay" />
        <div className="container hero-grid">
          <motion.div initial="hidden" animate="show" variants={stagger}>
            <motion.span variants={fadeUp} className="eyebrow">
              <Sparkles size={14} /> Trusted care, closer to you
            </motion.span>
            <motion.h1 variants={fadeUp}>
              Your health, <span className="gradient-text">our priority.</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="lead">
              Book an appointment with experienced doctors at Afza Clinic. Request a slot,
              get confirmed in real time, and visit our clinic at your scheduled time — all from one place.
            </motion.p>
            <motion.div variants={fadeUp} className="hero-actions">
              <Link to="/register" className="btn btn-primary">
                Book an appointment <ArrowRight size={18} />
              </Link>
              <a href="#how-it-works" className="btn btn-outline">See how it works</a>
            </motion.div>
            <motion.div variants={fadeUp} className="hero-trust">
              <div className="trust-item">
                <div className="avatars">
                  <span>SA</span><span>MC</span><span>AK</span>
                </div>
                <span>2,000+ happy patients</span>
              </div>
              <div className="trust-item">
                <span className="trust-icon"><Star size={17} fill="#f59e0b" color="#f59e0b" /></span>
                <span>4.9 / 5 patient rating</span>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, scale: 0.9, rotate: -3 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.15 }}
          >
            <div className="dashboard-mock float-anim">
              <div className="mock-top">
                <div className="mock-dot-row"><i className="mock-dot" /><i className="mock-dot" /><i className="mock-dot" /></div>
                <span className="mock-title">afzaclinic.com / appointments</span>
              </div>
              <div className="mock-card">
                <small>UPCOMING APPOINTMENT</small>
                <strong>Cardiology Consultation</strong>
                <span style={{ fontSize: 12 }}>Tomorrow · 10:30 AM · At the clinic</span>
              </div>
              <div className="mock-row">
                <div className="mock-person">
                  <span className="mock-av">SA</span>
                  <span><b>Dr. Sarah Ahmed</b><small>Cardiologist</small></span>
                </div>
                <span className="mock-badge">Confirmed</span>
              </div>
              <div className="mock-row">
                <div className="mock-person">
                  <span className="mock-av">JP</span>
                  <span><b>John Patient</b><small>Requested 09:00</small></span>
                </div>
                <span className="mock-badge pending">Pending</span>
              </div>
            </div>
            <motion.div
              className="float-chip top"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span className="dot" /> New request received
            </motion.div>
            <motion.div
              className="float-chip bottom"
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <CheckCircle2 size={17} /> Appointment confirmed
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ------------------------------ FEATURES ----------------------------- */}
      <section className="section features" id="features">
        <div className="container">
          <motion.div className="center" initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger}>
            <motion.span variants={fadeUp} className="eyebrow"><HeartPulse size={14} /> Why Afza Clinic</motion.span>
            <motion.h2 variants={fadeUp} className="section-title">Healthcare that fits your schedule</motion.h2>
            <motion.p variants={fadeUp} className="section-sub">
              From the first request to the final consultation, every step is designed to be
              simple, transparent and stress-free.
            </motion.p>
          </motion.div>
          <motion.div className="feature-grid" initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger}>
            {features.map((f) => (
              <motion.div className="feature-card" variants={fadeUp} key={f.title} whileHover={{ y: -8 }}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ----------------------------- HOW IT WORKS -------------------------- */}
      <section className="section steps" id="how-it-works">
        <div className="container">
          <motion.div className="center" initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger}>
            <motion.span variants={fadeUp} className="eyebrow"><Stethoscope size={14} /> Three simple steps</motion.span>
            <motion.h2 variants={fadeUp} className="section-title">Book in minutes, not hours</motion.h2>
          </motion.div>
          <div className="step-grid" style={{ position: 'relative' }}>
            <div className="step-line" />
            {steps.map((s, i) => (
              <motion.div
                className="step-card" key={s.title}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.15 }}
              >
                <div className="step-num">{String(i + 1).padStart(2, '0')}</div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- DOCTORS ----------------------------- */}
      <section className="section doctors" id="doctors">
        <div className="container">
          <motion.div className="center" initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger}>
            <motion.span variants={fadeUp} className="eyebrow"><ShieldCheck size={14} /> Meet our experts</motion.span>
            <motion.h2 variants={fadeUp} className="section-title">Doctors you can count on</motion.h2>
            <motion.p variants={fadeUp} className="section-sub">
              Experienced, compassionate professionals ready to care for you at our clinic.
            </motion.p>
          </motion.div>
          <motion.div className="doctor-grid" initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger}>
            {doctors.map((d) => (
              <motion.div className="doctor-card" variants={fadeUp} key={d._id} whileHover={{ y: -6 }}>
                <div className="doctor-av">{d.name?.replace(/^Dr\.\s*/, '').split(' ').map((w) => w[0]).join('').slice(0, 2)}</div>
                <h3>{d.name}</h3>
                <div className="doctor-specialty">{d.specialty || 'General Physician'}</div>
                <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 18 }}>
                  Available for clinic consultations
                </p>
                <Link to="/register" className="btn btn-ghost btn-sm">Book a slot</Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* --------------------------------- CTA ------------------------------- */}
      <section className="cta-band">
        <div className="container">
          <motion.div
            className="cta-inner"
            initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}
          >
            <h2>Ready to see a doctor?</h2>
            <p>Book your slot today and get a confirmation in real time. Your health can't wait.</p>
            <Link to="/register" className="btn btn-white">
              <CalendarCheck2 size={18} /> Get started — it's free
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
