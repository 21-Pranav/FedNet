import logging
from flask import request

client_sessions = {}
client_authenticated = {}

def socketio_events(socketio):
    logger = logging.getLogger(__name__)

    @socketio.on("connect")
    def on_connect():
        sid = request.sid
        client_sessions[sid] = True
        logger.info("New client connected (sid=%s)", sid)

    @socketio.on("disconnect")
    def on_disconnect():
        sid = request.sid
        logger.info("Client disconnected (sid=%s)", sid)
        client_sessions.pop(sid, None)
        client_authenticated.pop(sid, None)
