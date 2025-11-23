#!/usr/bin/env python3
"""
Test script for enhanced sync functionality
Tests the GitHub collector methods without running full sync
"""

import os
import sys
from dotenv import load_dotenv

sys.path.insert(0, os.path.dirname(__file__))
from collectors.github_collector import GitHubCollector

load_dotenv()

GH_TOKEN = os.getenv("GH_TOKEN") or os.getenv("GITHUB_TOKEN")
ORG_NAME = os.getenv("ORG_NAME", "Talent-Index")

if not GH_TOKEN:
    print("❌ Error: GH_TOKEN or GITHUB_TOKEN not set")
    sys.exit(1)

print("🧪 Testing Enhanced GitHub Collector")
print("=" * 60)

collector = GitHubCollector(GH_TOKEN)

# Test 1: Get organization members
print("\n1️⃣ Testing: Get Organization Members")
try:
    members = collector.get_organization_members(ORG_NAME)
    print(f"✅ Found {len(members)} organization members")
    if members:
        print(f"   Sample: {members[0]['login']}")
except Exception as e:
    print(f"❌ Error: {e}")

# Test 2: Get repositories
print("\n2️⃣ Testing: Get All Repositories")
try:
    repos = collector.get_organization_repos(ORG_NAME, include_private=True)
    print(f"✅ Found {len(repos)} total repositories")
    if repos:
        sample_repo = repos[0]
        print(f"   Sample: {sample_repo['name']}")
        print(f"   Language: {sample_repo.get('language', 'None')}")
        print(f"   Topics: {sample_repo.get('topics', [])}")
except Exception as e:
    print(f"❌ Error: {e}")

# Test 3: Get language breakdown for a repo
print("\n3️⃣ Testing: Get Language Breakdown")
if repos:
    test_repo = repos[0]
    owner = test_repo['owner']['login']
    repo_name = test_repo['name']
    
    try:
        languages = collector.get_repo_languages(owner, repo_name)
        print(f"✅ Languages in {repo_name}:")
        for lang, bytes_count in sorted(languages.items(), key=lambda x: x[1], reverse=True):
            kb = bytes_count / 1024
            print(f"   - {lang}: {kb:.1f} KB")
    except Exception as e:
        print(f"❌ Error: {e}")

# Test 4: Get contributors for a repo
print("\n4️⃣ Testing: Get Repository Contributors")
if repos:
    test_repo = repos[0]
    owner = test_repo['owner']['login']
    repo_name = test_repo['name']
    
    try:
        contributors = collector.get_repo_contributors(owner, repo_name)
        print(f"✅ Found {len(contributors)} contributors in {repo_name}")
        if contributors:
            for contrib in contributors[:3]:
                print(f"   - {contrib['login']}: {contrib['contributions']} contributions")
    except Exception as e:
        print(f"❌ Error: {e}")

print("\n" + "=" * 60)
print("✅ All tests completed!")
print("\nTo run full sync: python enhanced_sync.py")
