"""
AI-Powered Rural Farm-Waste Exchange & Value Recovery Platform
(FarmWaste AI) - Main Application Launcher
"""
import os
import sys

# Ensure root directory is in sys.path
ROOT_DIR = os.path.abspath(os.path.dirname(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from backend.app import create_app

app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_DEBUG", "True").lower() in ["true", "1", "yes"]
    print("=" * 70)
    print("  AI-Powered Rural Farm-Waste Exchange & Value Recovery Platform")
    print("  Short Name: FarmWaste AI")
    print("=" * 70)
    print(f"  Server URL: http://127.0.0.1:{port}")
    print("  Demo Logins:")
    print("    - Farmer: farmer@example.com / farmer123")
    print("    - Buyer:  buyer@example.com  / buyer123")
    print("    - Admin:  admin@example.com  / admin123")
    print("=" * 70)
    app.run(host="0.0.0.0", port=port, debug=debug)
