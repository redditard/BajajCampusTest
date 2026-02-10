# Chitkara Qualifier 1 — Coding Agent Instructions
> Date: 10 Feb 2026 | Time Limit: 120 min | Stack: Node.js + Express + Google Gemini

---

## Your Mission

Build and deploy two REST API endpoints:
- `POST /bfhl` — handles 5 functional keys: `fibonacci`, `prime`, `lcm`, `hcf`, `AI`
- `GET /health` — returns server health status

The API must be **publicly accessible** (deployed, not localhost), **crash-proof**, and **strictly structured**.

---

## Non-Negotiables (You Will Be Auto-Graded On These)

- Every successful response **must** contain `is_success: true` and `official_email`
- Every error response **must** contain `is_success: false` and an appropriate HTTP status code
- The `POST /bfhl` body must contain **exactly one key** — reject everything else
- The `AI` key must return a **single word** — no punctuation, no spaces, no explanation
- **Never crash** — all async handlers must be wrapped in try/catch
- API key must **never** be hardcoded — use environment variables only

---

## Project Structure

Create this exact layout:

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

---

## Environment Variables

```env
PORT=3000
GEMINI_API_KEY=your_gemini_api_key_here
OFFICIAL_EMAIL=your.email@chitkara.edu.in
```

`.gitignore` must include: `node_modules/`, `.env`

`.env.example` must include all keys with placeholder values (no real secrets).

---

## Dependencies

```json
{
  "dependencies": {
    "express": "^4.18.0",
    "@google/generative-ai": "^0.21.0",
    "dotenv": "^16.0.0",
    "cors": "^2.8.5",
    "helmet": "^7.0.0",
    "express-rate-limit": "^7.0.0"
  },
  "engines": {
    "node": ">=18.0.0"
  },
  "scripts": {
    "start": "node index.js",
    "dev": "node --watch index.js"
  }
}
```

---

## File Specifications

### `index.js`
- Load `dotenv` before anything else: `require('dotenv').config()`
- Import app, listen on `process.env.PORT || 3000`
- Log: `Server running on port {PORT}`

---

### `src/app.js`
Apply middleware in this exact order:

1. `app.set('trust proxy', 1)` — required for Railway/Render
2. Request logger: `console.log(timestamp, method, path)`
3. `helmet()` — security headers
4. `cors({ origin: '*', methods: ['GET', 'POST'], allowedHeaders: ['Content-Type'] })`
5. `express.json({ limit: '10kb' })`
6. `express.urlencoded({ extended: false })`
7. `rateLimit({ windowMs: 15 * 60 * 1000, max: 100, message: { is_success: false, error: 'Too many requests' } })`

Routes:
- `app.use('/bfhl', require('./routes/bfhl'))`
- `GET /health` → `200` `{ is_success: true, official_email: process.env.OFFICIAL_EMAIL }`
- `GET /` → `200` `{ is_success: true, message: 'API running', endpoints: ['POST /bfhl', 'GET /health'] }`

Error handlers (after routes):
- **404**: `(req, res) => res.status(404).json({ is_success: false, error: 'Route not found' })`
- **Global error**: `(err, req, res, next) => res.status(err.status || 500).json({ is_success: false, error: err.message || 'Internal server error' })`

---

### `src/services/mathService.js`

All functions are **pure**, **synchronous**, **no external dependencies**.

#### `fibonacci(n)` → Array
| Condition | Behaviour |
|---|---|
| `n < 0` | throw `Error("n must be non-negative")` |
| `n === 0` | return `[]` |
| `n === 1` | return `[0]` |
| `n === 7` | return `[0,1,1,2,3,5,8]` ✓ |

Use **iterative** approach (not recursive).

#### `primeFilter(arr)` → Array
| Condition | Behaviour |
|---|---|
| Empty array | return `[]` |
| Non-integer elements | throw `Error("all elements must be integers")` |
| `[2,4,7,9,11]` | return `[2,7,11]` ✓ |

Rules: `1` is NOT prime. `2` IS prime. Use trial division up to `√n`.

#### `lcm(arr)` → Integer
| Condition | Behaviour |
|---|---|
| `arr.length < 2` | throw `Error("need at least 2 numbers")` |
| Array contains `0` | throw `Error("LCM undefined for zero")` |
| `[12,18,24]` | return `72` ✓ |

Formula: `lcm(a,b) = Math.abs(a*b) / gcd(a,b)` → reduce array.

#### `hcf(arr)` → Integer
| Condition | Behaviour |
|---|---|
| `arr.length < 2` | throw `Error("need at least 2 numbers")` |
| `[24,36,60]` | return `12` ✓ |

