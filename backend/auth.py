"""
Authentication Module
Handles user authentication and authorization
"""

import os
import jwt
import hashlib
from datetime import datetime, timedelta
from functools import wraps
from flask import request, jsonify

# Secret key for JWT (should be in environment variables)
SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = 'HS256'
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours


def hash_password(password: str) -> str:
    """Hash a password using SHA-256"""
    return hashlib.sha256(password.encode()).hexdigest()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    return hash_password(plain_password) == hashed_password


def create_access_token(data: dict, expires_delta: timedelta = None):
    """Create a JWT access token"""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    
    return encoded_jwt


def decode_access_token(token: str):
    """Decode and verify a JWT token"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.JWTError:
        return None


def get_current_user(token: str):
    """Get current user from token"""
    payload = decode_access_token(token)
    if payload is None:
        return None
    
    username = payload.get("sub")
    if username is None:
        return None
    
    return {"username": username, "role": payload.get("role", "user")}


def require_auth(f):
    """Decorator to require authentication"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        token = None
        
        # Get token from header
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            try:
                token = auth_header.split(" ")[1]  # Bearer <token>
            except IndexError:
                return jsonify({'error': 'Invalid token format'}), 401
        
        if not token:
            return jsonify({'error': 'Authentication required'}), 401
        
        # Verify token
        current_user = get_current_user(token)
        if current_user is None:
            return jsonify({'error': 'Invalid or expired token'}), 401
        
        # Pass user to the route
        return f(current_user=current_user, *args, **kwargs)
    
    return decorated_function


def require_role(role: str):
    """Decorator to require specific role"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            token = None
            
            if 'Authorization' in request.headers:
                auth_header = request.headers['Authorization']
                try:
                    token = auth_header.split(" ")[1]
                except IndexError:
                    return jsonify({'error': 'Invalid token format'}), 401
            
            if not token:
                return jsonify({'error': 'Authentication required'}), 401
            
            current_user = get_current_user(token)
            if current_user is None:
                return jsonify({'error': 'Invalid or expired token'}), 401
            
            if current_user.get('role') != role:
                return jsonify({'error': 'Insufficient permissions'}), 403
            
            return f(current_user=current_user, *args, **kwargs)
        
        return decorated_function
    return decorator


# GitHub OAuth helpers (for future implementation)
def get_github_oauth_url():
    """Generate GitHub OAuth URL"""
    client_id = os.getenv('GITHUB_CLIENT_ID')
    redirect_uri = os.getenv('GITHUB_REDIRECT_URI', 'http://localhost:8000/auth/github/callback')
    scope = 'read:user user:email'
    
    return f"https://github.com/login/oauth/authorize?client_id={client_id}&redirect_uri={redirect_uri}&scope={scope}"


def exchange_github_code(code: str):
    """Exchange GitHub OAuth code for access token"""
    import requests
    
    client_id = os.getenv('GITHUB_CLIENT_ID')
    client_secret = os.getenv('GITHUB_CLIENT_SECRET')
    
    response = requests.post(
        'https://github.com/login/oauth/access_token',
        headers={'Accept': 'application/json'},
        data={
            'client_id': client_id,
            'client_secret': client_secret,
            'code': code
        }
    )
    
    return response.json()


def get_github_user(access_token: str):
    """Get GitHub user info"""
    import requests
    
    response = requests.get(
        'https://api.github.com/user',
        headers={
            'Authorization': f'token {access_token}',
            'Accept': 'application/json'
        }
    )
    
    return response.json()


# Example usage in app.py:
"""
from auth import require_auth, require_role, create_access_token

@app.route('/api/protected')
@require_auth
def protected_route(current_user):
    return jsonify({'message': f'Hello {current_user["username"]}!'})

@app.route('/api/admin')
@require_role('admin')
def admin_route(current_user):
    return jsonify({'message': 'Admin access granted'})

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    # Verify credentials (check database)
    # ... authentication logic ...
    
    # Create token
    token = create_access_token(
        data={'sub': username, 'role': 'user'}
    )
    
    return jsonify({'access_token': token, 'token_type': 'bearer'})
"""
