import { Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Upload from './pages/Upload'
import Reports from './pages/Reports'
import Sprints from './pages/Sprints'
import Backlog from './pages/Backlog'
import Tickets from './pages/Tickets'
import Sidebar from './components/Sidebar'
import './index.css'

function App() {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/sprints" element={<Sprints />} />
          <Route path="/backlog" element={<Backlog />} />
          <Route path="/tickets" element={<Tickets />} />
        </Routes>
      </div>
    </div>
  )
}

export default App
