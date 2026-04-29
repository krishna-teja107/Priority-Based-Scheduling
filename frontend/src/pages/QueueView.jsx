import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle } from 'lucide-react';

function QueueView() {
  const [queue, setQueue] = useState([]);
  const [stats, setStats] = useState({ total: 0, avgWait: 0 });

  const fetchQueue = async () => {
    try {
      const res = await axios.get('/appointments/list');
      setQueue(res.data);
      
      if (res.data.length > 0) {
        const totalWait = res.data.reduce((acc, curr) => acc + curr.waitingTimeMins, 0);
        setStats({
          total: res.data.length,
          avgWait: (totalWait / res.data.length).toFixed(1)
        });
      } else {
        setStats({ total: 0, avgWait: 0 });
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 3000); // Polling every 3 seconds for dynamic reordering
    return () => clearInterval(interval);
  }, []);

  const handleProcess = async (id) => {
    try {
      await axios.post(`/appointments/process/${id}`);
      fetchQueue();
    } catch (err) {
      console.error(err);
    }
  };

  const getPriorityBadge = (priority) => {
    if (priority === 1) return <span className="badge badge-low">Low</span>;
    if (priority === 2) return <span className="badge badge-normal">Normal</span>;
    if (priority === 3) return <span className="badge badge-urgent">Urgent</span>;
    return null;
  };

  return (
    <div style={{ marginTop: '2rem' }}>
      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-value">{stats.total}</div>
          <div style={{ color: 'var(--text-secondary)' }}>People in Queue</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{stats.avgWait} <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>min</span></div>
          <div style={{ color: 'var(--text-secondary)' }}>Average Waiting Time</div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Live Queue Monitoring</span>
          <span style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 'normal' }}>Auto-updating</span>
        </h2>

        {queue.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            The queue is currently empty.
          </div>
        ) : (
          <div className="queue-list">
            {queue.map((appt, index) => (
              <div key={appt._id} className="queue-item" data-priority={appt.basePriority}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div style={{ 
                    width: '40px', height: '40px', borderRadius: '50%', 
                    backgroundColor: 'var(--surface-color)', display: 'flex', 
                    alignItems: 'center', justifyContent: 'center', fontWeight: 'bold',
                    fontSize: '1.25rem', color: 'var(--text-secondary)'
                  }}>
                    {index + 1}
                  </div>
                  <div>
                    <div style={{ fontWeight: '600', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {appt.description}
                      <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 'normal' }}>
                        by {appt.userId?.name}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', gap: '1rem' }}>
                      <span>Waiting: {appt.waitingTimeMins} mins</span>
                    </div>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ marginBottom: '0.25rem' }}>{getPriorityBadge(appt.basePriority)}</div>
                    <div style={{ fontSize: '0.875rem' }}>Eff: <strong>{appt.effectivePriority.toFixed(2)}</strong></div>
                  </div>
                  <button 
                    onClick={() => handleProcess(appt._id)}
                    className="btn btn-success" 
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}
                  >
                    <CheckCircle size={18} />
                    Process
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default QueueView;
