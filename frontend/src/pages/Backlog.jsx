import { useState, useEffect } from 'react'

const API_URL = 'http://localhost:8000'

function Backlog() {
  const [items, setItems] = useState([])
  const [epics, setEpics] = useState([])
  const [sprints, setSprints] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('all')
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'backlog',
    priority: 'medium',
    story_points: 0,
    sprint_id: null,
    epic_id: null,
    assignee: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [itemsRes, epicsRes, sprintsRes] = await Promise.all([
        fetch(`${API_URL}/backlog/items`),
        fetch(`${API_URL}/backlog/epics`),
        fetch(`${API_URL}/sprints/`)
      ])
      setItems(await itemsRes.json())
      setEpics(await epicsRes.json())
      setSprints(await sprintsRes.json())
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch(`${API_URL}/backlog/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (response.ok) {
        fetchData()
        setShowForm(false)
        setFormData({
          title: '',
          description: '',
          status: 'backlog',
          priority: 'medium',
          story_points: 0,
          sprint_id: null,
          epic_id: null,
          assignee: ''
        })
      }
    } catch (error) {
      console.error('Error creating item:', error)
    }
  }

  const deleteItem = async (id) => {
    try {
      await fetch(`${API_URL}/backlog/items/${id}`, { method: 'DELETE' })
      fetchData()
    } catch (error) {
      console.error('Error deleting item:', error)
    }
  }

  const getPriorityColor = (priority) => {
    const colors = {
      low: '#6c757d',
      medium: '#ffc107',
      high: '#fd7e14',
      critical: '#dc3545'
    }
    return colors[priority] || '#6c757d'
  }

  const filteredItems = filter === 'all' 
    ? items 
    : items.filter(item => item.status === filter)

  if (loading) return <div className="page-container">Loading...</div>

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Product Backlog</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add User Story'}
        </button>
      </div>

      <div className="filter-bar">
        <label>Filter by Status: </label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="backlog">Backlog</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {showForm && (
        <div className="card">
          <h2>Create New User Story</h2>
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
            <button type="submit" className="btn btn-primary">Create Story</button>
          </form>
        </div>
      )}

      <div className="backlog-list">
        {filteredItems.length === 0 ? (
          <p>No backlog items. Add your first user story!</p>
        ) : (
          filteredItems.map((item) => (
            <div key={item.id} className="card backlog-item">
              <div className="backlog-header">
                <h3>{item.title}</h3>
                <span 
                  className="badge" 
                  style={{ backgroundColor: getPriorityColor(item.priority) }}
                >
                  {item.priority}
                </span>
              </div>
              {item.description && <p>{item.description}</p>}
              <div className="backlog-meta">
                <span className="status-tag">{item.status}</span>
                <span>Points: {item.story_points}</span>
                {item.sprint_id && <span>Sprint: {sprints.find(s => s.id === item.sprint_id)?.name}</span>}
                {item.assignee && <span>Assignee: {item.assignee}</span>}
              </div>
              <button 
                className="btn btn-danger btn-sm"
                onClick={() => deleteItem(item.id)}
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Backlog
