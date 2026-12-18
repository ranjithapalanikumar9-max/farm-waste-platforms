import os
from flask import Flask, send_from_directory, jsonify
from flask_cors import CORS
from backend.config import Config
from backend.database import init_db
from backend.utils.file_helpers import generate_demo_images_if_needed

from backend.routes.auth_routes import auth_bp
from backend.routes.waste_routes import waste_bp
from backend.routes.ai_routes import ai_bp
from backend.routes.buyer_routes import buyer_bp
from backend.routes.offer_routes import offer_bp
from backend.routes.message_routes import message_bp
from backend.routes.transaction_routes import trans_bp
from backend.routes.land_crop_routes import land_crop_bp
from backend.routes.admin_routes import admin_bp
from backend.routes.user_routes import user_bp

def create_app():
    frontend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend"))
    
    app = Flask(__name__, static_folder=frontend_dir, static_url_path="")
    app.config.from_object(Config)

    # Enable CORS for all routes
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Initialize Database & Demo seed assets
    with app.app_context():
        init_db()
        generate_demo_images_if_needed()

    # Register Blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(waste_bp)
    app.register_blueprint(ai_bp)
    app.register_blueprint(buyer_bp)
    app.register_blueprint(offer_bp)
    app.register_blueprint(message_bp)
    app.register_blueprint(trans_bp)
    app.register_blueprint(land_crop_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(user_bp)

    # Serve uploaded images
    @app.route("/uploads/<path:filename>")
    def serve_uploaded_file(filename):
        return send_from_directory(Config.UPLOAD_FOLDER, filename)

    # API Root Status
    @app.route("/api/health", methods=["GET"])
    def api_health():
        return jsonify({
            "status": "healthy",
            "app_name": "AI-Powered Rural Farm-Waste Exchange & Value Recovery Platform",
            "short_name": "FarmWaste AI",
            "version": "1.0.0",
            "database": "Ready"
        }), 200

    # Serve Single-Page Frontend
    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def serve_frontend(path):
        if path != "" and os.path.exists(os.path.join(frontend_dir, path)):
            return send_from_directory(frontend_dir, path)
        return send_from_directory(frontend_dir, "index.html")

    # Global error handlers
    @app.errorhandler(404)
    def handle_404(e):
        return jsonify({"error": "Resource not found", "success": False}), 404

    @app.errorhandler(500)
    def handle_500(e):
        return jsonify({"error": "Internal server error occurred", "success": False}), 500

    return app

if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=True)