Shared GCD helper: `gcd(a, b) = b === 0 ? a : gcd(b, a % b)`

**Exports:** `module.exports = { fibonacci, primeFilter, lcm, hcf }`

---

### `src/services/aiService.js`

```js
const { GoogleGenerativeAI } = require('@google/generative-ai')
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
```

#### `askAI(question)` → String (single word)
| Condition | Behaviour |
|---|---|
| Empty/blank question | throw `Error("Question cannot be empty")` |
| `GEMINI_API_KEY` not set | throw `Error("GEMINI_API_KEY not configured")` |
| API error | throw `Error("AI service unavailable: " + err.message)` |

Prompt template to send to Gemini:
```
Answer the following question with EXACTLY ONE WORD only.
No punctuation, no explanation, just one word.
Question: {question}
```

Single-word guarantee (apply after receiving response):
```js
const singleWord = responseText.trim().split(/\s+/)[0].replace(/[^a-zA-Z0-9]/g, '')
```

**Exports:** `module.exports = { askAI }`

---

### `src/middleware/validate.js`

Export function: `validateBfhlInput(req, res, next)`

Apply checks **in this order**, return immediately on first failure:

#### 1. Content-Type check
```
Header doesn't include 'application/json'
→ 415 { is_success: false, error: 'Content-Type must be application/json' }
```

#### 2. Body existence check
```
!req.body or not a plain object or is an array
→ 400 { is_success: false, error: 'Request body must be a JSON object' }
```

#### 3. Key count check
```
0 keys → 400 { is_success: false, error: 'Request body must contain exactly one key' }
2+ keys → 400 { is_success: false, error: 'Request body must contain exactly one key, got multiple' }
```

#### 4. Per-key validation

**`fibonacci`**
```
Not integer         → 400 "fibonacci value must be an integer"
value < 0           → 400 "fibonacci value must be non-negative"
value > 100         → 400 "fibonacci value too large (max 100)"
```

**`prime`**
```
Not array           → 400 "prime value must be an array"
Empty array         → 400 "prime array must not be empty"
Non-integer element → 400 "prime array must contain only integers"
```

**`lcm`**
```
Not array           → 400 "lcm value must be an array"
Length < 2          → 400 "lcm array must contain at least 2 numbers"
Non-integer element → 400 "lcm array must contain only integers"
Array contains 0    → 400 "lcm is undefined when array contains 0"
```

**`hcf`**
```
Not array           → 400 "hcf value must be an array"
Length < 2          → 400 "hcf array must contain at least 2 numbers"
Non-integer element → 400 "hcf array must contain only integers"
```

**`AI`**
```
Not string          → 400 "AI value must be a string"
Empty/blank string  → 400 "AI question cannot be empty"
Length > 500        → 400 "AI question too long (max 500 chars)"
```

**Unknown key**
```
→ 400 { is_success: false, error: `Unknown key: ${key}. Allowed: fibonacci, prime, lcm, hcf, AI` }
```

**Exports:** `module.exports = { validateBfhlInput }`

---

### `src/routes/bfhl.js`

```js
const router = require('express').Router()
const { handlePost } = require('../controllers/bfhlController')
const { validateBfhlInput } = require('../middleware/validate')

router.post('/', validateBfhlInput, handlePost)

module.exports = router
```

---

### `src/controllers/bfhlController.js`

```js
const EMAIL = process.env.OFFICIAL_EMAIL || 'student@chitkara.edu.in'
const successResponse = (data) => ({ is_success: true, official_email: EMAIL, data })
```

`handlePost(req, res)` must be `async`. Wrap entirely in try/catch.

Switch on `key`:
| Key | Call | Response data |
|---|---|---|
| `fibonacci` | `fibonacci(value)` | Array |
| `prime` | `primeFilter(value)` | Array |
| `lcm` | `lcm(value)` | Integer |
| `hcf` | `hcf(value)` | Integer |
| `AI` | `await askAI(value)` | String |

On catch: `res.status(500).json({ is_success: false, error: 'Internal server error' })`

**Exports:** `module.exports = { handlePost }`

---

## Expected Request/Response Reference

### `POST /bfhl`

```jsonc
// fibonacci
Request:  { "fibonacci": 7 }
Response: { "is_success": true, "official_email": "you@chitkara.edu.in", "data": [0,1,1,2,3,5,8] }

// prime
Request:  { "prime": [2,4,7,9,11] }
Response: { "is_success": true, "official_email": "you@chitkara.edu.in", "data": [2,7,11] }

// lcm
Request:  { "lcm": [12,18,24] }
Response: { "is_success": true, "official_email": "you@chitkara.edu.in", "data": 72 }

// hcf
Request:  { "hcf": [24,36,60] }
Response: { "is_success": true, "official_email": "you@chitkara.edu.in", "data": 12 }

// AI
Request:  { "AI": "What is the capital city of Maharashtra?" }
Response: { "is_success": true, "official_email": "you@chitkara.edu.in", "data": "Mumbai" }
```

