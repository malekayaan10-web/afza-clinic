const express = require('express');
const store = require('../store');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const [list, unread] = await Promise.all([
      store.getNotifications(req.user.id),
      store.getUnreadCount(req.user.id),
    ]);
    res.json({ notifications: list, unread });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/read-all', auth, async (req, res) => {
  await store.markAllNotificationsRead(req.user.id);
  res.json({ message: 'All notifications marked as read.' });
});

router.patch('/:id/read', auth, async (req, res) => {
  const note = await store.markNotificationRead(req.params.id, req.user.id);
  if (!note) return res.status(404).json({ message: 'Notification not found.' });
  res.json(note);
});

module.exports = router;
