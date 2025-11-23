#!/usr/bin/env python3
"""
Enhanced GitHub Data Collector
Collects comprehensive developer and repository data
"""

import os
import requests
from typing import Dict, List, Optional
from datetime import datetime
import time

class GitHubCollector:
    def __init__(self, token: str):
        self.token = token
        self.session = requests.Session()
        self.session.headers.update({
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github.v3+json"
        })
        self.base_url = "https://api.github.com"
    
    def get_organization_repos(self, org: str, include_private: bool = True) -> List[Dict]:
        """Get all repositories from an organization"""
        repos = []
        page = 1
        
        while True:
            url = f"{self.base_url}/orgs/{org}/repos"
            params = {
                "page": page, 
                "per_page": 100, 
                "sort": "updated",
                "type": "all" if include_private else "public"
            }
            
            response = self.session.get(url, params=params)
            if response.status_code != 200:
                print(f"Error fetching repos page {page}: {response.status_code}")
                break
            
            data = response.json()
            if not data:
                break
            
            repos.extend(data)
            page += 1
            time.sleep(0.5)  # Rate limiting
        
        return repos
    
    def get_repo_commits(self, owner: str, repo: str, since: Optional[str] = None) -> List[Dict]:
        """Get commits for a repository"""
        commits = []
        page = 1
        
        while True:
            url = f"{self.base_url}/repos/{owner}/{repo}/commits"
            params = {"page": page, "per_page": 100}
            if since:
                params["since"] = since
            
            response = self.session.get(url, params=params)
            if response.status_code != 200:
                break
            
            data = response.json()
            if not data:
                break
            
            commits.extend(data)
            page += 1
            
            if len(data) < 100:  # Last page
                break
            
            time.sleep(0.5)
        
        return commits
    
    def get_repo_languages(self, owner: str, repo: str) -> Dict[str, int]:
        """Get language breakdown for a repository"""
        url = f"{self.base_url}/repos/{owner}/{repo}/languages"
        response = self.session.get(url)
        
        if response.status_code == 200:
            return response.json()
        return {}
    
    def get_repo_contributors(self, owner: str, repo: str) -> List[Dict]:
        """Get all contributors for a repository"""
        contributors = []
        page = 1
        
        while True:
            url = f"{self.base_url}/repos/{owner}/{repo}/contributors"
            params = {"page": page, "per_page": 100, "anon": "true"}
            
            response = self.session.get(url)
            if response.status_code != 200:
                break
            
            data = response.json()
            if not data:
                break
            
            contributors.extend(data)
            page += 1
            
            if len(data) < 100:
                break
            
            time.sleep(0.5)
        
        return contributors
    
    def get_organization_members(self, org: str) -> List[Dict]:
        """Get all members of an organization"""
        members = []
        page = 1
        
        while True:
            url = f"{self.base_url}/orgs/{org}/members"
            params = {"page": page, "per_page": 100}
            
            response = self.session.get(url, params=params)
            if response.status_code != 200:
                break
            
            data = response.json()
            if not data:
                break
            
            members.extend(data)
            page += 1
            
            if len(data) < 100:
                break
            
            time.sleep(0.5)
        
        return members
    
    def get_user_profile(self, username: str) -> Optional[Dict]:
        """Get detailed user profile"""
        url = f"{self.base_url}/users/{username}"
        response = self.session.get(url)
        
        if response.status_code == 200:
            return response.json()
        return None
    
    def get_user_repos(self, username: str) -> List[Dict]:
        """Get user's repositories"""
        repos = []
        page = 1
        
        while True:
            url = f"{self.base_url}/users/{username}/repos"
            params = {"page": page, "per_page": 100}
            
            response = self.session.get(url, params=params)
            if response.status_code != 200:
                break
            
            data = response.json()
            if not data:
                break
            
            repos.extend(data)
            page += 1
            
            if len(data) < 100:
                break
            
            time.sleep(0.5)
        
        return repos
    
    def analyze_developer_skills(self, repos: List[Dict]) -> Dict:
        """Analyze developer skills from repositories"""
        languages = {}
        topics = set()
        total_stars = 0
        total_forks = 0
        
        for repo in repos:
            # Language analysis
            if repo.get("language"):
                lang = repo["language"]
                languages[lang] = languages.get(lang, 0) + 1
            
            # Topics/tags
            if repo.get("topics"):
                topics.update(repo["topics"])
            
            # Popularity metrics
            total_stars += repo.get("stargazers_count", 0)
            total_forks += repo.get("forks_count", 0)
        
        # Determine specialization
        specialization = self._determine_specialization(languages, topics)
        
        return {
            "languages": languages,
            "topics": list(topics),
            "specialization": specialization,
            "total_stars": total_stars,
            "total_forks": total_forks,
            "repo_count": len(repos)
        }
    
    def _determine_specialization(self, languages: Dict, topics: set) -> str:
        """Determine developer specialization"""
        # Check topics first
        if any(t in topics for t in ["blockchain", "web3", "ethereum", "solidity"]):
            return "Blockchain"
        if any(t in topics for t in ["machine-learning", "ai", "deep-learning", "tensorflow"]):
            return "AI/ML"
        if any(t in topics for t in ["react", "vue", "angular", "frontend"]):
            return "Frontend"
        if any(t in topics for t in ["backend", "api", "nodejs", "django"]):
            return "Backend"
        if any(t in topics for t in ["mobile", "android", "ios", "react-native"]):
            return "Mobile"
        
        # Check languages
        if "Solidity" in languages or "Rust" in languages:
            return "Blockchain"
        if "Python" in languages and any(t in topics for t in ["data", "science", "ml"]):
            return "Data Science"
        if "JavaScript" in languages or "TypeScript" in languages:
            return "Web Development"
        if "Java" in languages or "Kotlin" in languages:
            return "Mobile/Backend"
        
        return "General"
    
    def calculate_activity_score(self, user_data: Dict, repos: List[Dict]) -> float:
        """Calculate developer activity score"""
        score = 0.0
        
        # Contribution metrics
        score += user_data.get("public_repos", 0) * 2
        score += user_data.get("followers", 0) * 1
        score += user_data.get("following", 0) * 0.5
        
        # Repository metrics
        for repo in repos:
            score += repo.get("stargazers_count", 0) * 3
            score += repo.get("forks_count", 0) * 2
            score += repo.get("watchers_count", 0) * 1
        
        # Normalize score (0-100)
        return min(score / 10, 100.0)
    
    def geocode_location(self, location: str) -> Optional[str]:
        """Try to map location to Kenyan county"""
        if not location:
            return None
        
        location_lower = location.lower()
        
        # Kenyan counties mapping
        counties = {
            "nairobi": "Nairobi",
            "mombasa": "Mombasa",
            "kisumu": "Kisumu",
            "nakuru": "Nakuru",
            "eldoret": "Uasin Gishu",
            "thika": "Kiambu",
            "ruiru": "Kiambu",
            "kikuyu": "Kiambu",
            "machakos": "Machakos",
            "meru": "Meru",
            "nyeri": "Nyeri",
            "kakamega": "Kakamega",
            "kitale": "Trans Nzoia",
            "garissa": "Garissa",
            "malindi": "Kilifi",
            "kilifi": "Kilifi",
            "naivasha": "Nakuru",
            "kericho": "Kericho",
            "bomet": "Bomet",
            "bungoma": "Bungoma",
            "embu": "Embu",
            "isiolo": "Isiolo",
            "kajiado": "Kajiado",
            "kapsabet": "Nandi",
            "kapenguria": "West Pokot",
            "kerugoya": "Kirinyaga",
            "kiambu": "Kiambu",
            "kitui": "Kitui",
            "kwale": "Kwale",
            "lamu": "Lamu",
            "lodwar": "Turkana",
            "makueni": "Makueni",
            "mandera": "Mandera",
            "marsabit": "Marsabit",
            "migori": "Migori",
            "moyale": "Marsabit",
            "murang'a": "Murang'a",
            "muranga": "Murang'a",
            "narok": "Narok",
            "nanyuki": "Laikipia",
            "nyamira": "Nyamira",
            "siaya": "Siaya",
            "taita": "Taita Taveta",
            "tana river": "Tana River",
            "tharaka": "Tharaka Nithi",
            "trans nzoia": "Trans Nzoia",
            "turkana": "Turkana",
            "uasin gishu": "Uasin Gishu",
            "vihiga": "Vihiga",
            "wajir": "Wajir",
            "west pokot": "West Pokot"
        }
        
        for key, county in counties.items():
            if key in location_lower:
                return county
        
        # Check if "kenya" is mentioned
        if "kenya" in location_lower or "ke" in location_lower:
            return "Kenya (Unspecified)"
        
        return None

if __name__ == "__main__":
    # Test the collector
    token = os.getenv("GH_TOKEN")
    if not token:
        print("Error: GH_TOKEN not set")
        exit(1)
    
    collector = GitHubCollector(token)
    
    # Test with Talent-Index organization
    print("Fetching Talent-Index repositories...")
    repos = collector.get_organization_repos("Talent-Index")
    print(f"Found {len(repos)} repositories")
    
    if repos:
        print(f"\nFirst repo: {repos[0]['name']}")
        print(f"Language: {repos[0].get('language', 'N/A')}")
