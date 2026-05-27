import os
import time
import json
import base64
import logging
import threading
import zipfile
import shutil
from decimal import Decimal
from collections import defaultdict
from flask import request
from flask_socketio import emit

from socket_events.connection import client_authenticated
from utils.s3_helpers import s3_client, S3_BUCKET
from utils.metadata import get_model_metadata
from aggregation.aggregation import trigger_aggregation
from config import participation

TEMP_DIR = "./temp_storage"
os.makedirs(TEMP_DIR, exist_ok=True)

zip_chunk_buffers = defaultdict(dict)  # sid -> {chunk_index: bytes}
zip_chunk_meta = defaultdict(dict)     # sid -> {total_chunks, filename}

def register_file_transfer_events(socketio):
    logger = logging.getLogger(__name__)
    logger.info("[BOOT] Registered file transfer events")

    @socketio.on("send_zip_chunk")
    def handle_send_zip_chunk(data):
        sid = request.sid
        auth = client_authenticated.get(sid)
        if not auth:
            emit("weights_ack", {"status": "unauthorized"}, to=sid)
            return

        meta = data.get("meta")
        encoded_chunk = data.get("chunk")

        if not meta or encoded_chunk is None:
            logger.warning(f"[{sid}] Missing metadata or chunk")
            return

        try:
            chunk_index = int(meta["chunk_index"])
            total_chunks = int(meta["total_chunks"])
            filename = meta.get("filename", "")
        except Exception as e:
            logger.warning(f"[{sid}] Malformed metadata: {meta} — {e}")
            return

        try:
            chunk = base64.b64decode(encoded_chunk)
        except Exception as e:
            logger.warning(f"[{sid}] Failed to decode chunk: {e}")
            return

        zip_chunk_buffers[sid][chunk_index] = chunk
        zip_chunk_meta[sid] = {
            "total_chunks": total_chunks,
            "filename": filename
        }

        if len(zip_chunk_buffers[sid]) == total_chunks:
            try:
                chunks = [zip_chunk_buffers[sid][i] for i in range(total_chunks)]
                zip_data = b"".join(chunks)
                emit("weights_ack", {"status": "success"}, to=sid)
                _process_zip(sid, zip_data, auth)
                
            except Exception as e:
                logger.exception(f"[{sid}] Error processing zip chunks: {e}")
                emit("weights_ack", {"status": "error", "message": str(e)}, to=sid)
            finally:
                zip_chunk_buffers.pop(sid, None)
                zip_chunk_meta.pop(sid, None)

    def _process_zip(sid, zip_data, auth):
        model_id = auth["modelId"]
        client_id = auth["clientId"]
        metadata = get_model_metadata(model_id)
        model_type = metadata.get("modelType", "default").lower()

        zip_path = os.path.join(TEMP_DIR, f"{sid}_{int(time.time())}.zip")
        with open(zip_path, "wb") as f:
            f.write(zip_data)

        extract_dir = os.path.join(TEMP_DIR, sid)
        os.makedirs(extract_dir, exist_ok=True)

        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(extract_dir)

        training_accuracy = None

        try:
            for fname in os.listdir(extract_dir):
                filepath = os.path.join(extract_dir, fname)

                s3_key = None
                if "weights" in fname.lower() and (fname.endswith(".h5") or fname.endswith(".pkl")):
                    ext = "h5" if fname.endswith(".h5") else "pkl"
                    s3_key = f"{model_id}/weights/{client_id}/weights.{ext}"

                elif "history" in fname.lower() and (fname.endswith(".json")or fname.endswith(".pkl") ):
                    s3_key = f"{model_id}/weights/{client_id}/history.json"

                elif "accuracy" in fname.lower() and fname.endswith(".json"):
                    s3_key = f"{model_id}/weights/{client_id}/accuracy.json"
                    with open(filepath, "r") as acc_file:
                        accuracy_data = json.load(acc_file)
                        training_accuracy = accuracy_data.get("accuracy")

                if s3_key:
                    with open(filepath, "rb") as f:
                        s3_client.put_object(Bucket=S3_BUCKET, Key=s3_key, Body=f)
                    logger.info(f"[{sid}] Uploaded {fname} to S3 at {s3_key}")

            if training_accuracy is not None:
                participation.update_item(
                    Key={"clientId": client_id},
                    UpdateExpression="SET round1_accuracy = :acc, round = :r",
                    ExpressionAttributeValues={
                        ":acc": Decimal(str(training_accuracy)),
                        ":r": 0
                    }
                )
                logger.info(f"[{sid}] Updated participation with accuracy: {training_accuracy}")

            def run_aggregation():
                try:
                    trigger_aggregation(model_id)
                except Exception as e:
                    logger.exception(f"[{sid}] Aggregation failed: {e}")

            threading.Thread(target=run_aggregation, daemon=True).start()

        except Exception as e:
            logger.exception(f"[{sid}] Error in file handling: {e}")
            raise e

        os.remove(zip_path)
        shutil.rmtree(extract_dir)

    @socketio.on("send_accuracy")
    def receive_accuracy(data):
        sid = request.sid
        auth_data = client_authenticated.get(sid)
        if not auth_data:
            emit("accuracy_ack", {"status": "unauthorized"}, to=sid)
            return

        try:
            client_id = auth_data["clientId"]
            model_id = auth_data["modelId"]
            accuracy = data.get("accuracy")

            if accuracy is None:
                emit("accuracy_ack", {"status": "error", "message": "Accuracy not provided"}, to=sid)
                return

            timestamp = int(time.time())

            participation.update_item(
                Key={"clientId": client_id},
                UpdateExpression="SET ev = :acc, evaluationTimestamp = :ts, modelId = :mid",
                ExpressionAttributeValues={
                    ":acc": Decimal(str(accuracy)),
                    ":ts": timestamp,
                    ":mid": model_id
                }
            )

            logger.info("Evaluated accuracy updated: client=%s model=%s accuracy=%s",
                        client_id, model_id, accuracy)
            emit("accuracy_ack", {"status": "success"}, to=sid)

        except Exception as e:
            logger.error("Error updating accuracy for client=%s: %s", client_id, str(e))
            emit("accuracy_ack", {"status": "error", "message": str(e)}, to=sid)
