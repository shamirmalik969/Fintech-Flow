import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">₨</span>
        <span className="brand-name">FintechFlow</span>
      </div>
      <div className="navbar-links">
        <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Wallet</NavLink>
        <NavLink to="/transactions" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Transactions</NavLink>
        <NavLink to="/apply" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Apply Loan</NavLink>
        <NavLink to="/loans" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Loan Status</NavLink>
        <NavLink to="/emi" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>EMI Calc</NavLink>
      </div>
      <button className="theme-toggle" onClick={toggleTheme} title="Toggle theme">
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>
    </nav>
  );
}
