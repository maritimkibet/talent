#!/usr/bin/env python3
"""
Enhanced GitHub Data Sync Script
Collects comprehensive repository data including:
- Language distributions (Solidity, Rust, etc.)
- Track mapping from topics
- All contributors with details
- Organization member count
"""

import os
import sys
import json
import yaml
from datetime import datetime, timedelta
from pathlib import Path
from typing import Dict, List
from dotenv import load_dotenv

sys.path.insert(0, os.path.dirname(__file__))
from collectors.github_collector import GitHubCollector

load_dotenv()

# Configuration
GH_TOKEN = os.getenv("GH_TOKEN") or os.getenv("GITHUB_TOKEN")
ORG_NAME = os.getenv("ORG_NAME", "Talent-Index")
OUTPUT_FILE = Path(__file__).parent.parent / "site" / "stats.json"
TRACK_MAP_FILE = Path(__file__).parent.parent / "track_map.yaml"

if not GH_TOKEN:
    print("❌ Error: GH_TOKEN or GITHUB_TOKEN not set in .env file")
    sys.exit(1)

print(f"🚀 Starting enhanced GitHub data sync for {ORG_NAME}")
print(f"📅 Timestamp: {datetime.now().isoformat()}")

# Initialize collector
collector = GitHubCollector(GH_TOKEN)

# Load track mapping
track_map = {}
if TRACK_MAP_FILE.exists():
    with open(TRACK_MAP_FILE, 'r') as f:
        track_map = yaml.safe_load(f) or {}
    print(f"📋 Loaded track mapping with {len(track_map)} tracks")

def determine_track(repo_data: Dict) -> str:
    """Determine track from topics or track mapping"""
    topics = repo_data.get("topics", [])
    repo_name = repo_data.get("name", "")
    
    # Check topics for track indicators
    for topic in topics:
        if topic.startswith("track-"):
            return topic.replace("track-", "")
        # Check for blockchain/web3 indicators
        if topic in ["blockchain", "web3", "ethereum", "solidity", "smart-contracts"]:
            return "blockchain"
        if topic in ["defi", "decentralized-finance"]:
            return "fintech"
        if topic in ["gaming", "game", "gamefi"]:
            return "gaming"
        if topic in ["ai", "machine-learning", "ml", "artificial-intelligence"]:
            return "ai"
        if topic in ["infrastructure", "devops", "cloud"]:
            return "infra"
    
    # Check track mapping file
    for track, repos in track_map.items():
        if repo_name in repos:
            return track
    
    return "other"

def get_primary_language(languages: Dict[str, int]) -> str:
    """Get the primary language from language breakdown"""
    if not languages:
        return None
    
    # Sort by bytes of code
    sorted_langs = sorted(languages.items(), key=lambda x: x[1], reverse=True)
    return sorted_langs[0][0] if sorted_langs else None

# Fetch organization members
print(f"\n👥 Fetching organization members...")
org_members = collector.get_organization_members(ORG_NAME)
print(f"✅ Found {len(org_members)} organization members")

# Fetch all repositories
print(f"\n📦 Fetching repositories from {ORG_NAME}...")
repos = collector.get_organization_repos(ORG_NAME, include_private=True)
print(f"✅ Found {len(repos)} total repositories")

# Calculate time window (last 30 days)
since_date = (datetime.now() - timedelta(days=30)).isoformat()

# Process each repository
processed_repos = []
all_contributors = {}
language_stats = {}

