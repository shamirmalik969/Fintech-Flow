const express = require('express');
const router = express.Router();

let loans = [];
let loanIdCounter = 1;

// POST /api/loans/apply
router.post('/loans/apply', (req, res) => {
  const { applicant, amount, purpose, tenure, cnic, contact } = req.body;

  if (!applicant || !applicant.trim()) {
    return res.status(400).json({ error: 'applicant name is required' });
  }
  if (!cnic || !/^\d{5}-\d{7}-\d$/.test(cnic)) {
    return res.status(400).json({ error: 'Valid CNIC in format XXXXX-XXXXXXX-X is required' });
  }
  if (!contact || !contact.trim()) {
    return res.status(400).json({ error: 'contact number is required' });
  }
  if (amount === undefined || amount === null || typeof amount !== 'number') {
    return res.status(400).json({ error: 'amount must be a number' });
  }
  if (amount < 5000 || amount > 5000000) {
    return res.status(400).json({ error: 'amount must be between PKR 5,000 and PKR 5,000,000' });
  }
  const validPurposes = ['Business', 'Education', 'Medical', 'Personal'];
  if (!purpose || !validPurposes.includes(purpose)) {
    return res.status(400).json({ error: 'purpose must be one of: Business, Education, Medical, Personal' });
  }
  if (!tenure || typeof tenure !== 'number' || tenure < 3 || tenure > 60) {
    return res.status(400).json({ error: 'tenure must be between 3 and 60 months' });
  }

  const loan = {
    id: loanIdCounter++,
    applicant: applicant.trim(),
    cnic,
    contact: contact.trim(),
    amount,
    purpose,
    tenure,
    status: 'pending',
    appliedAt: new Date().toISOString()
  };

  loans.push(loan);
  res.status(201).json({ message: 'Loan application submitted', loan });
});

// GET /api/loans
router.get('/loans', (req, res) => {
  res.json(loans);
});

// PATCH /api/loans/:id/status
router.patch('/loans/:id/status', (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;

  const validStatuses = ['approved', 'rejected'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'status must be "approved" or "rejected"' });
  }

  const loan = loans.find(l => l.id === id);
  if (!loan) {
    return res.status(404).json({ error: `Loan with id ${id} not found` });
  }

  loan.status = status;
  res.json({ message: `Loan ${status} successfully`, loan });
});

module.exports = router;
