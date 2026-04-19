# FintechFlow — Personal Finance & Loan Manager

A full-stack fintech web application built with React.js (frontend) and Node.js/Express.js (backend).

**Student Name:** ______________________________
**Roll No:** ______________________________

---

## Features

- 💰 Digital Wallet (deposit/withdraw with animated balance)
- 📋 Transaction History (filterable, searchable)
- 📝 Micro-Loan Applications (3-step form with CNIC validation)
- 🏦 Loan Status Management (flip cards, approve/reject)
- 🧮 EMI Calculator (server-side, amortization table)
- 🌙 Dark/Light theme (persisted in localStorage)
- 📱 Fully responsive (mobile/tablet/desktop)

---

## How to Run Locally

### Backend
```bash
cd backend
npm install
npm start
# Runs on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
# Create .env file with:
# VITE_API_URL=http://localhost:5000
npm run dev
# Runs on http://localhost:5173
```

---

## API Endpoint Table

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/wallet | Get wallet info |
| POST | /api/wallet/deposit | Deposit amount |
| POST | /api/wallet/withdraw | Withdraw amount |
| GET | /api/transactions | Get all transactions (filter: ?type=credit/debit) |
| GET | /api/emi-calculator | Calculate EMI (?principal=&annualRate=&months=) |
| POST | /api/loans/apply | Submit loan application |
| GET | /api/loans | Get all loan applications |
| PATCH | /api/loans/:id/status | Update loan status (approved/rejected) |

---

## Deployment

- **Frontend:** Vercel — connect GitHub repo, set `VITE_API_URL` environment variable to backend URL
- **Backend:** Render — connect GitHub repo, set start command to `node server.js`

### Live URLs
- Frontend: ___________________________
- Backend: ___________________________
