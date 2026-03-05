# GenAI Customer Support Quality Auditor

An AI-powered customer support quality auditor that uses LLMs, Whisper STT, and RAG to analyze and score customer support interactions.

## Project Structure

```
genai-support-quality-auditor/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application
│   │   ├── config.py             # Configuration settings
│   │   ├── routers/              # API routes
│   │   │   ├── auth.py           # Authentication
│   │   │   ├── upload.py         # File upload + Whisper STT
│   │   │   ├── score.py          # LLM scoring
│   │   │   ├── rag.py            # RAG search
│   │   │   ├── dashboard.py      # Dashboard analytics
│   │   │   └── alerts.py         # Critical alerts
│   │   ├── services/             # Business logic
│   │   │   ├── whisper_stt.py    # Audio transcription
│   │   │   ├── llm_scoring.py    # LLM quality scoring
│   │   │   ├── rag_engine.py     # RAG engine
│   │   │   └── report_generator.py
│   │   ├── db/                   # Database
│   │   │   ├── database.py
│   │   │   └── models.py
│   │   └── utils/
│   │       └── security.py       # JWT & password hashing
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Dashboard.jsx
    │   │   ├── Upload.jsx
    │   │   └── Reports.jsx
    │   ├── components/
    │   │   ├── ScoreCard.jsx
    │   │   ├── LineChart.jsx
    │   │   └── Sidebar.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── package.json
    └── vite.config.js
```

## Backend Setup

1. Navigate to the backend folder:
```
bash
cd genai-support-quality-auditor/backend
```

2. Create a virtual environment:
```
bash
python -m venv venv
```

3. Activate the virtual environment:
- Windows: `venv\Scripts\activate`
- Mac/Linux: `source venv/bin/activate`

4. Install dependencies:
```
bash
pip install -r requirements.txt
```

5. Create a `.env` file based on `.env.example`:
```
bash
copy .env.example .env
```

6. Edit `.env` and add your OpenAI API key:
```
OPENAI_API_KEY=your_openai_api_key_here
```

7. Run the backend server:
```
bash
uvicorn app.main:app --reload
```

The backend will run at http://localhost:8000

## Frontend Setup

1. Navigate to the frontend folder:
```
bash
cd genai-support-quality-auditor/frontend
```

2. Install dependencies:
```
bash
npm install
```

3. Run the development server:
```
bash
npm run dev
```

The frontend will run at http://localhost:5173

## API Endpoints

- `GET /` - Health check
- `POST /auth/register` - Register user
- `POST /auth/login` - Login user
- `POST /upload/audio` - Upload audio for transcription
- `POST /upload/chat` - Upload chat text
- `POST /score/` - Score transcript quality
- `GET /rag/?query=` - Search company policies
- `GET /dashboard/stats` - Get analytics
- `GET /alerts/critical?score=` - Check critical alerts

## Features

- **Audio Transcription**: Upload audio files (MP3, WAV, etc.) and get transcriptions using Whisper
- **LLM Scoring**: Evaluate support interactions on empathy, compliance, and resolution
- **RAG Engine**: Search company policies using semantic search
- **Dashboard**: View analytics and trends
- **Alerts**: Get notified about critical violations

## Tech Stack

- **Backend**: FastAPI, Python
- **Frontend**: React, Vite
- **Database**: SQLite (via SQLAlchemy)
- **AI/ML**: OpenAI GPT-4, Whisper, LangChain
- **Charts**: Recharts
