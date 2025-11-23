#!/usr/bin/env python3
"""
Talent Intelligence Hub - Backend API
FastAPI backend with PostgreSQL database
"""

from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy import create_engine, Column, Integer, String, DateTime, Boolean, JSON, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime, timedelta
import os
from passlib.context import CryptContext
import jwt

# Database setup
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@localhost/talent_hub")

# Fix for Render's postgres:// URL (needs to be postgresql://)
if DATABASE_URL and DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Security
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-this")
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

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

# Database Models
class County(Base):
    __tablename__ = "counties"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    code = Column(String, unique=True)
    population = Column(Integer)
    latitude = Column(Float)
    longitude = Column(Float)
    developer_count = Column(Integer, default=0)
    total_commits = Column(Integer, default=0)

class Developer(Base):
    __tablename__ = "developers"
    
    id = Column(Integer, primary_key=True, index=True)
    github_username = Column(String, unique=True, index=True)
    name = Column(String)
    email_encrypted = Column(String)  # Encrypted email
    county_id = Column(Integer)
    twitter_username = Column(String, nullable=True)
    specialization = Column(String, nullable=True)
    skills = Column(JSON)
    total_commits = Column(Integer, default=0)
    total_repos = Column(Integer, default=0)
    activity_score = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_updated = Column(DateTime, default=datetime.utcnow)

class Repository(Base):
    __tablename__ = "repositories"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    full_name = Column(String, unique=True)
    owner_id = Column(Integer)
    language = Column(String, nullable=True)
    stars = Column(Integer, default=0)
    commits_count = Column(Integer, default=0)
    is_private = Column(Boolean, default=False)
    county_id = Column(Integer, nullable=True)
    last_activity = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)

class Grant(Base):
    __tablename__ = "grants"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    description = Column(String)
    category = Column(String)  # AI, Blockchain, Climate, etc.
    amount = Column(String, nullable=True)
    deadline = Column(DateTime, nullable=True)
    url = Column(String)
    source = Column(String)  # Ethereum Foundation, Gitcoin, etc.
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

# Pydantic Models
class CountyResponse(BaseModel):
    id: int
    name: str
    code: str
    developer_count: int
    total_commits: int
    
    class Config:
        from_attributes = True

class DeveloperResponse(BaseModel):
    id: int
    github_username: str
    name: Optional[str]
    county_id: Optional[int]
    specialization: Optional[str]
    total_commits: int
    activity_score: float
    
    class Config:
        from_attributes = True

class RepositoryResponse(BaseModel):
    id: int
    name: str
    full_name: str
    language: Optional[str]
    commits_count: int
    stars: int
    
    class Config:
        from_attributes = True

class GrantResponse(BaseModel):
    id: int
    title: str
    description: str
    category: str
    url: str
    deadline: Optional[datetime]
    
    class Config:
        from_attributes = True

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Helper functions
def mask_email(email: str) -> str:
    """Mask email for privacy"""
    if not email:
        return ""
    username, domain = email.split('@')
    return f"{username[:2]}***@{domain}"

def mask_phone(phone: str) -> str:
    """Mask phone number for privacy"""
    if not phone or len(phone) < 10:
        return ""
    return f"{phone[:3]}******{phone[-3:]}"

# API Endpoints

