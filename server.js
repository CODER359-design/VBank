const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const path = require('path');
const db = require('./db/database');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve static frontend in production
app.use(express.static(path.join(__dirname, 'client', 'dist')));

// API Routes (loaded after DB init)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/accounts', require('./routes/accounts'));
app.use('/api/transfers', require('./routes/transfers'));
app.use('/api/loans', require('./routes/loans'));
app.use('/api/deposits', require('./routes/deposits'));
app.use('/api/admin', require('./routes/admin'));

// Accrue interest every hour
cron.schedule('0 * * * *', () => {
  console.log('Accruing interest...');
  const { accrueInterest } = require('./services/interestService');
  accrueInterest();
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'dist', 'index.html'));
});

// Initialize DB then start server
db.init().then(() => {
  app.listen(PORT, () => {
    console.log(`Virtual Bank server running on port ${PORT}`);
    console.log(`http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
