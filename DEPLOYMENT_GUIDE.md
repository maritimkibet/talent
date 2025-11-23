# 🚀 Deployment Guide - Talent Index Dashboard

Complete guide to deploy the Talent Index Dashboard to production.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Backend Deployment (Railway)](#backend-deployment)
3. [Frontend Deployment (Firebase)](#frontend-deployment)
4. [Automated Data Sync](#automated-data-sync)
5. [Environment Variables](#environment-variables)
6. [Monitoring & Maintenance](#monitoring)

---

## 🔧 Prerequisites

### Required Accounts
- ✅ GitHub account (for code and Actions)
- ✅ Supabase account (database)
- ✅ Railway account (backend API) - Alternative: Render, Heroku
- ✅ Firebase account (frontend hosting)

### Required Tools
```bash
# Install Node.js (v16+)
node --version

# Install Python (3.10+)
python3 --version

# Install Firebase CLI
npm install -g firebase-tools

# Install Railway CLI (optional)
npm install -g @railway/cli
```

---

## 🗄️ Backend Deployment (Railway)

### Option 1: Deploy to Railway (Recommended)

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **Create New Project**
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli
   
   # Login
   railway login
   
   # Initialize project
   cd backend
   railway init
   ```

3. **Add PostgreSQL Database**
   - In Railway dashboard, click "New"
   - Select "Database" → "PostgreSQL"
   - Copy the connection URL

4. **Set Environment Variables**
   ```bash
   railway variables set GITHUB_TOKEN=your_github_token
   railway variables set SUPABASE_URL=your_supabase_url
   railway variables set SUPABASE_KEY=your_supabase_key
   railway variables set DATABASE_URL=your_postgres_url
   ```

5. **Deploy Backend**
   ```bash
   # Create Procfile
   echo "web: gunicorn app:app" > Procfile
   
   # Add gunicorn to requirements
   echo "gunicorn==21.2.0" >> requirements.txt
   
   # Deploy
   railway up
   ```

6. **Get Your API URL**
   ```bash
   railway domain
   # Example: https://your-app.railway.app
   ```

### Option 2: Deploy to Render

1. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub

2. **Create New Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select `backend` directory

3. **Configure Service**
   ```yaml
   Name: talent-index-api
   Environment: Python 3
   Build Command: pip install -r requirements.txt
   Start Command: gunicorn app:app
   ```

4. **Add Environment Variables**
   - Go to "Environment" tab
   - Add all required variables

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete

---

## 🌐 Frontend Deployment (Firebase)

### 1. Setup Firebase Project

```bash
# Login to Firebase
firebase login

# Initialize Firebase in your project
cd team1-dashboard
firebase init

# Select:
# - Hosting
# - Use existing project or create new
# - Public directory: site
# - Single-page app: No
# - GitHub Actions: Yes (optional)
```

### 2. Configure Firebase

Edit `firebase.json`:
```json
{
  "hosting": {
    "public": "site",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "/api/**",
        "destination": "https://your-backend-url.railway.app/api/**"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(js|css|json)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      }
    ]
  }
}
```

### 3. Update API Endpoint

Edit `site/assets/scripts.js` to use your backend URL:
```javascript
const API_BASE_URL = 'https://your-backend-url.railway.app';

async function loadData() {
  // Use API_BASE_URL for API calls
  const response = await fetch(`${API_BASE_URL}/api/stats`);
  // ... rest of code
}
```

### 4. Deploy to Firebase

```bash
# Build/prepare your site
cd site
# No build step needed for static site

# Deploy
firebase deploy

# Your site will be live at:
# https://your-project.firebaseapp.com
```

### 5. Custom Domain (Optional)

```bash
# Add custom domain
firebase hosting:channel:deploy production --expires 30d

# In Firebase Console:
# 1. Go to Hosting
# 2. Click "Add custom domain"
# 3. Follow DNS setup instructions
```

---

## ⚙️ Automated Data Sync

### Setup GitHub Actions

1. **Add Repository Secrets**
   - Go to GitHub repo → Settings → Secrets and variables → Actions
   - Add these secrets:
     ```
     GH_TOKEN: Your GitHub personal access token
     SUPABASE_URL: Your Supabase project URL
     SUPABASE_KEY: Your Supabase service key
     FIREBASE_TOKEN: Your Firebase CI token
     ```

2. **Get Firebase Token**
   ```bash
   firebase login:ci
   # Copy the token and add to GitHub secrets
   ```

3. **Enable GitHub Actions**
   - The workflow file is already created at `.github/workflows/daily-sync.yml`
   - It will run automatically every day at 2 AM UTC
   - You can also trigger it manually from the Actions tab

4. **Test the Workflow**
   ```bash
   # Go to GitHub repo → Actions
   # Select "Daily Data Sync"
   # Click "Run workflow"
   ```

### Manual Sync

If you need to run sync manually:

```bash
cd backend

# Set environment variables
export GITHUB_TOKEN=your_token
export SUPABASE_URL=your_url
export SUPABASE_KEY=your_key

# Run sync
python automated_sync.py
```

---

## 🔐 Environment Variables

### Backend (.env)

```bash
# GitHub API
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx

# Supabase
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Database (if using separate PostgreSQL)
DATABASE_URL=postgresql://user:pass@host:5432/dbname

# API Configuration
PORT=8000
ENVIRONMENT=production
CORS_ORIGINS=https://your-frontend-url.web.app

# Rate Limiting
RATE_LIMIT_PER_MINUTE=60
```

### Frontend (No .env needed)

Frontend uses static JSON files. API calls go through backend.

---

## 📊 Monitoring & Maintenance

### Health Checks

1. **Backend Health**
   ```bash
   curl https://your-backend-url.railway.app/health
   ```

2. **Frontend Health**
   ```bash
   curl https://your-frontend-url.web.app
   ```

### Logs

**Railway Logs:**
```bash
railway logs
```

**Firebase Logs:**
```bash
firebase hosting:channel:list
```

**GitHub Actions Logs:**
- Go to repo → Actions → Select workflow run

### Database Monitoring

**Supabase Dashboard:**
- Go to https://app.supabase.com
- Select your project
- Check "Database" → "Logs"

### Performance Monitoring

**Add Sentry (Optional):**
```bash
# Install Sentry
pip install sentry-sdk

# Add to app.py
import sentry_sdk
sentry_sdk.init(
    dsn="your-sentry-dsn",
    traces_sample_rate=1.0
)
```

---

## 🔄 Update Workflow

### Updating Code

```bash
# 1. Make changes locally
git add .
git commit -m "Update feature"
git push origin main

# 2. Backend auto-deploys (Railway/Render)
# 3. Frontend: redeploy
firebase deploy

# 4. Data sync runs automatically daily
```

### Rollback

**Railway:**
```bash
railway rollback
```

**Firebase:**
```bash
firebase hosting:rollback
```

---

## 🐛 Troubleshooting

### Backend Not Responding

1. Check Railway/Render logs
2. Verify environment variables
3. Check database connection
4. Restart service

### Data Not Updating

1. Check GitHub Actions logs
2. Verify GitHub token is valid
3. Check Supabase connection
4. Run manual sync to test

### Frontend Not Loading

1. Check Firebase hosting status
2. Verify stats.json exists
3. Check browser console for errors
4. Clear cache and reload

---

## 📈 Scaling Considerations

### When to Scale

- **Backend**: When API response time > 1s
- **Database**: When queries take > 500ms
- **Frontend**: When CDN cache hit rate < 80%

### Scaling Options

1. **Backend**
   - Upgrade Railway plan
   - Add Redis caching
   - Use CDN for API responses

2. **Database**
   - Upgrade Supabase plan
   - Add read replicas
   - Implement connection pooling

3. **Frontend**
   - Use Firebase CDN (automatic)
   - Optimize images
   - Lazy load components

---

## ✅ Deployment Checklist

- [ ] Supabase database created and configured
- [ ] Backend deployed to Railway/Render
- [ ] Environment variables set
- [ ] Frontend deployed to Firebase
- [ ] Custom domain configured (optional)
- [ ] GitHub Actions secrets added
- [ ] Automated sync tested
- [ ] Health checks passing
- [ ] Monitoring setup
- [ ] Documentation updated

---

## 🎉 You're Live!

Your Talent Index Dashboard is now deployed and running!

**URLs:**
- Frontend: https://your-project.web.app
- Backend API: https://your-backend.railway.app
- Database: https://app.supabase.com/project/your-project

**Next Steps:**
1. Share the dashboard URL
2. Monitor the automated syncs
3. Gather user feedback
4. Plan Phase 2 features

Need help? Check the [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md) or open an issue on GitHub.
