import { NavLink } from 'react-router-dom'

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/upload', label: 'Upload', icon: '📤' },
  { path: '/reports', label: 'Reports', icon: '📋' },
  { path: '/sprints', label: 'Sprints', icon: '🏃' },
  { path: '/backlog', label: 'Backlog', icon: '📝' },
  { path: '/tickets', label: 'Tickets', icon: '🎫' },
]

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>GenAI Hub</h2>
        <p className="sidebar-subtitle">Support Quality Hub</p>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <p>v1.0.0</p>
      </div>
    </aside>
  )
}

export default Sidebar
