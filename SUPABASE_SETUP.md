# 🚀 Supabase Setup Guide - Quick Start

## ✅ What You Have
- Supabase Project URL: `https://wgnbpcskgggdfavhoyyy.supabase.co`
- Anon Key: (you have this)
- Service Key: (get from Supabase dashboard)

## 📋 STEP-BY-STEP SETUP (15 minutes)

### STEP 1: Get Your Database Password

1. Go to Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Go to **Settings** → **Database**
4. Find **Connection String** section
5. Copy the **URI** (it will look like):
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.wgnbpcskgggdfavhoyyy.supabase.co:5432/postgres
   ```
6. Replace `[YOUR-PASSWORD]` with your actual database password

### STEP 2: Run Database Setup

1. Go to Supabase Dashboard
2. Click **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the entire contents of `backend/supabase_setup.sql`
5. Paste into the SQL editor
6. Click **Run** (or press Ctrl+Enter)

You should see: ✅ Success. No rows returned

This creates:
- All database tables (counties, developers, repositories, grants)
- All 47 Kenya counties with population data
- Indexes for performance
- Row Level Security policies
- Triggers for auto-updating stats

### STEP 3: Create Environment File

Create `backend/.env` file:

```bash
# Copy from .env.example
cp backend/.env.example backend/.env
```

Edit `backend/.env` and fill in:

```bash
# Supabase Configuration
SUPABASE_URL=https://wgnbpcskgggdfavhoyyy.supabase.co
SUPABASE_KEY=your_anon_key_from_supabase
SUPABASE_SERVICE_KEY=your_service_key_from_supabase

# Database URL (get from Supabase Settings → Database)
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.wgnbpcskgggdfavhoyyy.supabase.co:5432/postgres

# GitHub Token (you already have this)
GH_TOKEN=your_github_token

# Generate a random secret key
SECRET_KEY=run_this_in_python: import secrets; print(secrets.token_urlsafe(32))

# Organization
ORG_NAME=Talent-Index
```

**To get Service Key:**
1. Supabase Dashboard → Settings → API
2. Copy **service_role** key (keep this secret!)

**To generate SECRET_KEY:**
```bash
python3 -c "import secrets; print(secrets.token_urlsafe(32))"
```

### STEP 4: Install Backend Dependencies

```bash
cd team1-dashboard/backend

# Create virtual environment
python3 -m venv venv

# Activate it
source venv/bin/activate  # Mac/Linux
# or
venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt
```

### STEP 5: Test Database Connection

Create `backend/test_connection.py`:

```python
#!/usr/bin/env python3
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

print("Testing database connection...")
print(f"URL: {DATABASE_URL[:50]}...")

try:
    engine = create_engine(DATABASE_URL)
    with engine.connect() as conn:
        result = conn.execute(text("SELECT COUNT(*) FROM counties"))
        count = result.scalar()
        print(f"✅ Connection successful!")
        print(f"✅ Found {count} counties in database")
        
        # Test developers table
        result = conn.execute(text("SELECT COUNT(*) FROM developers"))
        dev_count = result.scalar()
        print(f"✅ Found {dev_count} developers in database")
        
except Exception as e:
    print(f"❌ Connection failed: {e}")
```

Run it:
```bash
python test_connection.py
```

You should see:
```
✅ Connection successful!
✅ Found 47 counties in database
✅ Found 0 developers in database
```

### STEP 6: Collect Initial Data

Create `backend/sync_data.py`:

```python
#!/usr/bin/env python3
import os
import sys
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from collectors.github_collector import GitHubCollector
from app import Developer, Repository, Base

load_dotenv()

# Setup
DATABASE_URL = os.getenv("DATABASE_URL")
GH_TOKEN = os.getenv("GH_TOKEN")
ORG_NAME = os.getenv("ORG_NAME", "Talent-Index")

print(f"Connecting to database...")
engine = create_engine(DATABASE_URL)
Session = sessionmaker(bind=engine)
db = Session()

