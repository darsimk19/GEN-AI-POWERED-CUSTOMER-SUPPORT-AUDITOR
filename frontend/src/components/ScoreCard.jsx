function ScoreCard({ 
  title, 
  value = 0, 
  max = 100, 
  icon,
  color,
  subtitle 
}) {
  const percentage = (value / max) * 100
  
  const getScoreClass = () => {
    if (percentage >= 80) return 'score-good'
    if (percentage >= 50) return 'score-medium'
    return 'score-poor'
  }

  const displayColor = color || (
    percentage >= 80 ? '#10b981' : 
    percentage >= 50 ? '#f59e0b' : '#ef4444'
  )

  return (
    <div className="score-card" style={{ borderLeftColor: displayColor }}>
      <div className="score-card-header">
        {icon && <span className="score-icon">{icon}</span>}
        <h3>{title}</h3>
      </div>
      <div className={`score-value ${getScoreClass()}`} style={{ color: displayColor }}>
        {typeof value === 'number' ? value.toFixed(1) : value}
        {max && <span className="score-max">/{max}</span>}
      </div>
      {subtitle && <p className="score-subtitle">{subtitle}</p>}
    </div>
  )
}

export default ScoreCard
