import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './Components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import RiderDashboard from './pages/RiderDashboard';
import DriverDashboard from './pages/DriverDashboard';
import Reports from './pages/Reports';
import './styles/App.css';

function App() {
  const isAuthenticated = !!sessionStorage.getItem('token');
  const role = (sessionStorage.getItem('role') || '').toUpperCase();

  const defaultDash = role === 'DRIVER' ? '/driver-dashboard' : '/rider-dashboard';

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={isAuthenticated ? <Navigate to={defaultDash} /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/rider-dashboard" element={isAuthenticated && role !== 'DRIVER' ? <RiderDashboard /> : <Navigate to={isAuthenticated ? "/driver-dashboard" : "/login"} />} />
        <Route path="/driver-dashboard" element={isAuthenticated && role === 'DRIVER' ? <DriverDashboard /> : <Navigate to={isAuthenticated ? "/rider-dashboard" : "/login"} />} />
        <Route path="/reports" element={isAuthenticated && role === 'DRIVER' ? <Reports /> : <Navigate to={isAuthenticated ? "/rider-dashboard" : "/login"} />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