@app.get("/")
async def root():
    return {
        "message": "Talent Intelligence Hub API",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint for Render"""
    try:
        # Test database connection
        db = SessionLocal()
        db.execute("SELECT 1")
        db.close()
        return {
            "status": "healthy",
            "database": "connected",
            "timestamp": datetime.utcnow().isoformat()
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "database": "disconnected",
            "error": str(e),
            "timestamp": datetime.utcnow().isoformat()
        }

@app.get("/api/counties", response_model=List[CountyResponse])
async def get_counties(db: Session = Depends(get_db)):
    """Get all counties with developer statistics"""
    counties = db.query(County).all()
    return counties

@app.get("/api/counties/{county_id}/developers")
async def get_county_developers(
    county_id: int,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get developers in a specific county"""
    developers = db.query(Developer).filter(
        Developer.county_id == county_id
    ).offset(skip).limit(limit).all()
    return developers

@app.get("/api/counties/{county_id}/stats")
async def get_county_stats(county_id: int, db: Session = Depends(get_db)):
    """Get detailed statistics for a county"""
    county = db.query(County).filter(County.id == county_id).first()
    if not county:
        raise HTTPException(status_code=404, detail="County not found")
    
    developers = db.query(Developer).filter(Developer.county_id == county_id).all()
    repos = db.query(Repository).filter(Repository.county_id == county_id).all()
    
    # Calculate statistics
    languages = {}
    for repo in repos:
        if repo.language:
            languages[repo.language] = languages.get(repo.language, 0) + 1
    
    specializations = {}
    for dev in developers:
        if dev.specialization:
            specializations[dev.specialization] = specializations.get(dev.specialization, 0) + 1
    
    return {
        "county": county,
        "total_developers": len(developers),
        "total_repositories": len(repos),
        "total_commits": sum(d.total_commits for d in developers),
        "top_languages": sorted(languages.items(), key=lambda x: x[1], reverse=True)[:5],
        "specializations": specializations,
        "avg_activity_score": sum(d.activity_score for d in developers) / len(developers) if developers else 0
    }

@app.get("/api/developers", response_model=List[DeveloperResponse])
async def get_developers(
    skip: int = 0,
    limit: int = 100,
    specialization: Optional[str] = None,
    county_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Get developers with optional filters"""
    query = db.query(Developer)
    
    if specialization:
        query = query.filter(Developer.specialization == specialization)
    if county_id:
        query = query.filter(Developer.county_id == county_id)
    
    developers = query.offset(skip).limit(limit).all()
    return developers

@app.get("/api/developers/{username}")
async def get_developer(username: str, db: Session = Depends(get_db)):
    """Get developer profile (with masked email)"""
    developer = db.query(Developer).filter(
        Developer.github_username == username
    ).first()
    
    if not developer:
        raise HTTPException(status_code=404, detail="Developer not found")
    
    # Mask sensitive data
    response = {
        "github_username": developer.github_username,
        "name": developer.name,
        "specialization": developer.specialization,
        "skills": developer.skills,
        "total_commits": developer.total_commits,
        "total_repos": developer.total_repos,
        "activity_score": developer.activity_score,
        "email": mask_email(developer.email_encrypted) if developer.email_encrypted else None
    }
    
    return response

@app.get("/api/repositories", response_model=List[RepositoryResponse])
async def get_repositories(
    skip: int = 0,
    limit: int = 100,
    language: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get repositories with optional filters"""
    query = db.query(Repository)
    
    if language:
        query = query.filter(Repository.language == language)
    
    repos = query.order_by(Repository.commits_count.desc()).offset(skip).limit(limit).all()
    return repos

@app.get("/api/analytics/overview")
async def get_analytics_overview(db: Session = Depends(get_db)):
    """Get dashboard overview statistics"""
    total_developers = db.query(Developer).count()
    total_repos = db.query(Repository).count()
    total_commits = db.query(Developer).with_entities(
        db.func.sum(Developer.total_commits)
    ).scalar() or 0
    
    active_developers = db.query(Developer).filter(
        Developer.last_updated >= datetime.utcnow() - timedelta(days=30)
    ).count()
    
    return {
        "total_developers": total_developers,
        "total_repositories": total_repos,
        "total_commits": total_commits,
        "active_developers_30d": active_developers,
        "counties_covered": db.query(County).count()
    }

@app.get("/api/analytics/heatmap")
async def get_heatmap_data(db: Session = Depends(get_db)):
    """Get county heatmap data for visualization"""
    counties = db.query(County).all()
    
    heatmap_data = []
    for county in counties:
        heatmap_data.append({
            "county_code": county.code,
            "county_name": county.name,
            "latitude": county.latitude,
            "longitude": county.longitude,
            "developer_count": county.developer_count,
            "total_commits": county.total_commits,
            "density": county.developer_count / (county.population / 100000) if county.population else 0
        })
    
    return {"counties": heatmap_data}

@app.get("/api/analytics/trends")
async def get_trends(
    timeframe: str = Query("30d", regex="^(7d|30d|90d|1y)$"),
    db: Session = Depends(get_db)
):
    """Get growth trends over time"""
    # This would require time-series data
    # Placeholder for now
    return {
        "timeframe": timeframe,
        "message": "Trend analysis coming soon"
    }

@app.get("/api/grants", response_model=List[GrantResponse])
async def get_grants(
    category: Optional[str] = None,
    active_only: bool = True,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """Get available grants"""
    query = db.query(Grant)
    
    if active_only:
        query = query.filter(Grant.is_active == True)
    if category:
        query = query.filter(Grant.category == category)
    
    grants = query.order_by(Grant.created_at.desc()).offset(skip).limit(limit).all()
    return grants

@app.get("/api/search")
async def search(
    q: str = Query(..., min_length=2),
    type: str = Query("all", regex="^(all|developers|repositories|counties)$"),
    db: Session = Depends(get_db)
):
    """Universal search endpoint"""
    results = {
        "query": q,
        "developers": [],
        "repositories": [],
        "counties": []
    }
    
    if type in ["all", "developers"]:
        developers = db.query(Developer).filter(
            Developer.github_username.ilike(f"%{q}%") |
            Developer.name.ilike(f"%{q}%")
        ).limit(10).all()
        results["developers"] = [{"username": d.github_username, "name": d.name} for d in developers]
    
    if type in ["all", "repositories"]:
        repos = db.query(Repository).filter(
            Repository.name.ilike(f"%{q}%")
        ).limit(10).all()
        results["repositories"] = [{"name": r.name, "full_name": r.full_name} for r in repos]
    
    if type in ["all", "counties"]:
        counties = db.query(County).filter(
            County.name.ilike(f"%{q}%")
        ).limit(10).all()
        results["counties"] = [{"name": c.name, "code": c.code} for c in counties]
    
    return results

# Create tables
Base.metadata.create_all(bind=engine)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
