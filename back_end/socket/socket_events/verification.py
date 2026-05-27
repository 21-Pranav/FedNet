import threading
import logging
import jwt
from flask import request
from flask_socketio import emit
from config import metadata_table, JWT_SECRET_KEY
from socket_events.connection import client_authenticated

lock = threading.Lock()

def register_verification_events(socketio):
    logger = logging.getLogger(__name__)

    @socketio.on("verify_connection")
    def verify_connection(data):
        sid = request.sid
        token = data.get("token")
        round = data.get('round')
        logger.info("TOKen VERTHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH")
        logger.info("Current round: %d", int(round))

        if not token:
            emit("verify_connection_response", {"status": "error", "error": "Missing token"}, to=sid)
            return

        try:
            # Decode token (must contain userId and modelId)
            decoded_token = jwt.decode(token, JWT_SECRET_KEY, algorithms=["HS256"])
            user_id  = decoded_token.get("userId")
            model_id = decoded_token.get("modelId")
            print(user_id, model_id)

            if not user_id or not model_id:
                emit("verify_connection_response", {"status": "error", "error": "Invalid token payload"}, to=sid)
                return

            # Fetch model from metadata table
            model = metadata_table.get_item(Key={"modelId": model_id}).get("Item")
            if not model:
                emit("verify_connection_response", {"status": "error", "error": "Model not found"}, to=sid)
                return

            # Search for clientId corresponding to the userId
            participated_clients = model.get("participatedClients", [])
            client_id = None
            for entry in participated_clients:
                if entry.get("userId") == user_id:
                    client_id = entry.get("clientId")
                    break

            if not client_id:
                emit("verify_connection_response", {"status": "error", "error": "User not registered in model"}, to=sid)
                return

            # Store verified session
            with lock:
                client_authenticated[sid] = {
                    "userId": user_id,
                    "modelId": model_id,
                    "clientId": client_id,
                    "token": token,
                    "round" : round
                }

            logger.info("Verified: userId=%s, modelId=%s, clientId=%s (sid=%s)", user_id, model_id, client_id, sid)
            emit("verify_connection_response", {"status": "success"}, to=sid)

        except jwt.ExpiredSignatureError:
            emit("verify_connection_response", {"status": "error", "error": "Token expired"}, to=sid)
        except jwt.InvalidTokenError:
            emit("verify_connection_response", {"status": "error", "error": "Invalid token"}, to=sid)
