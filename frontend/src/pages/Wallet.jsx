import React, { useState, useEffect } from 'react';
import { useCountUp } from '../hooks/useCountUp';
import { useToast } from '../context/ToastContext';
import { apiFetch } from '../utils/api';
import { formatPKR } from '../utils/format';
import { SkeletonCard } from '../components/Skeleton';

export default function Wallet() {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [pulse, setPulse] = useState('');
  const { addToast } = useToast();
  const displayBalance = useCountUp(wallet?.balance || 0);

  useEffect(() => {
    apiFetch('/api/wallet')
      .then(setWallet)
      .finally(() => setLoading(false));
  }, []);

  async function handleDeposit(e) {
    e.preventDefault();
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) { addToast('Enter a valid amount', 'error'); return; }
    try {
      const data = await apiFetch('/api/wallet/deposit', {
        method: 'POST',
        body: JSON.stringify({ amount })
      });
      setWallet(data.wallet);
      setPulse('pulse-green');
      setTimeout(() => setPulse(''), 600);
      setDepositAmount('');
      addToast(`Deposited ${formatPKR(amount)} successfully!`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  }

  async function handleWithdraw(e) {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0) { addToast('Enter a valid amount', 'error'); return; }
    try {
      const data = await apiFetch('/api/wallet/withdraw', {
        method: 'POST',
        body: JSON.stringify({ amount })
      });
      setWallet(data.wallet);
      setPulse('pulse-red');
      setTimeout(() => setPulse(''), 600);
      setWithdrawAmount('');
      addToast(`Withdrew ${formatPKR(amount)} successfully!`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  }

  return (
    <div className="page-container fade-in">
      <h1 className="page-title">Wallet Dashboard</h1>

      {loading ? (
        <SkeletonCard />
      ) : (
        <div className={`balance-card ${pulse}`}>
          <div className="balance-label">Current Balance</div>
          <div className="balance-amount">{formatPKR(displayBalance)}</div>
          <div className="balance-owner">{wallet?.owner} · {wallet?.currency}</div>
        </div>
      )}

      <div className="forms-grid">
        <form className="action-form" onSubmit={handleDeposit}>
          <h3 className="form-title deposit-title">💰 Deposit</h3>
          <input
            className="form-input"
            type="number"
            placeholder="Amount (PKR)"
            value={depositAmount}
            onChange={e => setDepositAmount(e.target.value)}
            min="1"
          />
          <button className="btn btn-deposit" type="submit">Deposit</button>
        </form>

        <form className="action-form" onSubmit={handleWithdraw}>
          <h3 className="form-title withdraw-title">💸 Withdraw</h3>
          <input
            className="form-input"
            type="number"
            placeholder="Amount (PKR)"
            value={withdrawAmount}
            onChange={e => setWithdrawAmount(e.target.value)}
            min="1"
          />
          <button className="btn btn-withdraw" type="submit">Withdraw</button>
        </form>
      </div>
    </div>
  );
}
