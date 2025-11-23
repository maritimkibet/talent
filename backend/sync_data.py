#!/usr/bin/env python3
"""
Sync data from GitHub to database
"""
import os
import sys
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
sys.path.insert(0, os.path.dirname(__file__))
from collectors.github_collector import GitHubCollector
from app import Developer, Repository, Base

load_dotenv()

# Setup
DATABASE_URL = os.getenv("DATABASE_URL")
GH_TOKEN = os.getenv("GH_TOKEN")
ORG_NAME = os.getenv("ORG_NAME", "Talent-Index")

if not DATABASE_URL:
    print("❌ Error: DATABASE_URL not set in .env file")
    sys.exit(1)

if not GH_TOKEN:
    print("❌ Error: GH_TOKEN not set in .env file")
    sys.exit(1)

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
