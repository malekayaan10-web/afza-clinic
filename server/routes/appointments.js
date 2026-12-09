const express = require('express');
const store = require('../store');
const { auth, requireRole } = require('../middleware/auth');
const { notifyUser } = require('../realtime');

const router = express.Router();

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
const CLINIC_ADDRESS = 'Afza Clinic, 12 Wellness Street, City';

// GET /api/appointments/slots?doctorId=&date=
// Returns time slots with availability for a doctor on a given date.
router.get('/slots', auth, async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    const all = await store.getAppointmentsForUser(doctorId, 'doctor');
    const taken = new Set(
      all
        .filter((a) => a.date === date && ['pending', 'accepted'].includes(a.status))
        .map((a) => a.time)
    );
    res.json(TIME_SLOTS.map((time) => ({ time, available: !taken.has(time) })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/appointments/time-slots (list of all possible slots)
router.get('/time-slots', auth, (req, res) => res.json(TIME_SLOTS));

// POST /api/appointments  (patient books a slot -> pending request)
router.post('/', auth, requireRole('patient'), async (req, res) => {
  try {
    const { doctorId, date, time, reason } = req.body;
    if (!doctorId || !date || !time) {
      return res.status(400).json({ message: 'Doctor, date and time are required.' });
    }
    if (!TIME_SLOTS.includes(time)) {
      return res.status(400).json({ message: 'Please choose a valid time slot.' });
    }

    const doctor = await store.getUserById(doctorId);
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    // Prevent double booking of the same slot (pending or accepted)
    const existing = await store.getAppointmentsForUser(doctorId, 'doctor');
    const clash = existing.find(
      (a) => a.date === date && a.time === time && ['pending', 'accepted'].includes(a.status)
    );
    if (clash) return res.status(409).json({ message: 'This slot was just taken. Please pick another time.' });

    const appt = await store.createAppointment({
      patient: req.user.id,
      doctor: String(doctor._id),
      date,
      time,
      reason: String(reason || '').trim(),
      status: 'pending',
    });

    // Notify the doctor in real time + persist notification
    const message = `${appt.patient.name} requested an appointment on ${date} at ${time}.`;
    const note = await store.createNotification({
      user: String(doctor._id),
      type: 'new_request',
      message,
      appointment: appt._id,
      read: false,
    });
    notifyUser(String(doctor._id), 'new_request', { appointment: appt, notification: note, message });

    res.status(201).json(appt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/appointments/mine
router.get('/mine', auth, async (req, res) => {
  try {
    const list = await store.getAppointmentsForUser(req.user.id, req.user.role);
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/appointments/upcoming (accepted appointments, public-ish for display)
router.get('/upcoming', auth, async (req, res) => {
  try {
    const list = await store.getUpcomingAppointments();
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/appointments/:id/status  (doctor accepts / rejects)
router.patch('/:id/status', auth, requireRole('doctor'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be accepted or rejected.' });
    }

    const appt = await store.getAppointmentById(req.params.id);
    if (!appt) return res.status(404).json({ message: 'Appointment not found.' });
    if (String(appt.doctor._id) !== String(req.user.id)) {
      return res.status(403).json({ message: 'This request is not assigned to you.' });
    }
    if (appt.status !== 'pending') {
      return res.status(400).json({ message: 'This request has already been handled.' });
    }

    // If accepting, double check the slot is still free
    if (status === 'accepted') {
      const all = await store.getAppointmentsForUser(req.user.id, 'doctor');
      const clash = all.find(
        (a) =>
          String(a._id) !== String(appt._id) &&
          a.date === appt.date &&
          a.time === appt.time &&
          ['pending', 'accepted'].includes(a.status)
      );
      if (clash) return res.status(409).json({ message: 'Another request already took this slot.' });
    }

    const updated = await store.updateAppointment(appt._id, { status });

    const message =
      status === 'accepted'
        ? `Confirmed! Please visit ${CLINIC_ADDRESS} on ${appt.date} at ${appt.time} to meet Dr. ${appt.doctor.name.replace(/^Dr\.\s*/, '')}.`
        : `Your appointment request for ${appt.date} at ${appt.time} was declined.`;

    const note = await store.createNotification({
      user: String(appt.patient._id),
      type: status,
      message,
      appointment: updated._id,
      read: false,
    });

    notifyUser(String(appt.patient._id), 'appointment_update', {
      appointment: updated,
      notification: note,
      message,
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/appointments/:id (cancel)
router.delete('/:id', auth, async (req, res) => {
  try {
    const appt = await store.getAppointmentById(req.params.id);
    if (!appt) return res.status(404).json({ message: 'Appointment not found.' });
    if (
      String(appt.patient._id) !== String(req.user.id) &&
      String(appt.doctor._id) !== String(req.user.id)
    ) {
      return res.status(403).json({ message: 'Not allowed.' });
    }
    await store.deleteAppointment(appt._id);
    res.json({ message: 'Appointment cancelled.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
