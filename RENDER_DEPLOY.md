# 🚀 Render Deployment Guide

## Quick Deploy to Render (15 minutes)

### Prerequisites
- GitHub account
- Render account (sign up at https://render.com)
- Supabase account (for database)

---

## Step 1: Prepare Your Repository

### 1.1 Commit All Changes
```bash
cd team1-dashboard
git add .
git commit -m "Prepare for Render deployment"
git push origin main
```

### 1.2 Verify Files Exist
Make sure these files are in your `backend/` directory:
- ✅ `app.py`
- ✅ `requirements.txt`
- ✅ `Procfile`
- ✅ `runtime.txt`
- ✅ `build.sh`
- ✅ `render.yaml`

---

## Step 2: Deploy to Render

### 2.1 Create New Web Service

1. Go to https://dashboard.render.com
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Select your repository: `team1-dashboard`

### 2.2 Configure Service

**Basic Settings:**
```
Name: talent-index-api
Region: Oregon (US West)
Branch: main
Root Directory: backend
Runtime: Python 3
```

**Build & Deploy:**
```
Build Command: ./build.sh
Start Command: uvicorn app:app --host 0.0.0.0 --port $PORT
```

**Instance Type:**
```
Free (or Starter if you need more resources)
```

### 2.3 Add Environment Variables

Click **"Advanced"** → **"Add Environment Variable"**

Add these variables:

```bash
# Required
DATABASE_URL=<your-render-postgres-url>
GITHUB_TOKEN=<your-github-token>
SUPABASE_URL=<your-supabase-url>
SUPABASE_KEY=<your-supabase-key>

# Optional but recommended
SECRET_KEY=<generate-random-string>
PYTHON_VERSION=3.10.13
```

**How to get these values:**

1. **DATABASE_URL**: 
   - Create a PostgreSQL database in Render (see Step 3)
   - Copy the "Internal Database URL"

2. **GITHUB_TOKEN**:
   - Go to GitHub → Settings → Developer settings → Personal access tokens
   - Generate new token with `repo` and `read:org` scopes
   - Copy the token

3. **SUPABASE_URL & SUPABASE_KEY**:
   - Go to your Supabase project
   - Settings → API
   - Copy "Project URL" and "service_role key"

4. **SECRET_KEY**:
   - Generate random string: `openssl rand -hex 32`
   - Or use: https://randomkeygen.com/

---

## Step 3: Create PostgreSQL Database

### 3.1 Create Database

1. In Render dashboard, click **"New +"** → **"PostgreSQL"**
2. Configure:
   ```
   Name: talent-index-db
   Database: talent_hub
   User: talent_user
   Region: Oregon (same as web service)
   Plan: Free
   ```
3. Click **"Create Database"**

### 3.2 Get Database URL

1. Wait for database to be created (~2 minutes)
2. Click on the database
3. Copy **"Internal Database URL"**
4. Go back to your web service
5. Add it as `DATABASE_URL` environment variable

---

## Step 4: Deploy

1. Click **"Create Web Service"**
2. Wait for deployment (~5 minutes)
3. Watch the logs for any errors

### Expected Log Output:
```
==> Building...
==> Installing dependencies...
==> Running build.sh...
==> Starting service...
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:10000
```

---

## Step 5: Verify Deployment

### 5.1 Check Health Endpoint

Your service URL will be: `https://talent-index-api.onrender.com`

Test it:
```bash
curl https://talent-index-api.onrender.com/health
```

Expected response:
```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2025-11-23T..."
}
```

### 5.2 Check API Docs

Visit: `https://talent-index-api.onrender.com/docs`

You should see the FastAPI interactive documentation.

---

## Step 6: Common Issues & Fixes

### Issue 1: Build Fails - "No module named 'app'"

**Fix:** Make sure Root Directory is set to `backend`

### Issue 2: Database Connection Error

**Fix:** 
1. Check DATABASE_URL is correct
2. Make sure it starts with `postgresql://` not `postgres://`
3. The app.py already handles this conversion

### Issue 3: "Port already in use"

**Fix:** Make sure Start Command uses `$PORT`:
```bash
uvicorn app:app --host 0.0.0.0 --port $PORT
```

### Issue 4: Import Errors

**Fix:** Check requirements.txt has all dependencies:
```bash
# In backend directory
pip install -r requirements.txt
```

### Issue 5: Health Check Fails

**Fix:** 
1. Check database is running
2. Verify DATABASE_URL is correct
3. Check logs for specific error

---

## Step 7: Update Frontend

### 7.1 Update API URL in Frontend

Edit `site/assets/scripts.js`:

```javascript
// Add at the top of the file
const API_BASE_URL = 'https://talent-index-api.onrender.com';

// Update loadData function to use API if needed
async function loadData() {
  try {
    // For now, still use stats.json
    const response = await fetch('stats.json');
    // ... rest of code
  } catch (error) {
    console.error('Error loading data:', error);
  }
}
```

### 7.2 Deploy Frontend to Firebase

```bash
cd team1-dashboard
firebase deploy
```

---

## Step 8: Setup Automated Sync

### 8.1 Add Render Deploy Hook

1. In Render dashboard, go to your web service
2. Settings → Deploy Hook
3. Copy the deploy hook URL

### 8.2 Update GitHub Actions

Edit `.github/workflows/daily-sync.yml`:

Add after the sync step:
```yaml
- name: Trigger Render Deploy
  run: |
    curl -X POST ${{ secrets.RENDER_DEPLOY_HOOK }}
```

### 8.3 Add GitHub Secret

1. Go to GitHub repo → Settings → Secrets
2. Add new secret:
   - Name: `RENDER_DEPLOY_HOOK`
   - Value: Your Render deploy hook URL

---

## 🎉 You're Live!

Your API is now deployed at:
```
https://talent-index-api.onrender.com
```

### Test Your Endpoints:

```bash
# Health check
curl https://talent-index-api.onrender.com/health

# Get counties
curl https://talent-index-api.onrender.com/api/counties

# Get analytics
curl https://talent-index-api.onrender.com/api/analytics/overview

# API docs
open https://talent-index-api.onrender.com/docs
```

---

## 📊 Monitoring

### View Logs
1. Go to Render dashboard
2. Click on your service
3. Click "Logs" tab

### Metrics
1. Click "Metrics" tab
2. View CPU, Memory, Request rate

### Alerts
1. Settings → Notifications
2. Add email for deployment failures

---

## 🔄 Updating Your App

### Automatic Deploys
Render automatically deploys when you push to `main`:

```bash
git add .
git commit -m "Update feature"
git push origin main
```

### Manual Deploy
1. Go to Render dashboard
2. Click "Manual Deploy" → "Deploy latest commit"

### Rollback
1. Go to "Events" tab
2. Find previous successful deploy
3. Click "Rollback to this version"

---

## 💰 Costs

### Free Tier Includes:
- ✅ 750 hours/month (enough for 1 service)
- ✅ Automatic SSL
- ✅ Custom domains
- ✅ Automatic deploys
- ⚠️ Spins down after 15 min of inactivity
- ⚠️ Cold start: ~30 seconds

### Upgrade to Starter ($7/month):
- ✅ Always on (no spin down)
- ✅ Faster performance
- ✅ More resources

---

## 🆘 Troubleshooting

### Check Logs
```bash
# View recent logs
render logs -s talent-index-api

# Follow logs in real-time
render logs -s talent-index-api -f
```

### Restart Service
1. Render dashboard → Your service
2. "Manual Deploy" → "Clear build cache & deploy"

### Database Issues
1. Check database is running
2. Verify connection string
3. Check database logs

### Still Having Issues?

1. Check Render status: https://status.render.com
2. Check logs for specific errors
3. Verify all environment variables are set
4. Test locally first: `uvicorn app:app --reload`

---

## 📞 Support

- **Render Docs**: https://render.com/docs
- **Render Community**: https://community.render.com
- **This Project**: Open an issue on GitHub

---

## ✅ Deployment Checklist

- [ ] Repository pushed to GitHub
- [ ] Render account created
- [ ] PostgreSQL database created
- [ ] Environment variables set
- [ ] Web service deployed
- [ ] Health check passing
- [ ] API docs accessible
- [ ] Frontend updated with API URL
- [ ] GitHub Actions configured
- [ ] Monitoring setup

---

**Deployment Time**: ~15 minutes
**Cost**: Free tier available
**Difficulty**: Easy

**You're ready to go!** 🚀
