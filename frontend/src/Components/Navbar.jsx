import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const token = sessionStorage.getItem('token');
  const role = (sessionStorage.getItem('role') || '').toUpperCase();

  const handleLogout = () => {
    sessionStorage.clear();
    window.location.href = '/login';
  };

  if (!token) return null;

  return (
    <nav className="navbar">
      <h2>Ride Sharing System</h2>
      <div className="navbar-links">
        {role === 'RIDER' && <Link to="/rider-dashboard">Rider Dashboard</Link>}
        {role === 'DRIVER' && <Link to="/driver-dashboard">Driver Dashboard</Link>}
        {role !== 'RIDER' && <Link to="/reports">Reports</Link>}
        <button onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}
export default Navbar;