### `GET /health`
```json
{ "is_success": true, "official_email": "you@chitkara.edu.in" }
```

---

## Self-Verification Step

After building, add this block to the bottom of `mathService.js` and run it:

```js
if (require.main === module) {
  const assert = (cond, msg) => { if (!cond) throw new Error(`FAIL: ${msg}`) }
  assert(JSON.stringify(fibonacci(7)) === '[0,1,1,2,3,5,8]', 'fibonacci(7)')
  assert(JSON.stringify(fibonacci(0)) === '[]', 'fibonacci(0)')
  assert(JSON.stringify(fibonacci(1)) === '[0]', 'fibonacci(1)')
  assert(JSON.stringify(primeFilter([2,4,7,9,11])) === '[2,7,11]', 'primeFilter')
  assert(JSON.stringify(primeFilter([])) === '[]', 'primeFilter empty')
  assert(lcm([12,18,24]) === 72, 'lcm')
  assert(hcf([24,36,60]) === 12, 'hcf')
  console.log('✅ All math assertions passed')
}
```

Run: `node src/services/mathService.js` → must print `✅ All math assertions passed`

---

## `test.sh` — Full Curl Test Suite

Create this file in project root and run after `npm run dev`:

```bash
#!/bin/bash
BASE="http://localhost:3000"
echo "--- GET /health ---"
curl -s $BASE/health | python3 -m json.tool

echo -e "\n--- fibonacci(7) ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"fibonacci":7}' | python3 -m json.tool

echo -e "\n--- prime filter ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"prime":[2,4,7,9,11]}' | python3 -m json.tool

echo -e "\n--- lcm ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"lcm":[12,18,24]}' | python3 -m json.tool

echo -e "\n--- hcf ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"hcf":[24,36,60]}' | python3 -m json.tool

echo -e "\n--- AI ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"AI":"What is the capital city of Maharashtra?"}' | python3 -m json.tool

echo -e "\n--- EDGE: empty body ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{}' | python3 -m json.tool

echo -e "\n--- EDGE: multiple keys ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"fibonacci":5,"prime":[2,3]}' | python3 -m json.tool

echo -e "\n--- EDGE: unknown key ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"random":"value"}' | python3 -m json.tool

echo -e "\n--- EDGE: wrong content-type ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: text/plain" -d '{"fibonacci":5}' | python3 -m json.tool

echo -e "\n--- EDGE: 404 route ---"
curl -s $BASE/nonexistent | python3 -m json.tool
```

Run: `bash test.sh`

---

## Deployment Checklist

### Render (recommended)
1. Push repo to GitHub (must be **public**)
2. render.com → New Web Service → Connect repo
3. Build command: `npm install`
4. Start command: `node index.js`
5. Add env vars: `GEMINI_API_KEY`, `OFFICIAL_EMAIL`
6. Deploy → copy `https://your-app.onrender.com`

### Railway (alternative)
1. railway.app → New Project → Deploy from GitHub
2. Variables tab → add `GEMINI_API_KEY`, `OFFICIAL_EMAIL`
3. Deploy → copy public URL

---

## Submission Requirements

Provide both:
- **GitHub URL** — public repo with full source code
- **Deployed API URL** — live base URL (e.g. `https://chitkara-qualifier.onrender.com`)

---

## Pre-Submission Checklist

- [ ] `GET /health` → `200` with `is_success: true` and `official_email`
- [ ] `POST /bfhl` fibonacci returns `[0,1,1,2,3,5,8]` for input `7`
- [ ] `POST /bfhl` prime returns `[2,7,11]` for input `[2,4,7,9,11]`
- [ ] `POST /bfhl` lcm returns `72` for input `[12,18,24]`
- [ ] `POST /bfhl` hcf returns `12` for input `[24,36,60]`
- [ ] `POST /bfhl` AI returns a single word for a question
- [ ] Empty body → `400` with `is_success: false`
- [ ] Multiple keys → `400` with `is_success: false`
- [ ] Unknown key → `400` with `is_success: false`
- [ ] `official_email` present in **every** successful response
- [ ] GitHub repo is **public**
- [ ] Deployed URL is live (not ngrok)
- [ ] `GEMINI_API_KEY` is in env vars, **not committed to code**
