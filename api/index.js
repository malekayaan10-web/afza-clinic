/**
 * Vercel Serverless Function entry point for the Afza Clinic API.
 * Wraps the same Express routers used by the local server (server/server.js),
 * so local and deployed behaviour stay identical. No WebSocket server here —
 * the live site uses fast HTTP polling for notifications.
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const store = require('../server/store');

const app = express();
app.use(cors());
app.use(express.json());

// Connect (and seed demo accounts) on cold starts before handling requests.
let ready;
app.use((req, res, next) => {
  if (!ready) ready = store.connectDB();
  Promise.resolve(ready).then(() => next()).catch(next);
});

const health = (req, res) => res.json({ ok: true, service: 'Afza Clinic API' });
app.get('/api/health', health);
app.get('/health', health);

// Mount each router with and without the /api prefix so the app works
// regardless of how the host rewrites the request path.
const routes = [
  ['/api/auth', require('../server/routes/auth')],
  ['/api/users', require('../server/routes/users')],
  ['/api/appointments', require('../server/routes/appointments')],
  ['/api/notifications', require('../server/routes/notifications')],
];
for (const [path, router] of routes) {
  app.use(path, router);
  app.use(path.replace('/api', ''), router);
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong.' });
});

module.exports = app;
