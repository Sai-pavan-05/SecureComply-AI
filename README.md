# SecureComply AI

An AI-Powered Security & Compliance Platform for Small Businesses. Built with FastAPI (Python) and React + Vite (TypeScript + Tailwind CSS).

## Tech Stack
- **Frontend**: React, Vite, TypeScript, Tailwind CSS, ECharts, Lucide Icons, Axios
- **Backend**: FastAPI, SQLAlchemy, SQLite (Dev) / PostgreSQL (Prod/Supabase), ReportLab (PDF generation)
- **Deployment**: Vercel Monorepo (React Static Build + Python Serverless Functions)

---

## Features

1. **Vulnerability Scanner**: Active network scanning (missing security HTTP headers, open TCP ports, unencrypted HTTP vs HTTPS protocols) and realistic simulation of container/code scans (SQL injection, XSS, exposed cloud credentials).
2. **AI Security Assistant**: Real-time virtual security advisor explaining vulnerabilities, showing attack vectors, secure code fixes, and OWASP references (utilizes Google Gemini API when `GEMINI_API_KEY` is provided, otherwise falls back to a local knowledge base).
3. **Compliance Center**: Interactive tracking matrices for **GDPR, SOC 2, ISO 27001, HIPAA, and PCI DSS**. Persists progress states directly to database tables.
4. **PDF Reports**: Generates professional, download-ready security compliance PDFs detailing executive summaries, overall security scores, risk-level metrics, and code remediation codeblocks.
5. **Team Collaboration**: Staff roster dashboard allowing invitation of developers and delegation of specific vulnerabilities to assignees.

---

## Getting Started

### Local Development

#### 1. Setup and Install Frontend Dependencies
```bash
npm install
```

#### 2. Create Python Virtual Environment and Install Backend Packages
```bash
# Initialize virtual environment in api folder
python -m venv api/.venv

# Windows:
api\.venv\Scripts\pip install -r api/requirements.txt

# macOS/Linux:
api/.venv/bin/pip install -r api/requirements.txt
```

#### 3. Start the FastAPI Backend
```bash
# Windows:
api\.venv\Scripts\uvicorn api.index:app --reload

# macOS/Linux:
api/.venv/bin/uvicorn api.index:app --reload
```
The API server will run on `http://127.0.5.1:8000` (SQLite will create `securecomply.db` in the api/ directory).

#### 4. Start the React Frontend
```bash
npm run dev
```
Open `http://localhost:5173` to access the platform.

---

## Deploying to Vercel

The application is structured for instant Vercel monorepo hosting. Vercel compiles the frontend static site, builds the serverless Python functions in `api/index.py`, and maps them under the `/api/*` path via `vercel.json`.

1. Run the Vercel CLI from the root folder:
   ```bash
   npx vercel
   ```
2. Log in and configure the prompts.
3. Link a Cloud PostgreSQL database (like **Supabase**) by adding the `DATABASE_URL` environment variable in your Vercel Project Dashboard.
4. Optionally, add `GEMINI_API_KEY` as an environment variable to enable full Gemini LLM intelligence for the AI Security Assistant.

---

## Pushing to GitHub

To push the codebase to your GitHub account:

```bash
git init
git add .
git commit -m "feat: Initial commit of SecureComply AI platform"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```
