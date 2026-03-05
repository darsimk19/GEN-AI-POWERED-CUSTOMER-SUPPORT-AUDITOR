import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import ScoreCard from '../components/ScoreCard'

const API_BASE = import.meta.env.VITE_API_URL || ''

function Reports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')

  const fetchReports = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE}/reports/`, {
        params: { filter }
      })
      setReports(response.data)
    } catch (err) {
      console.error('Failed to fetch reports:', err)
      setError('Failed to load reports. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => {
    setLoading(true)
    fetchReports()
  }, [fetchReports])

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981' // green
    if (score >= 60) return '#f59e0b' // yellow
    return '#ef4444' // red
  }

  if (loading) {
    return (
      <div className="reports-container">
        <div className="loading">Loading reports...</div>
      </div>
    )
  }

  return (
    <div className="reports-container">
      <h1>Quality Reports</h1>
      
      <div className="reports-filter">
        <label htmlFor="filter-select">Filter:</label>
        <select 
          id="filter-select"
          value={filter} 
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Reports</option>
          <option value="critical">Critical Only</option>
          <option value="excellent">Excellent (80+)</option>
          <option value="this-week">This Week</option>
          <option value="this-month">This Month</option>
        </select>
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      {reports.length === 0 && !error && (
        <div className="no-data">
          <p>No reports found. Upload and score some interactions to generate reports.</p>
        </div>
      )}
      
      {reports.map((report) => (
        <div key={report.id} className="report-card">
          <div className="report-header">
            <h3>Report #{report.id}</h3>
            <span className="report-date">{report.date}</span>
          </div>
          
          <div className="scores-grid">
            <ScoreCard 
              title="Overall" 
              value={report.overall_score} 
              max={100}
              color={getScoreColor(report.overall_score)}
            />
            <ScoreCard 
              title="Empathy" 
              value={report.empathy_score} 
              max={10}
              color={getScoreColor(report.empathy_score * 10)}
            />
            <ScoreCard 
              title="Compliance" 
              value={report.compliance_score} 
              max={10}
              color={getScoreColor(report.compliance_score * 10)}
            />
            <ScoreCard 
              title="Resolution" 
              value={report.resolution_score} 
              max={10}
              color={getScoreColor(report.resolution_score * 10)}
            />
          </div>
          
          {report.feedback && (
            <div className="report-feedback">
              <h4>Feedback</h4>
              <p>{report.feedback}</p>
            </div>
          )}

          {report.violations && report.violations.length > 0 && (
            <div className="report-violations">
              <h4>Violations</h4>
              <ul>
                {report.violations.map((violation, idx) => (
                  <li key={idx} className="violation-item">{violation}</li>
                ))}
              </ul>
            </div>
          )}

          {report.suggestions && report.suggestions.length > 0 && (
            <div className="report-suggestions">
              <h4>Suggestions</h4>
              <ul>
                {report.suggestions.map((suggestion, idx) => (
                  <li key={idx} className="suggestion-item">{suggestion}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default Reports
