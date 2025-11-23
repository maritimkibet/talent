# 🚀 Quick Deploy - Get Live in 30 Minutes!

Follow these steps to deploy your Talent Index Dashboard right now.

---

## ⚡ Quick Start (30 minutes)

### Step 1: Deploy Backend (10 min)

#### Option A: Railway (Recommended)
```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login
railway login

# 3. Deploy
cd backend
railway init
railway up

# 4. Add environment variables in Railway dashboard
# GITHUB_TOKEN=your_token
# SUPABASE_URL=your_url
# SUPABASE_KEY=your_key

# 5. Get your URL
railway domain
# Copy this URL: https://your-app.railway.app
```

#### Option B: Render (Alternative)
1. Go to https://render.com
2. Click "New +" → "Web Service"
3. Connect GitHub repo
4. Select `backend` folder
5. Add environment variables
6. Click "Create Web Service"
7. Copy your URL

---

### Step 2: Deploy Frontend (10 min)

```bash
# 1. Install Firebase CLI
npm install -g firebase-tools

# 2. Login
firebase login

# 3. Initialize (if not done)
cd team1-dashboard
firebase init hosting
# Select: Use existing project or create new
# Public directory: site
# Single-page app: No

# 4. Deploy
firebase deploy

# 5. Your site is live!
# https://your-project.web.app
```

---

### Step 3: Setup Automated Sync (10 min)

```bash
# 1. Get Firebase token
firebase login:ci
# Copy the token

# 2. Add GitHub Secrets
# Go to: GitHub repo → Settings → Secrets → Actions
# Add these secrets:
```

**Required Secrets:**
- `GH_TOKEN` - Your GitHub personal access token
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_KEY` - Your Supabase service key
- `FIREBASE_TOKEN` - Token from step 1

```bash
# 3. Test the workflow
# Go to: GitHub → Actions → Daily Data Sync → Run workflow

# 4. Done! Sync runs daily at 2 AM UTC
```

---

## 🎯 Verification

### Check Backend
```bash
curl https://your-backend-url.railway.app/health
# Should return: {"status": "healthy"}
```

### Check Frontend
Open in browser: `https://your-project.web.app`

Should see:
- ✅ Dashboard loads
- ✅ Stats cards show data
- ✅ Charts render
- ✅ Search works
- ✅ County map displays

### Check Automated Sync
- Go to GitHub → Actions
- Should see "Daily Data Sync" workflow
- Status should be green ✅

---

## 🔧 Quick Fixes

### Backend Not Working?
```bash
# Check logs
railway logs

# Restart service
railway restart
```

### Frontend Not Loading?
```bash
# Redeploy
firebase deploy --only hosting

# Check status
firebase hosting:channel:list
```

### Sync Not Running?
1. Check GitHub Actions logs
2. Verify all secrets are set
3. Run manually to test

---

## 📋 Environment Variables Reference

### Backend (.env)
```bash
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
PORT=8000
```

### GitHub Secrets
```
GH_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
FIREBASE_TOKEN=1//xxxxxxxxxxxxxxxxxxxx
```

---

## ✅ Post-Deployment Checklist

- [ ] Backend deployed and responding
- [ ] Frontend deployed and loading
- [ ] GitHub Actions configured
- [ ] Automated sync tested
- [ ] Custom domain added (optional)
- [ ] Monitoring setup
- [ ] Team notified
- [ ] Documentation updated

---

## 🎉 You're Live!

**Your Dashboard:**
- Frontend: https://your-project.web.app
- Backend: https://your-backend.railway.app

**Share it:**
```
🎉 Talent Index Dashboard is now live!

📊 View the dashboard: https://your-project.web.app
🔄 Auto-updates daily
📈 Tracking Kenyan tech talent

Built with ❤️ for the developer community
```

---

## 📞 Need Help?

1. Check [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for detailed instructions
2. Check [FEATURES_COMPLETED.md](./FEATURES_COMPLETED.md) for feature list
3. Open an issue on GitHub
4. Review logs for errors

---

**Estimated Time:** 30 minutes
**Difficulty:** Easy
**Cost:** Free tier available on all platforms

Let's go! 🚀
