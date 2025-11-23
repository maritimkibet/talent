# 🚀 TALENT INTELLIGENCE HUB - Implementation Guide

## ✅ WHAT I'VE IMPLEMENTED FOR YOU

### 1. Backend API (FastAPI)
**Location**: `backend/app.py`

**Features Implemented**:
- ✅ Complete REST API with all endpoints
- ✅ Database models (PostgreSQL)
- ✅ County-based analytics
- ✅ Developer profiles with privacy (email masking)
- ✅ Repository tracking
- ✅ Grant management system
- ✅ Search functionality
- ✅ Heatmap data endpoints
- ✅ Analytics dashboard endpoints

**Endpoints Available**:
```
GET  /api/counties                    # List all counties
GET  /api/counties/:id/developers     # Developers by county
GET  /api/counties/:id/stats          # County statistics
GET  /api/developers                  # List developers
GET  /api/developers/:username        # Developer profile (masked email)
GET  /api/repositories                # List repositories
GET  /api/analytics/overview          # Dashboard overview
GET  /api/analytics/heatmap           # County heatmap data
GET  /api/grants                      # Available grants
GET  /api/search                      # Universal search
```

### 2. Enhanced GitHub Collector
**Location**: `backend/collectors/github_collector.py`

**Features**:
- ✅ Organization repository collection
- ✅ Commit history tracking
- ✅ User profile analysis
- ✅ Skill detection from repositories
- ✅ Specialization classification
- ✅ Activity score calculation
- ✅ Kenya county geocoding
- ✅ Language and topic analysis

### 3. Frontend Dashboard (Current)
**Location**: `site/`

**Features**:
- ✅ Clean, responsive UI
- ✅ Real GitHub data
- ✅ Search and filters
- ✅ Repository analytics
- ✅ Contributor leaderboard
- ✅ Theme toggle (dark/light)

---

## 📋 WHAT YOU NEED TO DO

### STEP 1: Set Up Database (PostgreSQL)

#### Option A: Local PostgreSQL
```bash
# Install PostgreSQL
sudo apt install postgresql postgresql-contrib  # Ubuntu/Debian
brew install postgresql  # macOS

# Start PostgreSQL
sudo service postgresql start  # Linux
brew services start postgresql  # macOS

# Create database
sudo -u postgres psql
CREATE DATABASE talent_hub;
CREATE USER talent_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE talent_hub TO talent_user;
\q
```

#### Option B: Cloud Database (Recommended)
Use one of these free options:
- **Supabase**: https://supabase.com (Free tier, PostgreSQL)
- **Railway**: https://railway.app (Free tier)
- **Neon**: https://neon.tech (Free tier, serverless PostgreSQL)

**Get your DATABASE_URL** (looks like):
```
postgresql://user:password@host:5432/database
```

### STEP 2: Install Backend Dependencies

```bash
cd team1-dashboard/backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# or
venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt
```

### STEP 3: Set Environment Variables

Create `.env` file in `backend/` folder:

```bash
# backend/.env

# Database
DATABASE_URL=postgresql://user:password@localhost/talent_hub

# GitHub API
GH_TOKEN=your_github_token_here

# Twitter API (optional for now)
TWITTER_BEARER_TOKEN=your_twitter_token_here

# Security
SECRET_KEY=your-secret-key-generate-a-random-string

# Organization
ORG_NAME=Talent-Index
```

**Generate SECRET_KEY**:
```python
import secrets
print(secrets.token_urlsafe(32))
```

### STEP 4: Run Database Migrations

```bash
cd backend

# The app will create tables automatically on first run
python app.py
```

### STEP 5: Collect Initial Data

Create `backend/collectors/initial_sync.py`:

