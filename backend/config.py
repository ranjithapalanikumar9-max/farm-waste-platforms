import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
ROOT_DIR = os.path.abspath(os.path.join(BASE_DIR, ".."))

class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "farmwaste-ai-super-secret-key-2026")
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "farmwaste-jwt-secret-token-key-2026")
    
    # Upload folder
    UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB max
    ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
    
    # Database: Supports MySQL when configured, otherwise falls back to local SQLite
    MYSQL_USER = os.environ.get("MYSQL_USER", "root")
    MYSQL_PASSWORD = os.environ.get("MYSQL_PASSWORD", "")
    MYSQL_HOST = os.environ.get("MYSQL_HOST", "localhost")
    MYSQL_PORT = os.environ.get("MYSQL_PORT", "3306")
    MYSQL_DB = os.environ.get("MYSQL_DB", "farm_waste_platform")
    
    DEFAULT_SQLITE_PATH = os.path.join(BASE_DIR, "farm_waste_platform.db")
    
    DATABASE_URL = os.environ.get("DATABASE_URL")
    if not DATABASE_URL:
        if os.environ.get("USE_MYSQL", "false").lower() == "true":
            DATABASE_URL = f"mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DB}"
        else:
            DATABASE_URL = f"sqlite:///{DEFAULT_SQLITE_PATH}"
            
    SQLALCHEMY_DATABASE_URI = DATABASE_URL
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Maps
    GOOGLE_MAPS_API_KEY = os.environ.get("GOOGLE_MAPS_API_KEY", "")
    
    # CORS
    CORS_ORIGINS = "*"
