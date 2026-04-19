const express = require('express');
const router = express.Router();

// In-memory data
let wallet = {
  balance: 50000,
  currency: 'PKR',
  owner: 'Ali Hassan'
};

let transactions = [
  { id: 1, type: 'credit', amount: 50000, timestamp: new Date(Date.now() - 86400000).toISOString(), description: 'Initial deposit' }
];

let txIdCounter = 2;

// Validation middleware
function validateAmount(req, res, next) {
  const { amount } = req.body;
  if (amount === undefined || amount === null) {
    return res.status(400).json({ error: 'amount is required' });
  }
  if (typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'amount must be a positive number' });
  }
  next();
}

// GET /api/wallet
router.get('/wallet', (req, res) => {
  res.json(wallet);
});

// POST /api/wallet/deposit
router.post('/wallet/deposit', validateAmount, (req, res) => {
  const { amount } = req.body;
  wallet.balance += amount;

  const tx = {
    id: txIdCounter++,
    type: 'credit',
    amount,
    timestamp: new Date().toISOString(),
    description: `Deposit of PKR ${amount.toLocaleString()}`
  };
  transactions.unshift(tx);

  res.json({ message: 'Deposit successful', wallet, transaction: tx });
});

// POST /api/wallet/withdraw
router.post('/wallet/withdraw', validateAmount, (req, res) => {
  const { amount } = req.body;

  if (wallet.balance - amount < 0) {
    return res.status(400).json({ error: 'Insufficient funds' });
  }

  wallet.balance -= amount;

  const tx = {
    id: txIdCounter++,
    type: 'debit',
    amount,
    timestamp: new Date().toISOString(),
    description: `Withdrawal of PKR ${amount.toLocaleString()}`
  };
  transactions.unshift(tx);

  res.json({ message: 'Withdrawal successful', wallet, transaction: tx });
});

// GET /api/transactions
router.get('/transactions', (req, res) => {
  const { type } = req.query;
  let result = [...transactions];
  if (type) result = result.filter(t => t.type === type);
  res.json(result);
});

// GET /api/emi-calculator
router.get('/emi-calculator', (req, res) => {
  const { principal, annualRate, months } = req.query;

  if (!principal || !annualRate || !months) {
    return res.status(400).json({ error: 'principal, annualRate, and months are required' });
  }

  const P = parseFloat(principal);
  const r = parseFloat(annualRate) / 100 / 12;
  const n = parseInt(months);

  if (isNaN(P) || isNaN(r) || isNaN(n) || P <= 0 || r <= 0 || n <= 0) {
    return res.status(400).json({ error: 'Invalid parameters' });
  }

  const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPayable = emi * n;
  const totalInterest = totalPayable - P;

  res.json({
    emi: parseFloat(emi.toFixed(2)),
    totalPayable: parseFloat(totalPayable.toFixed(2)),
    totalInterest: parseFloat(totalInterest.toFixed(2))
  });
});

module.exports = router;
