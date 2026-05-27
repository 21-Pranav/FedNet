from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import os

load_dotenv()

def create_app():
    app = Flask(__name__)
    CORS(app)

    # Import and register blueprints
    from blueprints.auth_routes import auth
    from blueprints.model_routes import models
    from blueprints.client_routes import clients
    from blueprints.discuss_routes import discuss_bp

    app.register_blueprint(auth, url_prefix="/api")
    app.register_blueprint(models, url_prefix="/api")
    app.register_blueprint(clients, url_prefix="/api")
    app.register_blueprint(discuss_bp, url_prefix="/api")

    return app

if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug= True)
