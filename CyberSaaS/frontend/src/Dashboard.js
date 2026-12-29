import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const [targets, setTargets] = useState([]);
  const [scans, setScans] = useState([]);
  const [selectedScan, setSelectedScan] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [scanning, setScanning] = useState(false);
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchTargets();
    fetchScans();
  }, []);

  const fetchTargets = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:5000/api/targets/', { headers });
      setTargets(res.data);
    } catch (err) {
      setError('Failed to load targets');
    }
  };

  const fetchScans = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:5000/api/scans/', { headers });
      setScans(res.data);
    } catch (err) {}
  };

  const addTarget = async () => {
    try {
      await axios.post('http://127.0.0.1:5000/api/targets/', { address: 'localhost' }, { headers });
      setMessage('Target added successfully');
      fetchTargets();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add target');
    }
  };

  const runScan = async (targetId) => {
    setScanning(true);
    setMessage('Scan running... please wait');
    try {
      const res = await axios.post('http://127.0.0.1:5000/api/scans/', { target_id: targetId }, { headers });
      setMessage('Scan completed!');
      setSelectedScan(res.data);
      fetchScans();
    } catch (err) {
      setError('Scan failed');
    }
    setScanning(false);
  };

  const viewScan = async (scanId) => {
    try {
      const res = await axios.get(`http://127.0.0.1:5000/api/scans/${scanId}`, { headers });
      setSelectedScan(res.data);
    } catch (err) {
      setError('Failed to load scan');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const getSeverityClass = (severity) => {
    const s = severity?.toLowerCase();
    if (s === 'high') return 'badge badge-high';
    if (s === 'medium') return 'badge badge-medium';
    if (s === 'low') return 'badge badge-low';
    return 'badge badge-info';
  };

  return (
    <div>
      <div className="navbar">
        <h1>🛡️ CyberSaaS Platform</h1>
        <button className="btn" style={{ background: 'transparent', color: 'white', border: '1px solid white' }} onClick={logout}>Logout</button>
      </div>

      <div className="container">
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        {/* Targets Section */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2>Scan Targets</h2>
            <button className="btn btn-primary" style={{ width: 'auto' }} onClick={addTarget}>+ Add localhost</button>
          </div>
          {targets.length === 0 ? (
            <p style={{ color: '#666' }}>No targets added yet. Click "Add localhost" to get started.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Address</th><th>Added</th><th>Action</th></tr>
              </thead>
              <tbody>
                {targets.map(t => (
                  <tr key={t.id}>
                    <td>{t.address}</td>
                    <td>{new Date(t.added_at).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-success" onClick={() => runScan(t.id)} disabled={scanning}>
                        {scanning ? 'Scanning...' : 'Run Scan'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Scan History */}
        <div className="card">
          <h2 style={{ marginBottom: '16px' }}>Scan History</h2>
          {scans.length === 0 ? (
            <p style={{ color: '#666' }}>No scans yet. Add a target and run your first scan.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Scan ID</th><th>Status</th><th>Date</th><th>Action</th></tr>
              </thead>
              <tbody>
                {scans.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontSize: '12px' }}>{s.id.slice(0, 8)}...</td>
                    <td><span className={`badge ${s.status === 'Done' ? 'badge-low' : s.status === 'Error' ? 'badge-high' : 'badge-medium'}`}>{s.status}</span></td>
                    <td>{new Date(s.initiated_at).toLocaleDateString()}</td>
                    <td><button className="btn btn-primary" style={{ width: 'auto', padding: '6px 12px' }} onClick={() => viewScan(s.id)}>View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Scan Results */}
        {selectedScan && (
          <div className="card">
            <h2 style={{ marginBottom: '16px' }}>Scan Results</h2>
            <p style={{ marginBottom: '16px', color: '#666' }}>Status: <strong>{selectedScan.status}</strong> — {selectedScan.findings?.length || 0} findings</p>
            {selectedScan.findings?.length === 0 ? (
              <p style={{ color: '#666' }}>No open ports found on this target.</p>
            ) : (
              <table>
                <thead>
                  <tr><th>Port</th><th>Service</th><th>Severity</th></tr>
                </thead>
                <tbody>
                  {selectedScan.findings?.map((f, i) => (
                    <tr key={i}>
                      <td>{f.port}</td>
                      <td>{f.service}</td>
                      <td><span className={getSeverityClass(f.severity)}>{f.severity}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;