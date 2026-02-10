# Chitkara Qualifier 1 - REST API

A production-ready REST API built with Node.js, Express, and Google Gemini AI for the Chitkara Qualifier 1 challenge.

## Features

- **POST /bfhl** - Handles 5 functional operations:
  - `fibonacci` - Generate Fibonacci sequence
  - `prime` - Filter prime numbers from array
  - `lcm` - Calculate Least Common Multiple
  - `hcf` - Calculate Highest Common Factor (GCD)
  - `AI` - Ask questions to Google Gemini AI
- **GET /health** - Server health check endpoint
- **GET /** - API information endpoint

## Project Structure

```
chitkara-qualifier/
├── src/
│   ├── routes/
│   │   └── bfhl.js
│   ├── controllers/
│   │   └── bfhlController.js
│   ├── services/
│   │   ├── mathService.js
│   │   └── aiService.js
│   ├── middleware/
│   │   └── validate.js
│   └── app.js
├── .env
├── .env.example
├── .gitignore
├── package.json
├── test.sh
└── index.js
```

## Setup Instructions

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd chitkara-qualifier
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and add your credentials:

```bash
cp .env.example .env
```

Edit `.env`:
```
PORT=3000
GEMINI_API_KEY=your_actual_gemini_api_key
OFFICIAL_EMAIL=your.email@chitkara.edu.in
```

**Get Gemini API Key:**
1. Visit https://makersuite.google.com/app/apikey
2. Create a new API key
3. Copy and paste into `.env`

### 3. Run Locally

```bash
# Production mode
npm start

# Development mode (with auto-reload)
npm run dev
```

Server will start on http://localhost:3000

### 4. Test the API

```bash
# Run all tests
bash test.sh

# Or test manually with curl
curl http://localhost:3000/health
```

## API Examples

### Fibonacci Sequence
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"fibonacci":7}'
```
Response:
```json
{
  "is_success": true,
  "official_email": "your.email@chitkara.edu.in",
  "data": [0,1,1,2,3,5,8]
}
```

### Prime Numbers Filter
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"prime":[2,4,7,9,11]}'
```
Response:
```json
{
  "is_success": true,
  "official_email": "your.email@chitkara.edu.in",
  "data": [2,7,11]
}
```

### LCM (Least Common Multiple)
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"lcm":[12,18,24]}'
```
Response:
```json
{
  "is_success": true,
  "official_email": "your.email@chitkara.edu.in",
  "data": 72
}
```

### HCF (Highest Common Factor)
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"hcf":[24,36,60]}'
```
Response:
```json
{
  "is_success": true,
  "official_email": "your.email@chitkara.edu.in",
  "data": 12
}
```

### AI Question
```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d '{"AI":"What is the capital city of Maharashtra?"}'
```
Response:
```json
{
  "is_success": true,
  "official_email": "your.email@chitkara.edu.in",
  "data": "Mumbai"
}
```

## Deployment

### Option 1: Render (Recommended)

1. Push your code to a **public** GitHub repository
2. Go to https://render.com and sign in
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Build Command**: `npm install`
   - **Start Command**: `node index.js`
6. Add Environment Variables:
   - `GEMINI_API_KEY`: your API key
   - `OFFICIAL_EMAIL`: your email
7. Click "Create Web Service"
8. Wait for deployment to complete
9. Copy the public URL (e.g., `https://chitkara-qualifier.onrender.com`)

### Option 2: Railway

1. Push your code to GitHub (public repo)
2. Go to https://railway.app and sign in
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Go to "Variables" tab and add:
   - `GEMINI_API_KEY`
   - `OFFICIAL_EMAIL`
6. Railway will auto-deploy
7. Go to "Settings" → "Generate Domain" to get public URL

## Security Features

- ✅ Helmet.js for security headers
- ✅ CORS configured
- ✅ Rate limiting (100 requests per 15 minutes)
- ✅ Request body size limit (10KB)
- ✅ Environment variables for secrets
- ✅ Input validation middleware
- ✅ Global error handling

## Validation Rules

- Request must have `Content-Type: application/json`
- Body must contain **exactly one key**
- Supported keys: `fibonacci`, `prime`, `lcm`, `hcf`, `AI`
- Each key has specific validation requirements (see test.sh for examples)

## Testing

Run the comprehensive test suite:
```bash
bash test.sh
```

This tests:
- All 5 operations (fibonacci, prime, lcm, hcf, AI)
- Edge cases (empty body, multiple keys, unknown keys)
- Error handling (wrong content-type, 404 routes)

## Pre-Submission Checklist

- [ ] `GET /health` returns 200 with `is_success: true`
- [ ] All math operations return correct results
- [ ] AI returns single word responses
- [ ] Validation rejects invalid inputs with appropriate errors
- [ ] `official_email` present in all successful responses
- [ ] GitHub repo is public
- [ ] `.env` is in `.gitignore`
- [ ] Deployed URL is accessible publicly
- [ ] `GEMINI_API_KEY` is in environment variables (not hardcoded)

## Tech Stack

- **Runtime**: Node.js ≥18.0.0
- **Framework**: Express.js
- **AI**: Google Gemini 2.0 Flash
- **Security**: Helmet, CORS, Rate Limiting
- **Environment**: dotenv

## License

ISC
