# ✅ Pre-Deployment Checklist

## Before You Push to GitHub

### 1. Files Created ✅
- [x] `backend/Procfile` - Render start command
- [x] `backend/runtime.txt` - Python version
- [x] `backend/build.sh` - Build script
- [x] `backend/render.yaml` - Render configuration
- [x] `backend/requirements.txt` - Updated dependencies
- [x] `backend/app.py` - Fixed for Render (postgres:// → postgresql://)

### 2. Code Fixes Applied ✅
- [x] Database URL conversion for Render
- [x] Health check endpoint added
- [x] CORS configured
- [x] Environment variables handled
- [x] Error handling in place

### 3. Environment Variables Ready 📝

You'll need these for Render:

```bash
# Required
DATABASE_URL=<from-render-postgres>
GITHUB_TOKEN=<your-github-token>
SUPABASE_URL=<your-supabase-url>
SUPABASE_KEY=<your-supabase-key>

# Optional
SECRET_KEY=<generate-random-string>
```

**Get them ready:**
- [ ] GitHub token generated (Settings → Developer settings → Tokens)
- [ ] Supabase URL copied (Project Settings → API)
- [ ] Supabase key copied (service_role key)
- [ ] Secret key generated (`openssl rand -hex 32`)

### 4. Git Status Check

```bash
cd team1-dashboard

# Check what's changed
git status

# Should see:
# - backend/Procfile (new)
# - backend/runtime.txt (new)
# - backend/build.sh (new)
# - backend/render.yaml (new)
# - backend/requirements.txt (modified)
# - backend/app.py (modified)
# - RENDER_DEPLOY.md (new)
# - PRE_DEPLOY_CHECKLIST.md (new)
```

### 5. Test Locally (Optional but Recommended)

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Set environment variables
export DATABASE_URL="postgresql://user:pass@localhost/talent_hub"
export GITHUB_TOKEN="your_token"
export SUPABASE_URL="your_url"
export SUPABASE_KEY="your_key"

# Run the app
uvicorn app:app --reload

# Test in another terminal
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "..."
}
```

### 6. Commit and Push

```bash
# Add all changes
git add .

# Commit
git commit -m "Fix Render deployment issues and add deployment files"

# Push to GitHub
git push origin main
```

---

## Common Errors Fixed ✅

### ❌ Error: "postgres:// not supported"
**✅ Fixed:** App now converts `postgres://` to `postgresql://`

### ❌ Error: "No module named 'app'"
**✅ Fixed:** Added `Procfile` and `render.yaml` with correct paths

### ❌ Error: "Port binding failed"
**✅ Fixed:** Using `$PORT` environment variable

### ❌ Error: "Build failed"
**✅ Fixed:** Added `build.sh` script

### ❌ Error: "Health check failed"
**✅ Fixed:** Added `/health` endpoint

### ❌ Error: "Missing dependencies"
**✅ Fixed:** Updated `requirements.txt` with all needed packages

---

## Ready to Deploy? 🚀

### Quick Deploy Steps:

1. **Push to GitHub** (if not done)
   ```bash
   git push origin main
   ```

2. **Go to Render**
   - https://dashboard.render.com
   - New + → Web Service
   - Connect GitHub repo

3. **Configure**
   - Root Directory: `backend`
   - Build Command: `./build.sh`
   - Start Command: `uvicorn app:app --host 0.0.0.0 --port $PORT`

4. **Add Environment Variables**
   - Copy from your notes above

5. **Deploy!**
   - Click "Create Web Service"
   - Wait ~5 minutes

6. **Test**
   ```bash
   curl https://your-app.onrender.com/health
   ```

---

## Need Help?

See detailed guide: [RENDER_DEPLOY.md](./RENDER_DEPLOY.md)

---

## After Deployment ✅

- [ ] Health check passing
- [ ] API docs accessible (`/docs`)
- [ ] Database connected
- [ ] Frontend updated with API URL
- [ ] GitHub Actions configured
- [ ] Monitoring setup

---

**You're ready!** Follow [RENDER_DEPLOY.md](./RENDER_DEPLOY.md) for step-by-step instructions.

🚀 **Let's deploy!**