```python
#!/usr/bin/env python3
import os
import sys
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from github_collector import GitHubCollector
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app import Developer, Repository, County, Base

# Setup
DATABASE_URL = os.getenv("DATABASE_URL")
GH_TOKEN = os.getenv("GH_TOKEN")

engine = create_engine(DATABASE_URL)
Session = sessionmaker(bind=engine)
db = Session()

collector = GitHubCollector(GH_TOKEN)

# Collect data
print("Fetching repositories...")
repos = collector.get_organization_repos("Talent-Index")

print(f"Found {len(repos)} repositories")
print("Processing...")

for repo_data in repos:
    # Save repository
    repo = Repository(
        name=repo_data["name"],
        full_name=repo_data["full_name"],
        language=repo_data.get("language"),
        stars=repo_data.get("stargazers_count", 0),
        is_private=repo_data.get("private", False)
    )
    db.add(repo)
    
    # Get commits and contributors
    owner, name = repo_data["full_name"].split("/")
    commits = collector.get_repo_commits(owner, name)
    
    # Process contributors
    contributors = {}
    for commit in commits:
        author = commit.get("author")
        if author:
            username = author.get("login")
            if username:
                contributors[username] = contributors.get(username, 0) + 1
    
    # Save developers
    for username, commit_count in contributors.items():
        existing = db.query(Developer).filter_by(github_username=username).first()
        
        if not existing:
            # Get user profile
            profile = collector.get_user_profile(username)
            if profile:
                user_repos = collector.get_user_repos(username)
                skills = collector.analyze_developer_skills(user_repos)
                activity_score = collector.calculate_activity_score(profile, user_repos)
                county = collector.geocode_location(profile.get("location", ""))
                
                developer = Developer(
                    github_username=username,
                    name=profile.get("name"),
                    email_encrypted=profile.get("email"),  # Encrypt this in production
                    specialization=skills["specialization"],
                    skills=skills,
                    total_commits=commit_count,
                    total_repos=len(user_repos),
                    activity_score=activity_score
                )
                db.add(developer)
        else:
            existing.total_commits += commit_count
    
    db.commit()
    print(f"Processed: {repo_data['name']}")

print("Data collection complete!")
db.close()
```

Run it:
```bash
python collectors/initial_sync.py
```

### STEP 6: Add Kenya Counties Data

Create `backend/data/kenya_counties.sql`:

```sql
INSERT INTO counties (name, code, population, latitude, longitude) VALUES
('Nairobi', 'NRB', 4397073, -1.2921, 36.8219),
('Mombasa', 'MBA', 1208333, -4.0435, 39.6682),
('Kisumu', 'KSM', 1155574, -0.0917, 34.7680),
('Nakuru', 'NKR', 2162202, -0.3031, 36.0800),
('Uasin Gishu', 'UGS', 1163186, 0.5199, 35.2698),
('Kiambu', 'KBU', 2417735, -1.1714, 36.8356),
('Machakos', 'MKS', 1421932, -1.5177, 37.2634),
('Meru', 'MRU', 1545714, 0.0469, 37.6556),
('Nyeri', 'NYR', 759164, -0.4197, 36.9475),
('Kakamega', 'KKG', 1867579, 0.2827, 34.7519);
-- Add more counties as needed
```

Load it:
```bash
psql $DATABASE_URL < backend/data/kenya_counties.sql
```

### STEP 7: Start the Backend Server

```bash
cd backend
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at: `http://localhost:8000`
API docs at: `http://localhost:8000/docs`

### STEP 8: Update Frontend to Use Backend API

Modify `site/assets/scripts.js`:

```javascript
// Change this line:
const response = await fetch('stats.json');

// To this:
const response = await fetch('http://localhost:8000/api/analytics/overview');
```

### STEP 9: Deploy to Production

#### Backend Deployment (Railway - Recommended)

1. **Sign up**: https://railway.app
2. **Create new project** → Deploy from GitHub
3. **Add PostgreSQL** database (automatic)
4. **Set environment variables**:
   - `GH_TOKEN`
   - `SECRET_KEY`
   - `ORG_NAME`
5. **Deploy** - Railway will auto-detect FastAPI

#### Frontend Deployment (Vercel - Recommended)

1. **Sign up**: https://vercel.com
2. **Import** your GitHub repository
3. **Set root directory**: `team1-dashboard/site`
4. **Deploy**

#### Custom Domain

1. **Buy domain** (Namecheap, Google Domains, etc.)
2. **Add to Vercel/Railway**:
   - Vercel: Settings → Domains
   - Railway: Settings → Domains
3. **Update DNS** records as instructed

---

## 🤖 AI FEATURES (Phase 2)

### What's Needed from ALAT Labs:

