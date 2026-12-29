import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await axios.post('http://127.0.0.1:5000/api/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError('Invalid email or password');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div className="card" style={{ width: '400px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h1 style={{ color: '#1F3864', fontSize: '24px' }}>CyberSaaS</h1>
          <p style={{ color: '#666', marginTop: '8px' }}>Security Platform</p>
        </div>
        <h2 style={{ marginBottom: '20px' }}>Sign In</h2>
        {error && <p className="error">{error}</p>}
        <label>Email</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" />
        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" />
        <button className="btn btn-primary" onClick={handleLogin}>Sign In</button>
        <p style={{ textAlign: 'center', marginTop: '16px', color: '#666' }}>
          Don't have an account? <Link to="/register" style={{ color: '#2E74B5' }}>Register</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;