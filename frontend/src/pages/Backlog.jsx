import { useState, useEffect } from 'react';

const Backlog = () => {
  const [items, setItems] = useState([]);
  const [epics, setEpics] = useState([]);
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('all');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'backlog',
    priority: 'medium',
    story_points: 0,
    sprint_id: null,
    epic_id: null,
    assignee: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [itemsRes, epicsRes, sprintsRes] = await Promise.all([
        fetch('http://localhost:8000/backlog/items/'),
        fetch('http://localhost:8000/backlog/epics/'),
        fetch('http://localhost:8000/sprints/')
      ]);
      setItems(await itemsRes.json());
      setEpics(await epicsRes.json());
      setSprints(await sprintsRes.json());
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/backlog/items/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        fetchData();
        setShowForm(false);
        setFormData({
          title: '',
          description: '',
          status: 'backlog',
          priority: 'medium',
          story_points: 0,
          sprint_id: null,
          epic_id: null,
          assignee: ''
        });
      }
    } catch (error) {
      console.error('Error creating backlog item:', error);
    }
  };

  const deleteItem = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await fetch(`http://localhost:8000/backlog/items/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return '#ef4444';
      case 'high': return '#f97316';
      case 'medium': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'done': return '#10b981';
      case 'in_progress': return '#3b82f6';
      case 'todo': return '#6b7280';
      default: return '#9ca3af';
    }
  };

  const filteredItems = filter === 'all' 
    ? items 
    : items.filter(item => item.status === filter);

  if (loading) return <div className="loading">Loading backlog...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Product Backlog</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Item'}
        </button>
      </div>

      <div className="filter-bar">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({items.length})
        </button>
        <button 
          className={`filter-btn ${filter === 'backlog' ? 'active' : ''}`}
          onClick={() => setFilter('backlog')}
        >
          Backlog ({items.filter(i => i.status === 'backlog').length})
        </button>
        <button 
          className={`filter-btn ${filter === 'todo' ? 'active' : ''}`}
          onClick={() => setFilter('todo')}
        >
          To Do ({items.filter(i => i.status === 'todo').length})
        </button>
        <button 
          className={`filter-btn ${filter === 'in_progress' ? 'active' : ''}`}
          onClick={() => setFilter('in_progress')}
        >
          In Progress ({items.filter(i => i.status === 'in_progress').length})
        </button>
        <button 
          className={`filter-btn ${filter === 'done' ? 'active' : ''}`}
          onClick={() => setFilter('done')}
        >
          Done ({items.filter(i => i.status === 'done').length})
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h2>Create New Backlog Item</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div className="form-group">
                <label>Story Points</label>
                <input
                  type="number"
                  value={formData.story_points}
                  onChange={(e) => setFormData({ ...formData, story_points: parseInt(e.target.value) })}
                  min="0"
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Sprint</label>
                <select
                  value={formData.sprint_id || ''}
                  onChange={(e) => setFormData({ ...formData, sprint_id: e.target.value ? parseInt(e.target.value) : null })}
                >
                  <option value="">No Sprint</option>
                  {sprints.map(sprint => (
                    <option key={sprint.id} value={sprint.id}>{sprint.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Epic</label>
                <select
                  value={formData.epic_id || ''}
                  onChange={(e) => setFormData({ ...formData, epic_id: e.target.value ? parseInt(e.target.value) : null })}
                >
                  <option value="">No Epic</option>
                  {epics.map(epic => (
                    <option key={epic.id} value={epic.id}>{epic.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Assignee</label>
              <input
                type="text"
                value={formData.assignee}
                onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
              />
            </div>
            <button type="submit" className="btn-primary">Create Item</button>
          </form>
        </div>
      )}

      <div className="backlog-list">
        {filteredItems.length === 0 ? (
          <p className="empty-state">No backlog items found.</p>
        ) : (
          filteredItems.map((item) => (
            <div key={item.id} className="backlog-item">
              <div className="item-header">
                <div className="item-title-row">
                  <span 
                    className="priority-dot"
                    style={{ backgroundColor: getPriorityColor(item.priority) }}
                  />
                  <h3>{item.title}</h3>
                  <span className="story-points">{item.story_points} pts</span>
                </div>
                <span 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(item.status) }}
                >
                  {item.status.replace('_', ' ')}
                </span>
              </div>
              {item.description && <p className="item-description">{item.description}</p>}
              <div className="item-meta">
                {item.epic_id && (
                  <span className="meta-tag">
                    📦 {epics.find(e => e.id === item.epic_id)?.name || 'Epic'}
                  </span>
                )}
                {item.sprint_id && (
                  <span className="meta-tag">
                    🏃 {sprints.find(s => s.id === item.sprint_id)?.name || 'Sprint'}
                  </span>
                )}
                {item.assignee && (
                  <span className="meta-tag">👤 {item.assignee}</span>
                )}
              </div>
              <div className="item-actions">
                <button 
                  className="btn-danger"
                  onClick={() => deleteItem(item.id)}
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

export default Backlog;
