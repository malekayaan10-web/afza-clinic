/**
 * store.js - Data layer for Afza Clinic.
 *
 * Uses MongoDB (via Mongoose) when MONGO_URI is set in .env.
 * Otherwise falls back to an in-memory store so the app works
 * immediately without installing MongoDB. Data resets on restart
 * in fallback mode.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const USE_MONGO = Boolean(process.env.MONGO_URI);

/* ----------------------------- Mongoose schemas ----------------------------- */

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['patient', 'doctor'], required: true },
    specialty: { type: String, default: '' },
    avatar: { type: String, default: '' },
  },
  { timestamps: true }
);

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    reason: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled', 'completed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, required: true },
    message: { type: String, required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', default: null },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
const Appointment = mongoose.model('Appointment', appointmentSchema);
const Notification = mongoose.model('Notification', notificationSchema);

/* ------------------------------- Memory store ------------------------------- */

const memory = { users: [], appointments: [], notifications: [] };
let idCounter = 1;
const nextId = () => `mem_${idCounter++}`;

/* ------------------------------- Connection -------------------------------- */

let connecting = null;

async function connectDB() {
  if (!connecting) connecting = doConnect();
  return connecting;
}

async function doConnect() {
  if (!USE_MONGO) {
    console.log('ℹ️  No MONGO_URI found — using in-memory store (data resets on restart).');
    await seedDemoAccounts();
    return;
  }
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');
    await seedDemoAccounts();
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    throw err;
  }
}

/* -------------------------- Demo accounts seeding --------------------------- */

async function seedDemoAccounts() {
  const existing = await getUserByEmail('doctor@afzaclinic.com');
  if (existing) return;

  const doctorHash = await bcrypt.hash('doctor123', 10);
  const patientHash = await bcrypt.hash('patient123', 10);

  await createUser({
    name: 'Dr. Sarah Ahmed',
    email: 'doctor@afzaclinic.com',
    password: doctorHash,
    role: 'doctor',
    specialty: 'Cardiologist',
  });
  await createUser({
    name: 'John Patient',
    email: 'patient@afzaclinic.com',
    password: patientHash,
    role: 'patient',
  });
  console.log('🌱 Demo accounts created: doctor@afzaclinic.com / patient@afzaclinic.com');
}

/* --------------------------------- Helpers --------------------------------- */

const id = (v) => (v ? String(v) : '');
const clean = (doc) => {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  obj._id = id(obj._id);
  return obj;
};

/* --------------------------------- Users ----------------------------------- */

