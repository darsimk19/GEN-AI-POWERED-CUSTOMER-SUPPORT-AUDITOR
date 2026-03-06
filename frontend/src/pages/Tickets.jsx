import { useState, useEffect } from 'react'

const API_URL = 'http://localhost:8000'

function Tickets() {
  const [tasks, setTasks] = useState([])
  const [backlogItems, setBacklogItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('all')
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    assignee: '',
    backlog_item_id: null
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [tasksRes, backlogRes] = await Promise.all([
        fetch(`${API_URL}/tickets/`),
        fetch(`${API_URL}/backlog/items`)
      ])
      setTasks(await tasksRes.json())
      setBacklogItems(await backlogRes.json())
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch(`${API_URL}/tickets/`, {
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
          status: 'todo',
          priority: 'medium',
          assignee: '',
          backlog_item_id: null
        })
      }
    } catch (error) {
      console.error('Error creating task:', error)
    }
  }

  const deleteTask = async (id) => {
    try {
      await fetch(`${API_URL}/tickets/${id}`, { method: 'DELETE' })
      fetchData()
    } catch (error) {
      console.error('Error deleting task:', error)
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

  const getStatusColor = (status) => {
    const colors = {
      todo: '#6c757d',
      in_progress: '#ffc107',
      in_review: '#17a2b8',
      done: '#28a745'
    }
    return colors[status] || '#6c757d'
  }

  const filteredTasks = filter === 'all' 
    ? tasks 
    : tasks.filter(task => task.status === filter)

  // Group tasks by status for Kanban view
  const todoTasks = tasks.filter(t => t.status === 'todo')
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress')
  const inReviewTasks = tasks.filter(t => t.status === 'in_review')
  const doneTasks = tasks.filter(t => t.status === 'done')

  if (loading) return <div className="page-container">Loading...</div>

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Task Board</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Create Task'}
        </button>
      </div>

      <div className="filter-bar">
        <label>Filter by Status: </label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="in_review">In Review</option>
          <option value="done">Done</option>
        </select>
      </div>

      {showForm && (
        <div className="card">
          <h2>Create New Task</h2>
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
            <button type="submit" className="btn btn-primary">Create Task</button>
          </form>
        </div>
      )}

      {filter === 'all' ? (
        <div className="kanban-board">
          <div className="kanban-column">
            <h3>To Do <span className="count">{todoTasks.length}</span></h3>
            {todoTasks.map(task => (
              <div key={task.id} className="kanban-card">
                <div className="card-header">
                  <span 
                    className="badge" 
                    style={{ backgroundColor: getPriorityColor(task.priority) }}
                  >
                    {task.priority}
                  </span>
                </div>
                <h4>{task.title}</h4>
                {task.description && <p>{task.description}</p>}
                {task.assignee && <span className="assignee">@{task.assignee}</span>}
                <button 
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteTask(task.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
          <div className="kanban-column">
            <h3>In Progress <span className="count">{inProgressTasks.length}</span></h3>
            {inProgressTasks.map(task => (
              <div key={task.id} className="kanban-card">
                <div className="card-header">
                  <span 
                    className="badge" 
                    style={{ backgroundColor: getPriorityColor(task.priority) }}
                  >
                    {task.priority}
                  </span>
                </div>
                <h4>{task.title}</h4>
                {task.description && <p>{task.description}</p>}
                {task.assignee && <span className="assignee">@{task.assignee}</span>}
                <button 
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteTask(task.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
          <div className="kanban-column">
            <h3>In Review <span className="count">{inReviewTasks.length}</span></h3>
            {inReviewTasks.map(task => (
              <div key={task.id} className="kanban-card">
                <div className="card-header">
                  <span 
                    className="badge" 
                    style={{ backgroundColor: getPriorityColor(task.priority) }}
                  >
                    {task.priority}
                  </span>
                </div>
                <h4>{task.title}</h4>
                {task.description && <p>{task.description}</p>}
                {task.assignee && <span className="assignee">@{task.assignee}</span>}
                <button 
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteTask(task.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
          <div className="kanban-column">
            <h3>Done <span className="count">{doneTasks.length}</span></h3>
            {doneTasks.map(task => (
              <div key={task.id} className="kanban-card done">
                <div className="card-header">
                  <span 
                    className="badge" 
                    style={{ backgroundColor: getPriorityColor(task.priority) }}
                  >
                    {task.priority}
                  </span>
                </div>
                <h4>{task.title}</h4>
                {task.description && <p>{task.description}</p>}
                {task.assignee && <span className="assignee">@{task.assignee}</span>}
                <button 
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteTask(task.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="task-list">
          {filteredTasks.length === 0 ? (
            <p>No tasks found. Create your first task!</p>
          ) : (
            filteredTasks.map((task) => (
              <div key={task.id} className="card task-card">
                <div className="task-header">
                  <h3>{task.title}</h3>
                  <span 
                    className="badge" 
                    style={{ backgroundColor: getPriorityColor(task.priority) }}
                  >
                    {task.priority}
                  </span>
                </div>
                {task.description && <p>{task.description}</p>}
                <div className="task-meta">
                  <span 
                    className="status-tag"
                    style={{ backgroundColor: getStatusColor(task.status) }}
                  >
                    {task.status.replace('_', ' ')}
                  </span>
                  {task.assignee && <span>Assignee: {task.assignee}</span>}
                </div>
                <button 
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteTask(task.id)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default Tickets
