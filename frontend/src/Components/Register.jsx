import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../Api/api';

function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', role: 'RIDER' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', formData);
      alert('Registration successful! Please login.');
      navigate('/login');
    } catch (error) {
      alert('Error registering user');
    }
  };

  return (
    <div className="card">
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name</label>
          <input type="text" onChange={e => setFormData({ ...formData, name: e.target.value })} required />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input type="email" onChange={e => setFormData({ ...formData, email: e.target.value })} required />
        </div>
        <div className="form-group">
          <label>Phone</label>
          <input type="text" onChange={e => setFormData({ ...formData, phone: e.target.value })} required />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" onChange={e => setFormData({ ...formData, password: e.target.value })} required />
        </div>
        <div className="form-group">
          <label>Role</label>
          <select onChange={e => setFormData({ ...formData, role: e.target.value })}>
            <option value="RIDER">Rider</option>
            <option value="DRIVER">Driver</option>
          </select>
        </div>
        <button type="submit" className="btn">Register</button>
      </form>
      <Link to="/login" className="link">Already have an account? Login here</Link>
    </div>
  );
}

export default Register;
