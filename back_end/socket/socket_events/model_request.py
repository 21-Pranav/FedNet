import logging
from flask import request
from flask_socketio import emit
from socket_events.connection import client_authenticated
from utils.s3_helpers import fetch_file_from_s3, get_single_file_from_s3_folder
from utils.presigned_url import generate_presigned_url  # <- we add this helper
from config import S3_BUCKET
from utils.metadata import get_model_metadata
def register_model_request_events(socketio):
    logger = logging.getLogger(__name__)

    @socketio.on("requesting_model")
    def handle_request_model(data):
        sid = request.sid
        auth_data = client_authenticated.get(sid)
        if not auth_data:
            logger.warning("Unauthorized model request from sid=%s", sid)
            emit("model_response", {"status": "error", "error": "Unauthorized"}, to=sid)
            return

        try:
            model_id = auth_data["modelId"]
            round_number = auth_data["round"]
            logger.info(f"aaaaaaaaaaaaaaaaaaaaaaaaa{round_number}aaaaaaaaaaaaaaaaaaaaaaaa")
        

            if round_number == 1:
                # Send model code files (plain text)
                model_code = fetch_file_from_s3(f"{model_id}/model_files/model_definition.py")
                dp_code = fetch_file_from_s3(f"{model_id}/model_files/data_processing.py")
                requirements_txt = fetch_file_from_s3(f"{model_id}/model_files/requirements.txt")

                data_payload = {
                    "modelDefinition": model_code,
                    "dataProcessing": dp_code,
                    "requirements": requirements_txt
                }

                logger.info("Sent model code files for model %s (sid=%s)", model_id, sid)
                emit("model_response", {"status": "success", "data": data_payload}, to=sid)

            elif round_number == 0:
                # Get trained model file key
                trained_model_key = get_single_file_from_s3_folder(f"{model_id}/trained/")
                if not trained_model_key:
                    logger.error("No trained model file found for model %s (sid=%s)", model_id, sid)
                    emit("model_response", {"status": "error", "error": "Trained model file not found"}, to=sid)
                    return

                # Generate secure presigned download URL
                presigned_url = generate_presigned_url(bucket_name=S3_BUCKET, object_key=trained_model_key)
                logger.info(f"Presigned URL is : {presigned_url}")
                logger.info(presigned_url)
                if not presigned_url:
                    logger.error("Failed to generate presigned URL for %s", trained_model_key)
                    emit("model_response", {"status": "error", "error": "Could not generate download link"}, to=sid)
                    return

                dp_code = fetch_file_from_s3(f"{model_id}/model_files/data_processing.py")
                requirements_txt = fetch_file_from_s3(f"{model_id}/model_files/requirements.txt")
                metadata = get_model_metadata(model_id)

                data_payload = {
                    "modelDownloadUrl": presigned_url,
                  
                    "dataProcessing": dp_code,
                    "requirements": requirements_txt,
                    
                }
                

                logger.info("Sent presigned model download URL for model %s (sid=%s)", model_id, sid)
                emit("model_response", {"status": "success", "data": data_payload}, to=sid)

            else:
                logger.error("Invalid round number %s requested by sid=%s", round_number, sid)
                emit("model_response", {"status": "error", "error": "Invalid round number"}, to=sid)

        except Exception as e:
            logger.exception("Error handling model request for sid=%s: %s", sid, str(e))
            emit("model_response", {"status": "error", "error": str(e)}, to=sid)