async function createUser(data) {
  if (USE_MONGO) return clean(await User.create(data));
  const user = {
    _id: nextId(),
    ...data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  memory.users.push(user);
  return clean(user);
}

async function getUserByEmail(email) {
  if (USE_MONGO) return clean(await User.findOne({ email: String(email).toLowerCase() }));
  return clean(memory.users.find((u) => u.email === String(email).toLowerCase()));
}

async function getUserById(userId) {
  if (USE_MONGO) {
    if (!mongoose.Types.ObjectId.isValid(userId)) return null;
    return clean(await User.findById(userId));
  }
  return clean(memory.users.find((u) => String(u._id) === String(userId)));
}

async function getDoctors() {
  if (USE_MONGO) {
    const docs = await User.find({ role: 'doctor' }).select('-password').lean();
    return docs.map(clean);
  }
  return memory.users
    .filter((u) => u.role === 'doctor')
    .map((u) => {
      const { password, ...rest } = u;
      return clean(rest);
    });
}

/* ----------------------------- Appointments -------------------------------- */

async function createAppointment(data) {
  if (USE_MONGO) {
    const appt = await Appointment.create(data);
    return hydrateAppointment(clean(appt));
  }
  const appt = {
    _id: nextId(),
    ...data,
    status: data.status || 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  memory.appointments.push(appt);
  return hydrateAppointment(clean(appt));
}

async function hydrateAppointment(appt) {
  if (!appt) return null;
  const patient = await getUserById(appt.patient);
  const doctor = await getUserById(appt.doctor);
  const strip = (u) => {
    if (!u) return null;
    const { password, ...rest } = u;
    return rest;
  };
  return {
    ...appt,
    patient: strip(patient),
    doctor: strip(doctor),
  };
}

async function getAppointmentById(apptId) {
  let appt;
  if (USE_MONGO) {
    if (!mongoose.Types.ObjectId.isValid(apptId)) return null;
    appt = clean(await Appointment.findById(apptId).lean());
  } else {
    appt = clean(memory.appointments.find((a) => String(a._id) === String(apptId)));
  }
  return hydrateAppointment(appt);
}

async function getAppointmentsForUser(userId, role) {
  const field = role === 'doctor' ? 'doctor' : 'patient';
  let list;
  if (USE_MONGO) {
    list = await Appointment.find({ [field]: userId }).sort({ createdAt: -1 }).lean();
  } else {
    list = memory.appointments
      .filter((a) => String(a[field]) === String(userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
  list = list.map(clean);
  return Promise.all(list.map(hydrateAppointment));
}

async function getUpcomingAppointments() {
  let list;
  if (USE_MONGO) {
    list = await Appointment.find({ status: 'accepted' }).sort({ date: 1, time: 1 }).lean();
  } else {
    list = memory.appointments.filter((a) => a.status === 'accepted');
  }
  return Promise.all(list.map(clean).map(hydrateAppointment));
}

async function updateAppointment(apptId, updates) {
  if (USE_MONGO) {
    const appt = await Appointment.findByIdAndUpdate(apptId, updates, { new: true }).lean();
    return hydrateAppointment(clean(appt));
  }
  const appt = memory.appointments.find((a) => String(a._id) === String(apptId));
  if (!appt) return null;
  Object.assign(appt, updates, { updatedAt: new Date().toISOString() });
  return hydrateAppointment(clean(appt));
}

async function deleteAppointment(apptId) {
  if (USE_MONGO) {
    await Appointment.findByIdAndDelete(apptId);
    return;
  }
  memory.appointments = memory.appointments.filter((a) => String(a._id) !== String(apptId));
}

/* ------------------------------ Notifications ------------------------------- */

async function createNotification(data) {
  if (USE_MONGO) return clean(await Notification.create(data));
  const note = {
    _id: nextId(),
    ...data,
    read: data.read || false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  memory.notifications.push(note);
  return clean(note);
}

async function getNotifications(userId) {
  let list;
  if (USE_MONGO) {
    list = await Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(50).lean();
  } else {
    list = memory.notifications
      .filter((n) => String(n.user) === String(userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 50);
  }
  return list.map(clean);
}

async function markNotificationRead(noteId, userId) {
  if (USE_MONGO) {
    return clean(
      await Notification.findOneAndUpdate({ _id: noteId, user: userId }, { read: true }, { new: true }).lean()
    );
  }
  const note = memory.notifications.find(
    (n) => String(n._id) === String(noteId) && String(n.user) === String(userId)
  );
  if (note) note.read = true;
  return clean(note);
}

async function markAllNotificationsRead(userId) {
  if (USE_MONGO) {
    await Notification.updateMany({ user: userId }, { read: true });
    return;
  }
  memory.notifications.forEach((n) => {
    if (String(n.user) === String(userId)) n.read = true;
  });
}

async function getUnreadCount(userId) {
  if (USE_MONGO) return Notification.countDocuments({ user: userId, read: false });
  return memory.notifications.filter((n) => String(n.user) === String(userId) && !n.read).length;
}

module.exports = {
  connectDB,
  createUser,
  getUserByEmail,
  getUserById,
  getDoctors,
  createAppointment,
  getAppointmentById,
  getAppointmentsForUser,
  getUpcomingAppointments,
  updateAppointment,
  deleteAppointment,
  createNotification,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getUnreadCount,
  USE_MONGO,
};
