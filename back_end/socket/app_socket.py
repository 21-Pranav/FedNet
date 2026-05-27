import eventlet
eventlet.monkey_patch()

import os
from flask import Flask
from flask_socketio import SocketIO

from config import S3_BUCKET
from socket_events.connection import socketio_events
from socket_events.verification import register_verification_events
from socket_events.model_request import register_model_request_events
from socket_events.file_transfer import register_file_transfer_events

# Flask app and SocketIO initialization
app = Flask(__name__)
app.config["SECRET_KEY"] = os.getenv("FLASK_SECRET", "default_secret")

socketio = SocketIO(
    app,
    cors_allowed_origins="*",
    async_mode="eventlet",
    logger=False,
    engineio_logger=False
)
import logging

logging.basicConfig(
    level=logging.INFO,  # Only logs INFO and above (no DEBUG or lower)
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)



# Register socket event handlers from different modules
socketio_events(socketio)
register_verification_events(socketio)
register_model_request_events(socketio)
register_file_transfer_events(socketio)

@app.route("/")
def home():
    return "Flask WebSocket Server is Running!"

if __name__ == "__main__":
    socketio.run(app, host="0.0.0.0", port=5007, debug=True)
    print("Running")
