import { useState, useEffect } from 'react'

const API_URL = 'http://localhost:8000'

function Sprints() {
  const [sprints, setSprints] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    goal: '',
    start_date: '',
    end_date: '',
    status: 'planned'
  })

  useEffect(() => {
    fetchSprints()
  }, [])

  const fetchSprints = async () => {
    try {
      const response = await fetch(`${API_URL}/sprints/`)
      const data = await response.json()
      setSprints(data)
    } catch (error) {
      console.error('Error fetching sprints:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch(`${API_URL}/sprints/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (response.ok) {
        fetchSprints()
        setShowForm(false)
        setFormData({ name: '', goal: '', start_date: '', end_date: '', status: 'planned' })
      }
    } catch (error) {
      console.error('Error creating sprint:', error)
    }
  }

  const deleteSprint = async (id) => {
    try {
      await fetch(`${API_URL}/sprints/${id}`, { method: 'DELETE' })
      fetchSprints()
    } catch (error) {
      console.error('Error deleting sprint:', error)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      planned: '#6c757d',
      active: '#28a745',
      completed: '#007bff'
    }
    return colors[status] || '#6c757d'
  }

  if (loading) return <div className="page-container">Loading...</div>

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Sprint Management</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Create Sprint'}
        </button>
      </div>

      {showForm && (
        <div className="card">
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
            <div className="form-group">
              <label>Start Date</label>
              <input
                type="datetime-local"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>End Date</label>
              <input
                type="datetime-local"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                required
              />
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
            <button type="submit" className="btn btn-primary">Create Sprint</button>
          </form>
        </div>
      )}

      <div className="sprint-grid">
        {sprints.length === 0 ? (
          <p>No sprints yet. Create your first sprint!</p>
        ) : (
          sprints.map((sprint) => (
            <div key={sprint.id} className="card sprint-card">
              <div className="sprint-header">
                <h3>{sprint.name}</h3>
                <span 
                  className="badge" 
                  style={{ backgroundColor: getStatusColor(sprint.status) }}
                >
                  {sprint.status}
                </span>
              </div>
              {sprint.goal && <p className="sprint-goal">{sprint.goal}</p>}
              <div className="sprint-dates">
                <span>Start: {new Date(sprint.start_date).toLocaleDateString()}</span>
                <span>End: {new Date(sprint.end_date).toLocaleDateString()}</span>
              </div>
              <button 
                className="btn btn-danger btn-sm"
                onClick={() => deleteSprint(sprint.id)}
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

export default Sprints
