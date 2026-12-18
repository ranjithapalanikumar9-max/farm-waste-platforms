import time
import base64
import json
import hmac
import hashlib
from functools import wraps
from flask import request, jsonify, g
from werkzeug.security import generate_password_hash, check_password_hash
from backend.config import Config
from backend.models import User
from backend.database import SessionLocal

def hash_password(password: str) -> str:
    return generate_password_hash(password)

def verify_password(password: str, password_hash: str) -> bool:
    return check_password_hash(password_hash, password)

# Robust JWT-like token implementation (HMAC-SHA256) without requiring extra external JWT dependencies
def create_token(user: User, expires_in: int = 86400 * 7) -> str:
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "sub": user.id,
        "email": user.email,
        "role": user.role,
        "name": user.name,
        "exp": int(time.time()) + expires_in
    }
    
    def b64_encode(data_bytes):
        return base64.urlsafe_b64encode(data_bytes).decode("utf-8").rstrip("=")
        
    h_str = b64_encode(json.dumps(header).encode("utf-8"))
    p_str = b64_encode(json.dumps(payload).encode("utf-8"))
    sig_input = f"{h_str}.{p_str}".encode("utf-8")
    sig = hmac.new(Config.JWT_SECRET_KEY.encode("utf-8"), sig_input, hashlib.sha256).digest()
    s_str = b64_encode(sig)
    
    return f"{h_str}.{p_str}.{s_str}"

def decode_token(token: str):
    try:
        parts = token.split(".")
        if len(parts) != 3:
            return None
        h_str, p_str, s_str = parts
        
        sig_input = f"{h_str}.{p_str}".encode("utf-8")
        expected_sig = hmac.new(Config.JWT_SECRET_KEY.encode("utf-8"), sig_input, hashlib.sha256).digest()
        
        def b64_encode(data_bytes):
            return base64.urlsafe_b64encode(data_bytes).decode("utf-8").rstrip("=")
            
        if b64_encode(expected_sig) != s_str:
            return None
            
        def b64_decode(s):
            padding = 4 - (len(s) % 4)
            if padding and padding < 4:
                s += "=" * padding
            return base64.urlsafe_b64decode(s.encode("utf-8"))
            
        payload = json.loads(b64_decode(p_str).decode("utf-8"))
        if payload.get("exp", 0) < time.time():
            return None # Expired
            
        return payload
    except Exception:
        return None

def login_required(roles=None):
    if roles and isinstance(roles, str):
        roles = [roles]
        
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            auth_header = request.headers.get("Authorization", "")
            token = None
            if auth_header.startswith("Bearer "):
                token = auth_header.split(" ")[1]
            elif "token" in request.args:
                token = request.args.get("token")
                
            if not token:
                return jsonify({"error": "Authentication token missing", "success": False}), 401
                
            payload = decode_token(token)
            if not payload:
                return jsonify({"error": "Invalid or expired token", "success": False}), 401
                
            db = SessionLocal()
            try:
                user = db.query(User).filter(User.id == payload["sub"]).first()
                if not user:
                    return jsonify({"error": "User not found", "success": False}), 404
                    
                if roles and user.role not in roles:
                    return jsonify({"error": f"Unauthorized. Required role: {roles}", "success": False}), 403
                    
                g.current_user = user
                g.db = db
                return fn(*args, **kwargs)
            finally:
                db.close()
        return wrapper
    return decorator
