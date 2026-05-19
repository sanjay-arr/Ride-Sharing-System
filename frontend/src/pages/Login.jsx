import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { email, password });
      sessionStorage.setItem('token', res.data.token);
      sessionStorage.setItem('userId', res.data.userId);
      sessionStorage.setItem('role', res.data.role.toUpperCase());
      window.location.href = res.data.role.toUpperCase() === 'DRIVER' ? '/driver-dashboard' : '/rider-dashboard';
    } catch (error) {
      alert('Invalid credentials');
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '400px', margin: '0 auto' }}>
        <h2 style={{textAlign: 'center'}}>Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
          <div className="form-group"><label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></div>
          <button type="submit" className="btn" style={{ width: '100%' }}>Login</button>
        </form>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}><Link to="/register">Create an account</Link></p>
      </div>
    </div>
  );
}
export default Login;
