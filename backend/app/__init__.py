from flask import Flask
from flask_cors import CORS
from app.config import Config

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Permitir CORS a nivel global para todas las rutas y orígenes
    CORS(app, resources={r"/*": {
        "origins": "*",
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }})

    # Importar y registrar los Blueprints
    from app.routes.auth import auth_bp
    from app.routes.admin import admin_bp
    from app.routes.verifications import verifications_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(verifications_bp, url_prefix='/api/verifications')

    @app.route('/')
    def index():
        return {
            "status": "ok",
            "message": "API de AulaCheckEC conectada a MongoDB Atlas 🚀"
        }

    return app