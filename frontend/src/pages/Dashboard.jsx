import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import LineChart from '../components/LineChart'
import ScoreCard from '../components/ScoreCard'

const API_BASE = import.meta.env.VITE_API_URL || ''

function Dashboard() {
  const [stats, setStats] = useState(null)
  const [trendsData, setTrendsData] = useState({ trends: [], period_days: 7 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchStats = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE}/dashboard/stats`)
      setStats(response.data)
    } catch (err) {
      console.error('Failed to load stats:', err)
      setError('Failed to load dashboard stats')
    }
  }, [])

  const fetchTrends = useCallback(async () => {
    try {
      const response = await axios.get(`${API_BASE}/dashboard/trends?days=7`)
      setTrendsData(response.data)
    } catch (err) {
      console.error('Failed to load trends:', err)
    }
  }, [])

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await Promise.all([fetchStats(), fetchTrends()])
      setLoading(false)
    }
    loadData()
  }, [fetchStats, fetchTrends])

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">Loading dashboard...</div>
      </div>
    )
  }

  const { trends } = trendsData

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      
      {error && <div className="error-message">{error}</div>}
      
      <div className="stats-grid">
        <ScoreCard
          title="Total Interactions"
          value={stats?.total_interactions || 0}
          icon="📊"
        />
        <ScoreCard
          title="Average Empathy"
          value={stats?.avg_empathy || 0}
          max={10}
          icon="💜"
        />
        <ScoreCard
          title="Average Compliance"
          value={stats?.avg_compliance || 0}
          max={10}
          icon="✅"
        />
        <ScoreCard
          title="Average Resolution"
          value={stats?.avg_resolution || 0}
          max={10}
          icon="🎯"
        />
        <ScoreCard
          title="Overall Score"
          value={stats?.avg_overall || 0}
          max={10}
          icon="⭐"
        />
      </div>

      {trends && trends.length > 0 && (
        <LineChart 
          data={trends} 
          title={`Quality Trends (Last ${trendsData.period_days} Days)`} 
        />
      )}

      {(!trends || trends.length === 0) && !loading && (
        <div className="no-data">
          <p>No trend data available. Upload transcripts to see trends.</p>
        </div>
      )}
    </div>
  )
}

export default Dashboard