print(f"\n🔄 Processing repositories...")
for idx, repo_data in enumerate(repos, 1):
    repo_name = repo_data["name"]
    full_name = repo_data["full_name"]
    owner = repo_data["owner"]["login"]
    
    print(f"\n[{idx}/{len(repos)}] Processing: {repo_name}")
    
    try:
        # Get language breakdown
        languages = collector.get_repo_languages(owner, repo_name)
        primary_language = get_primary_language(languages)
        
        # Track language statistics
        for lang, bytes_count in languages.items():
            if lang not in language_stats:
                language_stats[lang] = {"repos": 0, "bytes": 0}
            language_stats[lang]["repos"] += 1
            language_stats[lang]["bytes"] += bytes_count
        
        # Get contributors
        contributors = collector.get_repo_contributors(owner, repo_name)
        
        # Get commits in last 30 days
        commits = collector.get_repo_commits(owner, repo_name, since=since_date)
        
        # Process contributors
        contributor_list = []
        for contrib in contributors:
            login = contrib.get("login", "unknown")
            contributions = contrib.get("contributions", 0)
            
            # Count commits in last 30 days
            recent_commits = sum(1 for c in commits if c.get("author", {}).get("login") == login)
            
            if recent_commits > 0:
                contributor_list.append({
                    "login": login,
                    "commits": recent_commits,
                    "total_contributions": contributions
                })
                
                # Track global contributor stats
                if login not in all_contributors:
                    all_contributors[login] = {
                        "login": login,
                        "commits": 0,
                        "repos": []
                    }
                all_contributors[login]["commits"] += recent_commits
                all_contributors[login]["repos"].append(repo_name)
        
        # Sort contributors by commits
        contributor_list.sort(key=lambda x: x["commits"], reverse=True)
        
        # Determine track
        track = determine_track(repo_data)
        
        # Get last commit date
        last_commit_at = None
        if commits:
            last_commit_at = commits[0]["commit"]["author"]["date"]
        elif repo_data.get("pushed_at"):
            last_commit_at = repo_data["pushed_at"]
        
        # Build repo entry
        repo_entry = {
            "name": repo_name,
            "full": full_name,
            "topics": repo_data.get("topics", []),
            "track": track,
            "language": primary_language,
            "languages": languages,  # Full language breakdown
            "isPrivate": repo_data.get("private", False),
            "commits_count": len(commits),
            "contributors": contributor_list,
            "last_commit_at": last_commit_at,
            "stars": repo_data.get("stargazers_count", 0),
            "forks": repo_data.get("forks_count", 0),
            "description": repo_data.get("description", "")
        }
        
        processed_repos.append(repo_entry)
        print(f"  ✅ {len(commits)} commits, {len(contributor_list)} active contributors, {primary_language or 'No language'}")
        
    except Exception as e:
        print(f"  ❌ Error processing {repo_name}: {e}")
        # Add minimal entry
        processed_repos.append({
            "name": repo_name,
            "full": full_name,
            "topics": repo_data.get("topics", []),
            "track": determine_track(repo_data),
            "language": repo_data.get("language"),
            "languages": {},
            "isPrivate": repo_data.get("private", False),
            "commits_count": 0,
            "contributors": [],
            "last_commit_at": repo_data.get("pushed_at"),
            "stars": repo_data.get("stargazers_count", 0),
            "forks": repo_data.get("forks_count", 0),
            "description": repo_data.get("description", "")
        })

# Sort repos by commits
processed_repos.sort(key=lambda x: x["commits_count"], reverse=True)

# Generate leaderboards
top_repos_30d = [
    {"repo": r["name"], "commits": r["commits_count"]}
    for r in processed_repos[:20]
    if r["commits_count"] > 0
]

top_contributors_30d = sorted(
    all_contributors.values(),
    key=lambda x: x["commits"],
    reverse=True
)[:30]

# Calculate statistics
total_commits = sum(r["commits_count"] for r in processed_repos)
active_repos = sum(1 for r in processed_repos if r["commits_count"] > 0)

# Build output
output = {
    "org": ORG_NAME,
    "generated_at": datetime.now().isoformat() + "Z",
    "window_days": 30,
    "repos_total": len(processed_repos),
    "org_members": len(org_members),
    "active_repos": active_repos,
    "total_commits": total_commits,
    "language_stats": language_stats,
    "repos": processed_repos,
    "leaderboards": {
        "top_repos_30d": top_repos_30d,
        "top_contributors_30d": [
            {"login": c["login"], "commits": c["commits"], "repos_count": len(c["repos"])}
            for c in top_contributors_30d
        ]
    }
}

# Save to file
OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
with open(OUTPUT_FILE, 'w') as f:
    json.dump(output, f, indent=2)

print(f"\n✅ Data sync complete!")
print(f"📊 Statistics:")
print(f"   - Total repositories: {len(processed_repos)}")
print(f"   - Active repositories (30d): {active_repos}")
print(f"   - Total commits (30d): {total_commits}")
print(f"   - Active contributors (30d): {len(all_contributors)}")
print(f"   - Organization members: {len(org_members)}")
print(f"   - Languages detected: {len(language_stats)}")
print(f"   - Top languages: {', '.join(list(language_stats.keys())[:5])}")
print(f"\n💾 Output saved to: {OUTPUT_FILE}")
