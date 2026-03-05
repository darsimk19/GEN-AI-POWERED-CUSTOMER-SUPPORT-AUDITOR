import { useState, useCallback } from 'react'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || ''

function Upload() {
  const [file, setFile] = useState(null)
  const [transcript, setTranscript] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [uploadType, setUploadType] = useState('audio')
  const [scoreResult, setScoreResult] = useState(null)

  const handleFileChange = useCallback((e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      const validTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/x-m4a', 'audio/mp4']
      const validExtensions = ['.mp3', '.wav', '.m4a', '.ogg', '.flac']
      const fileExt = selectedFile.name.toLowerCase().slice(selectedFile.name.lastIndexOf('.'))
      
      if (!validTypes.includes(selectedFile.type) && !validExtensions.includes(fileExt)) {
        setError('Invalid file type. Please upload MP3, WAV, M4A, OGG, or FLAC files.')
        return
      }
      setFile(selectedFile)
      setError(null)
    }
  }, [])

  const handleTranscriptChange = useCallback((e) => {
    setTranscript(e.target.value)
    setError(null)
  }, [])

  const handleUpload = async () => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      if (uploadType === 'audio') {
        if (!file) {
          setError('Please select an audio file')
          setLoading(false)
          return
        }
        
        const formData = new FormData()
        formData.append('file', file)
        
        const response = await axios.post(`${API_BASE}/upload/audio`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 120000
        })
        setTranscript(response.data.transcript || '')
        setResult(`Audio uploaded and transcribed successfully! (${response.data.size} bytes)`)
      } else if (uploadType === 'chat') {
        if (!transcript.trim()) {
          setError('Please enter a chat transcript')
          setLoading(false)
          return
        }
        
        // For chat, create a simple text file
        const blob = new Blob([transcript], { type: 'text/plain' })
        const chatFile = new File([blob], 'chat_transcript.txt', { type: 'text/plain' })
        
        const formData = new FormData()
        formData.append('file', chatFile)
        
        await axios.post(`${API_BASE}/upload/chat`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 30000
        })
        setResult('Chat transcript uploaded successfully!')
      } else {
        setError(uploadType === 'audio' ? 'Please select a file' : 'Please enter a transcript')
      }
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || 'Upload failed'
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleScore = async () => {
    if (!transcript.trim()) {
      setError('Please upload a transcript first')
      return
    }

    setLoading(true)
    setError(null)
    setScoreResult(null)

    try {
      const response = await axios.post(
        `${API_BASE}/score/`,
        { transcript },
        { timeout: 60000 }
      )
      setScoreResult(response.data)
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || 'Scoring failed'
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const clearForm = useCallback(() => {
    setFile(null)
    setTranscript('')
    setResult(null)
    setScoreResult(null)
    setError(null)
  }, [])

  const handleTypeChange = useCallback((newType) => {
    setUploadType(newType)
    clearForm()
  }, [clearForm])

  return (
    <div className="upload-container">
      <h1>Upload Interaction</h1>

      <div className="upload-form">
        <div className="form-group">
          <label htmlFor="upload-type">Upload Type</label>
          <select 
            id="upload-type"
            value={uploadType} 
            onChange={(e) => handleTypeChange(e.target.value)}
          >
            <option value="audio">Audio File (MP3, WAV, M4A)</option>
            <option value="chat">Chat Transcript</option>
          </select>
        </div>

        {uploadType === 'audio' ? (
          <div className="form-group">
            <label htmlFor="audio-file">Audio File</label>
            <div className="upload-area">
              <input 
                id="audio-file"
                type="file" 
                accept=".mp3,.wav,.m4a,.ogg,.flac,audio/*" 
                onChange={handleFileChange}
              />
              {file && <p className="file-name">Selected: {file.name}</p>}
              {!file && <p className="placeholder">Click to select audio file</p>}
            </div>
          </div>
        ) : (
          <div className="form-group">
            <label htmlFor="chat-transcript">Chat Transcript</label>
            <textarea 
              id="chat-transcript"
              value={transcript}
              onChange={handleTranscriptChange}
              placeholder="Paste customer support chat transcript here..."
              rows={10}
            />
          </div>
        )}

        <div className="button-group">
          <button 
            className="btn btn-primary" 
            onClick={handleUpload} 
            disabled={loading}
          >
            {loading ? 'Uploading...' : 'Upload'}
          </button>

          {transcript && (
            <button 
              className="btn btn-secondary" 
              onClick={handleScore} 
              disabled={loading}
            >
              {loading ? 'Scoring...' : 'Score Quality'}
            </button>
          )}

          {(transcript || file) && (
            <button 
              className="btn btn-outline" 
              onClick={clearForm}
              disabled={loading}
            >
              Clear
            </button>
          )}
        </div>

        {error && (
          <div className="error-message">{error}</div>
        )}

        {result && (
          <div className="success-message">{result}</div>
        )}

        {scoreResult && (
          <div className="score-result">
            <h3>Quality Score Results</h3>
            <div className="score-grid">
              <div className="score-item">
                <span className="score-label">Empathy</span>
                <span className="score-value">{scoreResult.empathy}/10</span>
              </div>
              <div className="score-item">
                <span className="score-label">Compliance</span>
                <span className="score-value">{scoreResult.compliance}/10</span>
              </div>
              <div className="score-item">
                <span className="score-label">Resolution</span>
                <span className="score-value">{scoreResult.resolution}/10</span>
              </div>
              <div className="score-item">
                <span className="score-label">Overall</span>
                <span className="score-value">{scoreResult.overall}/10</span>
              </div>
            </div>
            {scoreResult.violations && scoreResult.violations.length > 0 && (
              <div className="violations">
                <h4>Violations</h4>
                <ul>
                  {scoreResult.violations.map((v, i) => <li key={i}>{v}</li>)}
                </ul>
              </div>
            )}
            {scoreResult.suggestions && scoreResult.suggestions.length > 0 && (
              <div className="suggestions">
                <h4>Suggestions</h4>
                <ul>
                  {scoreResult.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Upload
