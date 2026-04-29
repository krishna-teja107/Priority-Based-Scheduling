import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Dashboard({ user }) {
  const [description, setDescription] = useState('');
  const [basePriority, setBasePriority] = useState(1);
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchAppointments = async () => {
    try {
      const res = await axios.get('/appointments/list');
      setAppointments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAppointments();
    const interval = setInterval(fetchAppointments, 5000); // Poll every 5s for updates
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await axios.post('/appointments/create', { description, basePriority: Number(basePriority) });
      setSuccess('Appointment requested successfully');
      setDescription('');
      setBasePriority(1);
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment');
    }
  };

  const getPriorityBadge = (priority) => {
    if (priority === 1) return <span className="badge badge-low">Low</span>;
    if (priority === 2) return <span className="badge badge-normal">Normal</span>;
    if (priority === 3) return <span className="badge badge-urgent">Urgent</span>;
    return null;
  };

  return (
    <div className="dashboard-grid">
      <div className="card" style={{ height: 'fit-content' }}>
        <h2 style={{ marginBottom: '1.5rem' }}>Book Appointment</h2>
        {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{error}</div>}
        {success && <div style={{ color: 'var(--success)', marginBottom: '1rem' }}>{success}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Description</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} className="form-input" required />
          </div>
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select value={basePriority} onChange={e => setBasePriority(e.target.value)} className="form-select">
              <option value={1}>Low (1)</option>
              <option value={2}>Normal (2)</option>
              <option value={3}>Urgent (3)</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Book Now</button>
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '1.5rem' }}>Your Active Requests</h2>
        {appointments.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>You have no active requests.</p>
        ) : (
          <div className="queue-list">
            {appointments.map(appt => (
              <div key={appt._id} className="queue-item" data-priority={appt.basePriority}>
                <div>
                  <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{appt.description}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    Waiting time: {appt.waitingTimeMins} mins
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                  {getPriorityBadge(appt.basePriority)}
                  <div style={{ fontSize: '0.875rem' }}>
                    Eff. Priority: <strong>{appt.effectivePriority.toFixed(2)}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
