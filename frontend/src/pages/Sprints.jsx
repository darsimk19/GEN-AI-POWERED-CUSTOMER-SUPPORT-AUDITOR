import { useState, useEffect } from 'react';

const Sprints = () => {
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    goal: '',
    start_date: '',
    end_date: '',
    status: 'planned'
  });

  useEffect(() => {
    fetchSprints();
  }, []);

  const fetchSprints = async () => {
    try {
      const response = await fetch('http://localhost:8000/sprints/');
      const data = await response.json();
      setSprints(data);
    } catch (error) {
      console.error('Error fetching sprints:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/sprints/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        fetchSprints();
        setShowForm(false);
        setFormData({ name: '', goal: '', start_date: '', end_date: '', status: 'planned' });
      }
    } catch (error) {
      console.error('Error creating sprint:', error);
    }
  };

  const deleteSprint = async (id) => {
    if (!confirm('Are you sure you want to delete this sprint?')) return;
    try {
      await fetch(`http://localhost:8000/sprints/${id}`, { method: 'DELETE' });
      fetchSprints();
    } catch (error) {
      console.error('Error deleting sprint:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'completed': return '#6366f1';
      default: return '#f59e0b';
    }
  };

  if (loading) return <div className="loading">Loading sprints...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Sprint Management</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Sprint'}
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h2>Create New Sprint</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Sprint Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Goal</label>
              <textarea
                value={formData.goal}
                onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="planned">Planned</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <button type="submit" className="btn-primary">Create Sprint</button>
          </form>
        </div>
      )}

      <div className="sprints-grid">
        {sprints.length === 0 ? (
          <p className="empty-state">No sprints yet. Create your first sprint!</p>
        ) : (
          sprints.map((sprint) => (
            <div key={sprint.id} className="sprint-card">
              <div className="sprint-header">
                <h3>{sprint.name}</h3>
                <span 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(sprint.status) }}
                >
                  {sprint.status}
                </span>
              </div>
              <p className="sprint-goal">{sprint.goal || 'No goal set'}</p>
              <div className="sprint-dates">
                <span>📅 {new Date(sprint.start_date).toLocaleDateString()}</span>
                <span>→ {new Date(sprint.end_date).toLocaleDateString()}</span>
              </div>
              <div className="sprint-actions">
                <button 
                  className="btn-danger"
                  onClick={() => deleteSprint(sprint.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Sprints;
