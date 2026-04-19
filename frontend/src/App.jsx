import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Wallet from './pages/Wallet';
import Transactions from './pages/Transactions';
import LoanApply from './pages/LoanApply';
import LoanStatus from './pages/LoanStatus';
import EMICalculator from './pages/EMICalculator';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Wallet />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/apply" element={<LoanApply />} />
              <Route path="/loans" element={<LoanStatus />} />
              <Route path="/emi" element={<EMICalculator />} />
            </Routes>
          </main>
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}
