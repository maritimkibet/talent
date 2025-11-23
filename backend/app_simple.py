#!/usr/bin/env python3
"""
Talent Intelligence Hub - Simple Backend API (No Database)
Works with Firebase and stats.json
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import os
import json
from datetime import datetime

# FastAPI app
app = FastAPI(title="Talent Intelligence Hub API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure this properly in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load stats from file (or fetch from Firebase)
def load_stats():
    """Load stats from stats.json file"""
    try:
        stats_file = os.path.join(os.path.dirname(__file__), '../site/stats.json')
        with open(stats_file, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return {
            "repos": [],
            "leaderboards": {},
            "generated_at": datetime.utcnow().isoformat()
        }

@app.get("/")
async def root():
    return {
        "message": "Talent Intelligence Hub API",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint for Render"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat()
    }

@app.get("/api/stats")
async def get_stats():
    """Get all statistics"""
    stats = load_stats()
    return stats

@app.get("/api/repos")
async def get_repos(
    limit: Optional[int] = 100,
    language: Optional[str] = None
):
    """Get repositories with optional filters"""
    stats = load_stats()
    repos = stats.get("repos", [])
    
    # Filter by language if specified
    if language:
        repos = [r for r in repos if r.get("language") == language]
    
    # Limit results
    repos = repos[:limit]
    
    return {
        "total": len(repos),
        "repos": repos
    }

@app.get("/api/contributors")
async def get_contributors(limit: Optional[int] = 50):
    """Get top contributors"""
    stats = load_stats()
    contributors = stats.get("leaderboards", {}).get("top_contributors_30d", [])
    
    return {
        "total": len(contributors),
        "contributors": contributors[:limit]
    }

@app.get("/api/analytics/overview")
async def get_analytics_overview():
    """Get dashboard overview statistics"""
    stats = load_stats()
    repos = stats.get("repos", [])
    
    # Calculate statistics
    total_repos = len(repos)
    total_commits = sum(r.get("commits_count", 0) for r in repos)
    
    # Get unique contributors
    all_contributors = set()
    for repo in repos:
        for contributor in repo.get("contributors", []):
            all_contributors.add(contributor.get("login"))
    
    return {
        "total_repositories": total_repos,
        "total_commits": total_commits,
        "total_contributors": len(all_contributors),
        "generated_at": stats.get("generated_at")
    }

@app.get("/api/languages")
async def get_languages():
    """Get language distribution"""
    stats = load_stats()
    repos = stats.get("repos", [])
    
    # Count languages
    languages = {}
    for repo in repos:
        lang = repo.get("language")
        if lang:
            languages[lang] = languages.get(lang, 0) + 1
    
    # Sort by count
    sorted_languages = sorted(
        languages.items(),
        key=lambda x: x[1],
        reverse=True
    )
    
    return {
        "total_languages": len(languages),
        "languages": [
            {"name": lang, "count": count}
            for lang, count in sorted_languages
        ]
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
