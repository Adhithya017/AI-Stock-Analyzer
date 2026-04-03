# AI Stock News Analyzer

A full-stack AI-powered web application that analyzes stock market news sentiment using Groq AI and Tavily Search API. Built with a Bloomberg/trading terminal inspired dark theme.

## Tech Stack

- **Frontend**: React.js, Tailwind CSS, Recharts, Axios, React Router v6
- **Backend**: Java Spring Boot, Spring Data JPA, Spring Security, JWT Auth
- **Database**: MySQL (JPA/Hibernate auto-manages schema)
- **AI Model**: Groq API (llama-3.3-70b-versatile)
- **Web Search**: Tavily Search API

## Features

- JWT-based authentication (Register/Login)
- Stock symbol search with AI-powered sentiment analysis
- Real-time news fetching via Tavily API
- Per-article sentiment analysis (POSITIVE/NEGATIVE/NEUTRAL) via Groq AI
- Market Mood Score (0-100) with BULLISH/NEUTRAL/BEARISH classification
- AI-generated investor brief report
- Sentiment breakdown charts (Pie + Bar) using Recharts
- Analysis history saved per user in MySQL
- Dark trading terminal UI theme (#0a0f0a / #111811 / #00ff88)

## Setup

### Prerequisites

- Java 17+
- Maven 3.6+
- Node.js 18+
- MySQL 8.0+
- Groq API key
- Tavily API key

### Database Setup

```sql
CREATE DATABASE stock_analyzer_db;
```

### Backend Setup

1. Update `backend/src/main/resources/application.properties` with your credentials:
   - MySQL username/password
   - Groq API key
   - Tavily API key

2. Run the backend:
```bash
cd backend
mvn spring-boot:run
```

The backend runs on `http://localhost:8080`.

### Frontend Setup

1. Create a `.env` file in the `frontend/` directory:
```
VITE_API_URL=http://localhost:8080
```

2. Install dependencies and run:
```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:3000`.

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token

### Stock Analysis (JWT required)
- `POST /api/stock/analyze` - Analyze a stock symbol
- `GET /api/stock/history` - Get analysis history
- `GET /api/stock/analysis/{id}` - Get specific analysis details
