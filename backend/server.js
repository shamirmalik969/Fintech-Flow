const express = require('express');
const cors = require('cors');
const walletRoutes = require('./routes/wallet');
const loanRoutes = require('./routes/loans');

const app = express();

app.use(cors());
app.use(express.json());

// Request logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use('/api', walletRoutes);
app.use('/api', loanRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'FintechFlow API is running' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`FintechFlow API running on port ${PORT}`);
});
