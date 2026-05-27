import uuid
import secrets
import ast
from datetime import datetime
from flask import Blueprint, request, jsonify
from config import s3_client, S3_BUCKET, S3_REGION, metadata_table, users_table, participation

models = Blueprint("models", __name__)

# === UTILITY: Extract import names from code (AST-based) ===
def extract_imports(code: str) -> set:
    try:
        tree = ast.parse(code)
        modules = set()
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                for alias in node.names:
                    modules.add(alias.name.split('.')[0])
            elif isinstance(node, ast.ImportFrom) and node.module:
                modules.add(node.module.split('.')[0])
        return modules
    except Exception as e:
        print("AST parsing failed:", e)
        return set()

# === UTILITY: Determine if a module is from standard library ===
def is_stdlib_module(name: str) -> bool:
    import sys
    return name in sys.builtin_module_names or name in sys.modules

# === ROUTE: Create model ===
@models.route("/createModel", methods=["POST"])
def create_model():
    try:
        data = request.get_json()
        session_token = data.get("sessionToken")

        # Validate session
        user_resp = users_table.scan(
            FilterExpression="sessionToken = :token",
            ExpressionAttributeValues={":token": session_token}
        )
        users = user_resp.get("Items", [])
        if not users:
            return jsonify({"error": "Invalid session"}), 401
        user = users[0]
        user_id = user["userId"]

        # Extract model fields
        model_id = str(uuid.uuid4())
        secret_key = secrets.token_urlsafe(16)
        created_at = datetime.utcnow().isoformat()

        # Files
        model_def = data.get("modelDefinition", "")
        data_proc = data.get("dataProcessing", "")

        base_key = f"{model_id}/model_files/"
        model_key = base_key + "model_definition.py"
        data_key = base_key + "data_processing.py"
        reqs_key = base_key + "requirements.txt"
        trained_model_key = base_key + "trained"
        

        # Upload to S3
        s3_client.put_object(Bucket=S3_BUCKET, Key=model_key, Body=model_def.encode("utf-8"))
        s3_client.put_object(Bucket=S3_BUCKET, Key=data_key, Body=data_proc.encode("utf-8"))

        # Extract requirements
        imports = extract_imports(model_def) | extract_imports(data_proc)
        imports.update(["numpy", "pandas"])
        pypi_map = {
            "cv2": "opencv-python",
            "sklearn": "scikit-learn",
            "Crypto": "pycryptodome",
            "bs4": "beautifulsoup4",
            "PIL": "Pillow",
            "yaml": "PyYAML",
            "tensorflow": "tensorflow",
            "torch": "torch"
        }
        final_reqs = {pypi_map.get(pkg, pkg) for pkg in imports if not is_stdlib_module(pkg)}
        reqs_content = "\n".join(sorted(final_reqs))
        s3_client.put_object(Bucket=S3_BUCKET, Key=reqs_key, Body=reqs_content.encode("utf-8"))

        # Save metadata
        metadata_table.put_item(Item={
            "modelId": model_id,
            "userId": user_id,
            "modelName": data.get("modelName", ""),
            "modelType": data.get("modelType", ""),
            "framework": data.get("framework", ""),
            "objective": data.get("objective", ""),
            "description": data.get("description", ""),
            "message": data.get("message", ""),
            "dataRequirement": data.get("dataRequirement", ""),
            "datasetFormat": data.get("datasetFormat", ""),
            "minClients": data.get("minClients", 1),
            "modelDefinitionKey": model_key,
            "dataProcessingKey": data_key,
            "requirementsKey": reqs_key,
            "trainedModelKey": trained_model_key,
            "secretKey": secret_key,
            "createdAt": created_at,
            "participatedClients": [],
            "training_round": 1,
            "status": False

        })

        # Update user models list
        users_table.update_item(
            Key={"userId": user_id},
            UpdateExpression="SET modelIds = list_append(if_not_exists(modelIds, :empty), :newId)",
            ExpressionAttributeValues={":empty": [], ":newId": [model_id]}
        )

        return jsonify({
            "status": "success",
            "modelId": model_id,
            "secretKey": secret_key
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
# === ROUTE: Get all models for a user ===
@models.route("/getUserModels", methods=["POST"])
def get_user_models():
    try:
        session_token = request.get_json().get("sessionToken")

        user_resp = users_table.scan(
            FilterExpression="sessionToken = :token",
            ExpressionAttributeValues={":token": session_token}
        )
        users = user_resp.get("Items", [])
        if not users:
            return jsonify({"error": "Invalid session"}), 401
        user = users[0]

        model_resp = metadata_table.scan(
            FilterExpression="userId = :uid",
            ExpressionAttributeValues={":uid": user["userId"]}
        )
        model_items = model_resp.get("Items", [])

        for model in model_items:
            model["modelDefinitionUrl"] = f"https://{S3_BUCKET}.s3.{S3_REGION}.amazonaws.com/{model['modelDefinitionKey']}"
            trained_key = model.get("trainedModelKey")
            if trained_key:
                model["trainedModelUrl"] = f"https://{S3_BUCKET}.s3.{S3_REGION}.amazonaws.com/{trained_key}"
            else:
                model["trainedModelUrl"] = None  # or "" or skip adding this field

            model["dataProcessingUrl"] = f"https://{S3_BUCKET}.s3.{S3_REGION}.amazonaws.com/{model['dataProcessingKey']}"
            model["requirementsUrl"] = f"https://{S3_BUCKET}.s3.{S3_REGION}.amazonaws.com/{model['requirementsKey']}"
            model["clientCount"] = len(model.get("participatedClients", []))

        return jsonify({
            "user": {
                "username": user["username"],
                "email": user["email"],
                "modelIds": user.get("modelIds", [])
            },
            "models": model_items
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# === ROUTE: Get all models for a user ===
@models.route("/getClientsForModel", methods=["POST"])
def get_clients_for_model():
    try:
        data = request.get_json()
        print("Request JSON data:", data)

        model_id = data.get("modelId")
        if not model_id:
            return jsonify({"error": "modelId is required"}), 400

        model_response = metadata_table.get_item(Key={"modelId": model_id})
        model = model_response.get("Item")
        print("Model item fetched:", model)

        if not model:
            return jsonify({"error": "Model not found"}), 404

        participated_clients = model.get("participatedClients", [])
        print("Participated clients data:", participated_clients)

        if not isinstance(participated_clients, list):
            return jsonify({"error": "participatedClients attribute is not a list"}), 500

        clients = []
        for entry in participated_clients:
            if not isinstance(entry, dict):
                print("Skipping invalid participatedClients entry:", entry)
                continue

            user_id = entry.get("userId")
            client_id = entry.get("clientId")

            if not user_id or not client_id:
                print("Skipping entry with missing userId or clientId:", entry)
                continue

            client_response = participation.get_item(Key={"clientId": client_id})
            client_data = client_response.get("Item")
            print(f"Client data for clientId {client_id}:", client_data)

            user_response = users_table.get_item(Key={"userId": user_id})
            user_data = user_response.get("Item")
            print(f"User data for userId {user_id}:", user_data)

            if client_data is None or user_data is None:
                print(f"Skipping clientId {client_id} due to missing client or user data")
                continue

            try:
                accuracy = float(client_data.get("round1_accuracy", 0.0) or 0.0)
                ev = float(client_data.get("ev", 0.0) or 0.0)
            except (TypeError, ValueError):
                print(f"Invalid accuracy or ev values for clientId {client_id}, setting to 0")
                accuracy = 0.0
                ev = 0.0

            clients.append({
                "clientId": client_id,
                "clientName": user_data.get("username", "Unknown"),
                "clientEmail": user_data.get("email", ""),
                "accuracy": accuracy*100,
                "ev": ev*100,
            })

        return jsonify({"clients": clients, "count": len(clients)}), 200

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500
