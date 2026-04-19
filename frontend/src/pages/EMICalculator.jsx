import React, { useState } from 'react';
import { apiFetch } from '../utils/api';
import { formatPKR } from '../utils/format';
import { useCountUp } from '../hooks/useCountUp';

function StatCard({ label, value }) {
  const display = useCountUp(Math.round(value));
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{formatPKR(display)}</div>
    </div>
  );
}

export default function EMICalculator() {
  const [form, setForm] = useState({ principal: '', annualRate: '', months: '' });
  const [result, setResult] = useState(null);
  const [amortization, setAmortization] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function computeAmortization(emi, principal, annualRate, months) {
    const monthlyRate = annualRate / 100 / 12;
    let remaining = principal;
    const rows = [];
    for (let i = 1; i <= months; i++) {
      const interest = remaining * monthlyRate;
      const principalComp = emi - interest;
      remaining -= principalComp;
      rows.push({
        month: i,
        principal: principalComp,
        interest,
        remaining: Math.max(0, remaining)
      });
    }
    return rows;
  }

  async function handleCalculate(e) {
    e.preventDefault();
    setError('');
    if (!form.principal || !form.annualRate || !form.months) {
      setError('All fields are required');
      return;
    }
    setLoading(true);
    try {
      const data = await apiFetch(
        `/api/emi-calculator?principal=${form.principal}&annualRate=${form.annualRate}&months=${form.months}`
      );
      setResult(data);
      setAmortization(computeAmortization(
        data.emi,
        parseFloat(form.principal),
        parseFloat(form.annualRate),
        parseInt(form.months)
      ));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const principalPct = result ? (parseFloat(form.principal) / result.totalPayable) * 100 : 0;
  const interestPct = result ? (result.totalInterest / result.totalPayable) * 100 : 0;

  return (
    <div className="page-container fade-in">
      <h1 className="page-title">EMI Calculator</h1>

      <form className="emi-form" onSubmit={handleCalculate}>
        <div className="emi-inputs">
          <div className="field-group">
            <label>Principal (PKR)</label>
            <input className="form-input" type="number" placeholder="e.g. 100000"
              value={form.principal} onChange={e => setForm(f => ({ ...f, principal: e.target.value }))} />
          </div>
          <div className="field-group">
            <label>Annual Interest Rate (%)</label>
            <input className="form-input" type="number" placeholder="e.g. 12" step="0.1"
              value={form.annualRate} onChange={e => setForm(f => ({ ...f, annualRate: e.target.value }))} />
          </div>
          <div className="field-group">
            <label>Tenure (months)</label>
            <input className="form-input" type="number" placeholder="e.g. 12"
              value={form.months} onChange={e => setForm(f => ({ ...f, months: e.target.value }))} />
          </div>
        </div>
        {error && <div className="field-error">{error}</div>}
        <button className="btn btn-deposit" type="submit" disabled={loading}>
          {loading ? 'Calculating...' : 'Calculate EMI'}
        </button>
      </form>

      {result && (
        <>
          <div className="stat-cards-row">
            <StatCard label="Monthly EMI" value={result.emi} />
            <StatCard label="Total Payable" value={result.totalPayable} />
            <StatCard label="Total Interest" value={result.totalInterest} />
          </div>

          <div className="breakdown-bar-container">
            <div className="breakdown-label">Principal vs Interest Breakdown</div>
            <div className="breakdown-bar">
              <div className="breakdown-principal" style={{ width: `${principalPct}%` }}>
                Principal {principalPct.toFixed(1)}%
              </div>
              <div className="breakdown-interest" style={{ width: `${interestPct}%` }}>
                Interest {interestPct.toFixed(1)}%
              </div>
            </div>
          </div>

          <div className="amortization-table-wrapper">
            <h3>Amortization Schedule</h3>
            <table className="amortization-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Principal</th>
                  <th>Interest</th>
                  <th>Remaining</th>
                </tr>
              </thead>
              <tbody>
                {amortization.map(row => (
                  <tr key={row.month} className="amort-row">
                    <td>{row.month}</td>
                    <td>{formatPKR(row.principal)}</td>
                    <td>{formatPKR(row.interest)}</td>
                    <td>{formatPKR(row.remaining)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
