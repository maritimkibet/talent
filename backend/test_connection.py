#!/usr/bin/env python3
"""
Test database connection
"""
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    print("❌ Error: DATABASE_URL not set in .env file")
    exit(1)

if "[YOUR-PASSWORD]" in DATABASE_URL:
    print("❌ Error: Please replace [YOUR-PASSWORD] in .env with your actual Supabase password")
    print("\nTo find your password:")
    print("1. Go to https://supabase.com/dashboard/project/wgnbpcskgggdfavhoyyy/settings/database")
    print("2. Look for 'Database password' or reset it")
    print("3. Update DATABASE_URL in backend/.env")
    exit(1)

print("Testing database connection...")
try:
    engine = create_engine(DATABASE_URL)
    with engine.connect() as conn:
        result = conn.execute(text("SELECT version();"))
        version = result.fetchone()[0]
        print(f"✅ Connected successfully!")
        print(f"PostgreSQL version: {version}")
        
        # Check if counties table exists
        result = conn.execute(text("""
            SELECT COUNT(*) FROM information_schema.tables 
            WHERE table_name = 'counties'
        """))
        table_exists = result.fetchone()[0]
        
        if table_exists:
            result = conn.execute(text("SELECT COUNT(*) FROM counties"))
            count = result.fetchone()[0]
            print(f"✅ Counties table exists with {count} records")
        else:
            print("⚠️  Counties table not found. Run supabase_setup.sql first!")
            
except Exception as e:
    print(f"❌ Connection failed: {e}")
    print("\nTroubleshooting:")
    print("1. Check your Supabase password is correct")
    print("2. Verify your Supabase project is active")
    print("3. Check the connection string format")
    exit(1)
