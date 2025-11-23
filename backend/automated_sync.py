#!/usr/bin/env python3
"""
Automated Data Sync Script
Runs daily to update GitHub statistics and sync to database
"""

import os
import sys
import json
import logging
from datetime import datetime
from pathlib import Path

# Add parent directory to path
sys.path.append(str(Path(__file__).parent))

from sync_data import sync_all_data
from collectors.github_collector import GitHubCollector

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('sync.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)


def run_automated_sync():
    """Run the automated data sync process"""
    try:
        logger.info("=" * 60)
        logger.info("Starting automated data sync")
        logger.info(f"Timestamp: {datetime.now().isoformat()}")
        logger.info("=" * 60)
        
        # Run the sync
        result = sync_all_data()
        
        if result:
            logger.info("✅ Automated sync completed successfully")
            logger.info(f"Total repositories synced: {result.get('total_repos', 0)}")
            logger.info(f"Total contributors: {result.get('total_contributors', 0)}")
            logger.info(f"Total commits: {result.get('total_commits', 0)}")
            
            # Generate summary report
            generate_sync_report(result)
            
            return True
        else:
            logger.error("❌ Automated sync failed")
            return False
            
    except Exception as e:
        logger.error(f"Error during automated sync: {e}", exc_info=True)
        return False


def generate_sync_report(result):
    """Generate a summary report of the sync"""
    report_path = Path(__file__).parent / 'sync_reports'
    report_path.mkdir(exist_ok=True)
    
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    report_file = report_path / f'sync_report_{timestamp}.json'
    
    report = {
        'timestamp': datetime.now().isoformat(),
        'status': 'success',
        'statistics': result,
        'next_sync': 'Scheduled for tomorrow at 2:00 AM'
    }
    
    with open(report_file, 'w') as f:
        json.dump(report, f, indent=2)
    
    logger.info(f"📊 Sync report saved to: {report_file}")


def check_environment():
    """Check if all required environment variables are set"""
    required_vars = [
        'GITHUB_TOKEN',
        'SUPABASE_URL',
        'SUPABASE_KEY'
    ]
    
    missing = []
    for var in required_vars:
        if not os.getenv(var):
            missing.append(var)
    
    if missing:
        logger.error(f"Missing required environment variables: {', '.join(missing)}")
        logger.error("Please set them in your .env file")
        return False
    
    return True


if __name__ == '__main__':
    logger.info("🚀 Automated Sync Script Started")
    
    # Check environment
    if not check_environment():
        logger.error("Environment check failed. Exiting.")
        sys.exit(1)
    
    # Run sync
    success = run_automated_sync()
    
    if success:
        logger.info("✅ All done! See you tomorrow.")
        sys.exit(0)
    else:
        logger.error("❌ Sync failed. Check logs for details.")
        sys.exit(1)
