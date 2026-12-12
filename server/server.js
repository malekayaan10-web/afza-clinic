require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const store = require('./store');
const { initIO } = require('./realtime');

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'Afza Clinic API' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/notifications', require('./routes/notifications'));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Something went wrong.' });
});

const PORT = process.env.PORT || 5000;

initIO(server);

store.connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`🚀 Afza Clinic server running on http://localhost:${PORT}`);
    console.log(`   Mode: ${store.USE_MONGO ? 'MongoDB' : 'In-memory (demo)'}`);
  });
}).catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
