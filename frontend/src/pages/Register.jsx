import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', role: 'RIDER' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', formData);
      alert('Registration successful!');
      navigate('/login');
    } catch (error) {
      alert(error.response?.data || 'Error registering');
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '400px', margin: '0 auto' }}>
        <h2 style={{textAlign: 'center'}}>Sign Up</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label>Name</label><input type="text" onChange={e => setFormData({...formData, name: e.target.value})} required /></div>
          <div className="form-group"><label>Email</label><input type="email" onChange={e => setFormData({...formData, email: e.target.value})} required /></div>
          <div className="form-group"><label>Phone</label><input type="text" onChange={e => setFormData({...formData, phone: e.target.value})} required /></div>
          <div className="form-group"><label>Password</label><input type="password" onChange={e => setFormData({...formData, password: e.target.value})} required /></div>
          <div className="form-group"><label>Role</label><select onChange={e => setFormData({...formData, role: e.target.value})}><option value="RIDER">Rider</option><option value="DRIVER">Driver</option></select></div>
          <button type="submit" className="btn" style={{ width: '100%' }}>Register</button>
        </form>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}><Link to="/login">Already have an account? Login</Link></p>
      </div>
    </div>
  );
}
export default Register;
