import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
      await axios.post('http://127.0.0.1:5000/api/auth/register', { email, password });
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div className="card" style={{ width: '400px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h1 style={{ color: '#1F3864', fontSize: '24px' }}>CyberSaaS</h1>
          <p style={{ color: '#666', marginTop: '8px' }}>Security Platform</p>
        </div>
        <h2 style={{ marginBottom: '20px' }}>Create Account</h2>
        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}
        <label>Email</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" />
        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Choose a password" />
        <button className="btn btn-primary" onClick={handleRegister}>Create Account</button>
        <p style={{ textAlign: 'center', marginTop: '16px', color: '#666' }}>
          Already have an account? <Link to="/login" style={{ color: '#2E74B5' }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;