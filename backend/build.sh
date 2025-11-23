#!/usr/bin/env bash
# exit on error
set -o errexit

pip install --upgrade pip
pip install -r requirements.txt

# Create tables if they don't exist
python -c "from app import Base, engine; Base.metadata.create_all(bind=engine)"
