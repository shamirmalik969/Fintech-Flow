import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';
import { formatPKR } from '../utils/format';
import { SkeletonRow } from '../components/Skeleton';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    apiFetch('/api/transactions')
      .then(setTransactions)
      .finally(() => setLoading(false));
  }, []);

  const filtered = transactions.filter(tx => {
    const matchSearch = tx.description.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'all' || tx.type === typeFilter;
    return matchSearch && matchType;
  });

  const totalCredits = filtered.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0);
  const totalDebits = filtered.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0);
  const netBalance = totalCredits - totalDebits;

  return (
    <div className="page-container fade-in">
      <h1 className="page-title">Transaction History</h1>

      <div className="summary-bar">
        <div className="summary-item credit-item">
          <span className="summary-label">Total Credits</span>
          <span className="summary-value">{formatPKR(totalCredits)}</span>
        </div>
        <div className="summary-item debit-item">
          <span className="summary-label">Total Debits</span>
          <span className="summary-value">{formatPKR(totalDebits)}</span>
        </div>
        <div className="summary-item net-item">
          <span className="summary-label">Net Balance</span>
          <span className={`summary-value ${netBalance >= 0 ? 'positive' : 'negative'}`}>{formatPKR(netBalance)}</span>
        </div>
      </div>

      <div className="filters-row">
        <input
          className="search-input"
          placeholder="Search transactions..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="filter-buttons">
          {['all', 'credit', 'debit'].map(f => (
            <button
              key={f}
              className={`filter-btn ${typeFilter === f ? 'active' : ''}`}
              onClick={() => setTypeFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="tx-list">
        {loading
          ? Array(5).fill(0).map((_, i) => <SkeletonRow key={i} />)
          : filtered.length === 0
          ? <div className="empty-state">No transactions found</div>
          : filtered.map((tx, i) => (
            <div
              key={tx.id}
              className="tx-card"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className={`tx-icon ${tx.type}`}>
                {tx.type === 'credit' ? '↑' : '↓'}
              </div>
              <div className="tx-info">
                <div className="tx-description">{tx.description}</div>
                <div className="tx-timestamp">{new Date(tx.timestamp).toLocaleString()}</div>
              </div>
              <div className="tx-right">
                <div className={`tx-amount ${tx.type}`}>
                  {tx.type === 'credit' ? '+' : '-'}{formatPKR(tx.amount)}
                </div>
                <span className={`tx-badge ${tx.type}`}>{tx.type}</span>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}
