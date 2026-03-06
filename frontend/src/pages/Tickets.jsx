import { useState, useEffect } from 'react';

const Tickets = () => {
  const [tickets, setTickets] = useState([]);
  const [backlogItems, setBacklogItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('all');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    assignee: '',
    backlog_item_id: null
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ticketsRes, itemsRes] = await Promise.all([
        fetch('http://localhost:8000/tickets/'),
        fetch('http://localhost:8000/backlog/items/')
      ]);
      setTickets(await ticketsRes.json());
      setBacklogItems(await itemsRes.json());
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/tickets/', {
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
          status: 'todo',
          priority: 'medium',
          assignee: '',
          backlog_item_id: null
        });
      }
    } catch (error) {
      console.error('Error creating ticket:', error);
    }
  };

  const deleteTicket = async (id) => {
    if (!confirm('Are you sure you want to delete this ticket?')) return;
    try {
      await fetch(`http://localhost:8000/tickets/${id}`, { method: 'DELETE' });
      fetchData();
    } catch (error) {
      console.error('Error deleting ticket:', error);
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
      case 'in_review': return '#8b5cf6';
      case 'in_progress': return '#3b82f6';
      case 'todo': return '#6b7280';
      default: return '#9ca3af';
    }
  };

  const filteredTickets = filter === 'all' 
    ? tickets 
    : tickets.filter(ticket => ticket.status === filter);

  if (loading) return <div className="loading">Loading tickets...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Task Board</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Ticket'}
        </button>
      </div>

      <div className="filter-bar">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({tickets.length})
        </button>
        <button 
          className={`filter-btn ${filter === 'todo' ? 'active' : ''}`}
          onClick={() => setFilter('todo')}
        >
          To Do ({tickets.filter(t => t.status === 'todo').length})
        </button>
        <button 
          className={`filter-btn ${filter === 'in_progress' ? 'active' : ''}`}
          onClick={() => setFilter('in_progress')}
        >
          In Progress ({tickets.filter(t => t.status === 'in_progress').length})
        </button>
        <button 
          className={`filter-btn ${filter === 'in_review' ? 'active' : ''}`}
          onClick={() => setFilter('in_review')}
        >
          In Review ({tickets.filter(t => t.status === 'in_review').length})
        </button>
        <button 
          className={`filter-btn ${filter === 'done' ? 'active' : ''}`}
          onClick={() => setFilter('done')}
        >
          Done ({tickets.filter(t => t.status === 'done').length})
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h2>Create New Ticket</h2>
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
                <label>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="in_review">In Review</option>
                  <option value="done">Done</option>
                </select>
              </div>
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
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Assignee</label>
                <input
                  type="text"
                  value={formData.assignee}
                  onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Related Story</label>
                <select
                  value={formData.backlog_item_id || ''}
                  onChange={(e) => setFormData({ ...formData, backlog_item_id: e.target.value ? parseInt(e.target.value) : null })}
                >
                  <option value="">No Story</option>
                  {backlogItems.map(item => (
                    <option key={item.id} value={item.id}>{item.title}</option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="btn-primary">Create Ticket</button>
          </form>
        </div>
      )}

      <div className="tickets-board">
        {filteredTickets.length === 0 ? (
          <p className="empty-state">No tickets found.</p>
        ) : (
          <div className="tickets-grid">
            {filteredTickets.map((ticket) => (
              <div key={ticket.id} className="ticket-card">
                <div className="ticket-header">
                  <div className="ticket-title-row">
                    <span 
                      className="priority-dot"
                      style={{ backgroundColor: getPriorityColor(ticket.priority) }}
                    />
                    <h3>{ticket.title}</h3>
                  </div>
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(ticket.status) }}
                  >
                    {ticket.status.replace('_', ' ')}
                  </span>
                </div>
                {ticket.description && <p className="ticket-description">{ticket.description}</p>}
                <div className="ticket-meta">
                  {ticket.assignee && (
                    <span className="meta-tag">👤 {ticket.assignee}</span>
                  )}
                  {ticket.backlog_item_id && (
                    <span className="meta-tag">
                      📝 {backlogItems.find(i => i.id === ticket.backlog_item_id)?.title || 'Story'}
                    </span>
                  )}
                </div>
                <div className="ticket-actions">
                  <button 
                    className="btn-danger"
                    onClick={() => deleteTicket(ticket.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Tickets;
