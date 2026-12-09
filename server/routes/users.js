const express = require('express');
const store = require('../store');

const router = express.Router();

// Public list of doctors for the booking page.
router.get('/doctors', async (req, res) => {
  try {
    res.json(await store.getDoctors());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
