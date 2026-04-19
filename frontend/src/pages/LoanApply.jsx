import React, { useState } from 'react';
import { apiFetch } from '../utils/api';
import { formatPKR } from '../utils/format';

const PURPOSES = ['Business', 'Education', 'Medical', 'Personal'];

export default function LoanApply() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ applicant: '', cnic: '', contact: '', amount: '', purpose: '', tenure: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);

  function update(field, value) {
    setForm(f => ({ ...f, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  }

  function validateStep1() {
    const e = {};
    if (!form.applicant.trim()) e.applicant = 'Name is required';
    if (!/^\d{5}-\d{7}-\d$/.test(form.cnic)) e.cnic = 'CNIC must be in format XXXXX-XXXXXXX-X';
    if (!form.contact.trim()) e.contact = 'Contact number is required';
    return e;
  }

  function validateStep2() {
    const e = {};
    const amt = parseFloat(form.amount);
    if (!form.amount || isNaN(amt) || amt < 5000 || amt > 5000000)
      e.amount = 'Amount must be between PKR 5,000 and PKR 5,000,000';
    if (!form.purpose) e.purpose = 'Please select a purpose';
    const ten = parseInt(form.tenure);
    if (!form.tenure || isNaN(ten) || ten < 3 || ten > 60)
      e.tenure = 'Tenure must be between 3 and 60 months';
    return e;
  }

  function nextStep() {
    let e = {};
    if (step === 1) e = validateStep1();
    if (step === 2) e = validateStep2();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setStep(s => s + 1);
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const data = await apiFetch('/api/loans/apply', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          amount: parseFloat(form.amount),
          tenure: parseInt(form.tenure)
        })
      });
      setSuccess(data.loan);
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="page-container fade-in">
        <div className="success-screen">
          <div className="success-icon">✓</div>
          <h2>Application Submitted!</h2>
          <p>Your Loan ID is <strong>#{success.id}</strong></p>
          <p>Amount: <strong>{formatPKR(success.amount)}</strong> for {success.tenure} months</p>
          <button className="btn btn-deposit" onClick={() => { setSuccess(null); setStep(1); setForm({ applicant:'',cnic:'',contact:'',amount:'',purpose:'',tenure:'' }); }}>
            Apply Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container fade-in">
      <h1 className="page-title">Loan Application</h1>

      <div className="progress-bar-container">
        <div className="progress-bar" style={{ width: `${(step / 3) * 100}%` }} />
      </div>
      <div className="step-labels">
        {['Personal Info', 'Loan Details', 'Review'].map((label, i) => (
          <span key={i} className={`step-label ${step > i ? 'done' : ''} ${step === i + 1 ? 'current' : ''}`}>
            {i + 1}. {label}
          </span>
        ))}
      </div>

      <div className="form-card">
        {step === 1 && (
          <div className="step-content">
            <h3>Step 1: Personal Information</h3>
            <div className="field-group">
              <label>Full Name</label>
              <input className="form-input" value={form.applicant} onChange={e => update('applicant', e.target.value)} placeholder="Muhammad Ali" />
              {errors.applicant && <span className="field-error">{errors.applicant}</span>}
            </div>
            <div className="field-group">
              <label>CNIC</label>
              <input className="form-input" value={form.cnic} onChange={e => update('cnic', e.target.value)} placeholder="XXXXX-XXXXXXX-X" />
              {errors.cnic && <span className="field-error">{errors.cnic}</span>}
            </div>
            <div className="field-group">
              <label>Contact Number</label>
              <input className="form-input" value={form.contact} onChange={e => update('contact', e.target.value)} placeholder="03XX-XXXXXXX" />
              {errors.contact && <span className="field-error">{errors.contact}</span>}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="step-content">
            <h3>Step 2: Loan Details</h3>
            <div className="field-group">
              <label>Amount (PKR)</label>
              <input className="form-input" type="number" value={form.amount} onChange={e => update('amount', e.target.value)} placeholder="5000 - 5,000,000" />
              {errors.amount && <span className="field-error">{errors.amount}</span>}
            </div>
            <div className="field-group">
              <label>Purpose</label>
              <select className="form-input" value={form.purpose} onChange={e => update('purpose', e.target.value)}>
                <option value="">Select purpose</option>
                {PURPOSES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              {errors.purpose && <span className="field-error">{errors.purpose}</span>}
            </div>
            <div className="field-group">
              <label>Tenure (months)</label>
              <input className="form-input" type="number" value={form.tenure} onChange={e => update('tenure', e.target.value)} placeholder="3 - 60" />
              {errors.tenure && <span className="field-error">{errors.tenure}</span>}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="step-content">
            <h3>Step 3: Review & Submit</h3>
            <div className="review-grid">
              <div className="review-row"><span>Name</span><strong>{form.applicant}</strong></div>
              <div className="review-row"><span>CNIC</span><strong>{form.cnic}</strong></div>
              <div className="review-row"><span>Contact</span><strong>{form.contact}</strong></div>
              <div className="review-row"><span>Amount</span><strong>{formatPKR(parseFloat(form.amount))}</strong></div>
              <div className="review-row"><span>Purpose</span><strong>{form.purpose}</strong></div>
              <div className="review-row"><span>Tenure</span><strong>{form.tenure} months</strong></div>
            </div>
            {errors.submit && <div className="field-error">{errors.submit}</div>}
          </div>
        )}

        <div className="form-nav">
          {step > 1 && <button className="btn btn-secondary" onClick={() => setStep(s => s - 1)}>← Back</button>}
          {step < 3
            ? <button className="btn btn-deposit" onClick={nextStep}>Next →</button>
            : <button className="btn btn-deposit" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
          }
        </div>
      </div>
    </div>
  );
}
