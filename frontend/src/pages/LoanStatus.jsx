import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';
import { formatPKR } from '../utils/format';
import { useToast } from '../context/ToastContext';
import { useCountUp } from '../hooks/useCountUp';

function StatusCount({ label, count, color }) {
  const display = useCountUp(count);
  return (
    <div className={`status-count-item ${color}`}>
      <span className="count-number">{display}</span>
      <span className="count-label">{label}</span>
    </div>
  );
}

export default function LoanStatus() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('default');
  const { addToast } = useToast();

  useEffect(() => {
    apiFetch('/api/loans')
      .then(setLoans)
      .finally(() => setLoading(false));
  }, []);

  async function updateStatus(id, status) {
    try {
      const data = await apiFetch(`/api/loans/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      setLoans(prev => prev.map(l => l.id === id ? data.loan : l));
      addToast(`Loan #${id} ${status}!`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  }

  const pending = loans.filter(l => l.status === 'pending').length;
  const approved = loans.filter(l => l.status === 'approved').length;
  const rejected = loans.filter(l => l.status === 'rejected').length;

  const sorted = [...loans].sort((a, b) => {
    if (sortBy === 'amount-high') return b.amount - a.amount;
    if (sortBy === 'amount-low') return a.amount - b.amount;
    if (sortBy === 'status') return a.status.localeCompare(b.status);
    return 0;
  });

  return (
    <div className="page-container fade-in">
      <h1 className="page-title">Loan Status</h1>

      <div className="status-summary">
        <StatusCount label="Pending" count={pending} color="pending-color" />
        <StatusCount label="Approved" count={approved} color="approved-color" />
        <StatusCount label="Rejected" count={rejected} color="rejected-color" />
      </div>

      <div className="sort-row">
        <label>Sort by: </label>
        <select className="form-input sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="default">Default</option>
          <option value="amount-high">Amount (High → Low)</option>
          <option value="amount-low">Amount (Low → High)</option>
          <option value="status">Status</option>
        </select>
      </div>

      {loading ? (
        <div className="empty-state">Loading loans...</div>
      ) : loans.length === 0 ? (
        <div className="empty-state">No loan applications yet.</div>
      ) : (
        <div className="loans-grid">
          {sorted.map(loan => (
            <div key={loan.id} className="flip-card">
              <div className="flip-card-inner">
                {/* FRONT */}
                <div className="flip-card-front">
                  <div className="loan-card-header">
                    <span className="loan-id">#{loan.id}</span>
                    <span className={`status-badge ${loan.status}`}>{loan.status}</span>
                  </div>
                  <div className="loan-applicant">{loan.applicant}</div>
                  <div className="loan-amount">{formatPKR(loan.amount)}</div>
                  <div className="loan-meta">
                    <span>{loan.purpose}</span>
                    <span>{loan.tenure} months</span>
                  </div>
                  <div className="loan-date">{new Date(loan.appliedAt).toLocaleDateString()}</div>
                  <div className="flip-hint">Hover to manage →</div>
                </div>
                {/* BACK */}
                <div className="flip-card-back">
                  <div className="loan-back-title">Manage Loan #{loan.id}</div>
                  <div className="loan-back-info">{loan.applicant}</div>
                  <div className="loan-back-amount">{formatPKR(loan.amount)}</div>
                  <div className="loan-back-cnic">CNIC: {loan.cnic}</div>
                  <div className="action-buttons">
                    <button
                      className="btn btn-approve"
                      onClick={() => updateStatus(loan.id, 'approved')}
                      disabled={loan.status === 'approved'}
                    >✓ Approve</button>
                    <button
                      className="btn btn-reject"
                      onClick={() => updateStatus(loan.id, 'rejected')}
                      disabled={loan.status === 'rejected'}
                    >✕ Reject</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