print(f"Initializing GitHub collector...")
collector = GitHubCollector(GH_TOKEN)

print(f"Fetching repositories from {ORG_NAME}...")
repos = collector.get_organization_repos(ORG_NAME)
print(f"Found {len(repos)} repositories")

processed = 0
for repo_data in repos:
    try:
        # Check if repo already exists
        existing = db.query(Repository).filter_by(full_name=repo_data["full_name"]).first()
        if existing:
            print(f"⏭️  Skipping {repo_data['name']} (already exists)")
            continue
        
        # Save repository
        repo = Repository(
            name=repo_data["name"],
            full_name=repo_data["full_name"],
            language=repo_data.get("language"),
            stars=repo_data.get("stargazers_count", 0),
            is_private=repo_data.get("private", False)
        )
        db.add(repo)
        db.commit()
        
        processed += 1
        print(f"✅ Processed: {repo_data['name']} ({processed}/{len(repos)})")
        
    except Exception as e:
        print(f"❌ Error processing {repo_data['name']}: {e}")
        db.rollback()

print(f"\n✅ Data sync complete! Processed {processed} repositories")
db.close()
```

Run it:
```bash
python sync_data.py
```

### STEP 7: Start the Backend Server

```bash
cd backend
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

### STEP 8: Test the API

Open your browser to:
- **API Docs**: http://localhost:8000/docs
- **Test endpoint**: http://localhost:8000/api/counties

You should see JSON data with all 47 Kenya counties!

### STEP 9: Update Frontend

Edit `site/assets/scripts.js` and change the API URL:

```javascript
// Find this line (around line 25):
const response = await fetch('stats.json');

// Replace with:
const API_URL = 'http://localhost:8000';  // or your deployed URL
const response = await fetch(`${API_URL}/api/analytics/overview`);
```

### STEP 10: Test Everything Together

1. **Backend running**: http://localhost:8000
2. **Frontend running**: http://localhost:8082 (your existing server)
3. **Check browser console** (F12) for any errors

---

## 🎉 YOU'RE DONE!

You now have:
- ✅ Supabase PostgreSQL database with all tables
- ✅ 47 Kenya counties loaded
- ✅ Backend API running
- ✅ GitHub data collection working
- ✅ Frontend connected to backend

---

## 🚀 NEXT STEPS

### Deploy Backend (Railway)

1. Go to https://railway.app
2. Click **New Project** → **Deploy from GitHub**
3. Select your repository
4. Add **PostgreSQL** (Railway will auto-configure)
5. Add environment variables:
   - `SUPABASE_URL`
   - `SUPABASE_KEY`
   - `DATABASE_URL` (use Supabase URL)
   - `GH_TOKEN`
   - `SECRET_KEY`
6. Deploy!

Your API will be at: `https://your-app.railway.app`

### Deploy Frontend (Vercel)

1. Go to https://vercel.com
2. Import your GitHub repository
3. Set **Root Directory**: `team1-dashboard/site`
4. Add environment variable:
   - `NEXT_PUBLIC_API_URL=https://your-app.railway.app`
5. Deploy!

Your dashboard will be at: `https://your-app.vercel.app`

---

## 🐛 Troubleshooting

### "Connection refused"
- Check DATABASE_URL is correct
- Check Supabase project is active
- Check password in connection string

### "Authentication failed"
- Check SUPABASE_KEY is correct
- Check you're using service_role key for backend

### "Table doesn't exist"
- Run the SQL setup script again in Supabase SQL Editor

### "No data showing"
- Run `python sync_data.py` to collect data
- Check API at http://localhost:8000/docs

---

## 📊 Verify Setup

Run these commands to verify everything:

```bash
# Check database
python test_connection.py

# Check data collection
python sync_data.py

# Start backend
uvicorn app:app --reload

# In another terminal, test API
curl http://localhost:8000/api/counties
```

---

**Estimated Time**: 15-20 minutes
**Difficulty**: Easy (copy-paste mostly)

Need help? Check the error messages and let me know! 🆘