#### 1. Automated Data Collection
```python
# backend/automation/scheduler.py
import schedule
import time
from collectors.github_collector import GitHubCollector
from collectors.twitter_collector import TwitterCollector
from collectors.grant_scraper import GrantScraper

def daily_sync():
    """Run daily data synchronization"""
    print("Starting daily sync...")
    
    # GitHub sync
    github = GitHubCollector(os.getenv("GH_TOKEN"))
    github.sync_organization("Talent-Index")
    
    # Twitter sync (if available)
    # twitter = TwitterCollector(os.getenv("TWITTER_TOKEN"))
    # twitter.sync_developers()
    
    # Grant scraping
    # grants = GrantScraper()
    # grants.discover_new_grants()
    
    print("Daily sync complete!")

# Schedule jobs
schedule.every().day.at("02:00").do(daily_sync)
schedule.every().week.do(weekly_deep_analysis)

while True:
    schedule.run_pending()
    time.sleep(60)
```

#### 2. AI Classification Models
```python
# backend/ai/classifier.py
from sklearn.ensemble import RandomForestClassifier
import joblib

class DeveloperClassifier:
    def __init__(self):
        self.model = self.load_or_train_model()
    
    def classify_specialization(self, features):
        """Classify developer specialization using ML"""
        # Features: [repo_count, languages, topics, commits, etc.]
        prediction = self.model.predict([features])
        return prediction[0]
    
    def predict_growth_potential(self, developer_data):
        """Predict developer growth trajectory"""
        # ML model to predict future activity
        pass
```

#### 3. Grant Scraping
```python
# backend/collectors/grant_scraper.py
from bs4 import BeautifulSoup
import requests

class GrantScraper:
    def scrape_ethereum_foundation(self):
        """Scrape Ethereum Foundation grants"""
        url = "https://ethereum.org/en/community/grants/"
        # Scraping logic
        pass
    
    def scrape_gitcoin(self):
        """Scrape Gitcoin grants"""
        # API or scraping logic
        pass
    
    def categorize_grant(self, grant_text):
        """Use AI to categorize grant"""
        # NLP classification
        pass
```

#### 4. AI Query Assistant
```python
# backend/ai/query_assistant.py
from transformers import pipeline

class QueryAssistant:
    def __init__(self):
        self.nlp = pipeline("question-answering")
    
    def process_query(self, question):
        """Process natural language queries"""
        # "Show top 5 female developers in AI from Western Kenya"
        # Parse and execute query
        pass
```

---

## 📊 WHAT YOU'LL HAVE AFTER SETUP

### Working Features:
1. ✅ **Backend API** with all endpoints
2. ✅ **PostgreSQL database** with county data
3. ✅ **Automated GitHub data collection**
4. ✅ **Developer profiles** with masked emails
5. ✅ **County-based analytics**
6. ✅ **Repository tracking**
7. ✅ **Search functionality**
8. ✅ **Grant management system**
9. ✅ **Heatmap data** (ready for visualization)
10. ✅ **Activity scoring**

### Still Needed (Phase 2 with ALAT Labs):
- Twitter integration
- AI classification models
- Automated grant scraping
- Predictive analytics
- Natural language query assistant
- Advanced visualizations (heatmaps, charts)

---

## 🎯 QUICK START CHECKLIST

- [ ] Set up PostgreSQL database (local or cloud)
- [ ] Get DATABASE_URL
- [ ] Create `.env` file with all tokens
- [ ] Install backend dependencies
- [ ] Run backend server
- [ ] Load Kenya counties data
- [ ] Run initial data collection
- [ ] Test API endpoints at `/docs`
- [ ] Update frontend to use API
- [ ] Deploy backend to Railway
- [ ] Deploy frontend to Vercel
- [ ] Set up custom domain
- [ ] Schedule automated data collection

---

## 💰 COSTS

### Free Tier (Recommended for Start):
- **Database**: Supabase/Neon (Free)
- **Backend**: Railway (Free $5/month credit)
- **Frontend**: Vercel (Free)
- **Domain**: $10-15/year
- **Total**: ~$15/year

### Production (Paid):
- **Database**: $25/month (managed PostgreSQL)
- **Backend**: $20/month (Railway/Render)
- **Frontend**: Free (Vercel)
- **Domain**: $15/year
- **Total**: ~$45/month + $15/year

---

## 🆘 SUPPORT

If you get stuck:
1. Check API docs: `http://localhost:8000/docs`
2. Check logs: `tail -f backend/logs/app.log`
3. Test endpoints with Postman/Insomnia
4. Check database: `psql $DATABASE_URL`

---

**Current Status**: Backend and collectors are ready. You need to set up the database and environment variables to run everything.

**Estimated Setup Time**: 2-3 hours
**Estimated Full Deployment**: 1 day

Let me know when you're ready to start, and I'll help you through each step! 🚀
