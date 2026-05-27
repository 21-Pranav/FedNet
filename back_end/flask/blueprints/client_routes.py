import uuid
from decimal import Decimal
from flask import Blueprint, request, jsonify
from config import metadata_table, participation, users_table, JWT_SECRET_KEY
from utils.jwt_utils import generate_token, decode_token

clients = Blueprint("clients", __name__)


@clients.route("/participate", methods=["POST"])
def register_client():
    data = request.get_json()
    user_id    = data.get("userId")
    model_id   = data.get("modelId")
    secret_key = data.get("secretKey")

    # 1. Validate model and secretKey
    model = metadata_table.get_item(Key={"modelId": model_id}).get("Item")
    if not model or model.get("secretKey") != secret_key:
        return jsonify({"error": "Invalid model or secret key"}), 401

    # 2. Get participatedClients list (list of {userId, clientId})
    participated_clients = model.get("participatedClients", [])

    # 3. Check if user already participated
    existing_client_id = None
    for entry in participated_clients:
        if entry.get("userId") == user_id:
            existing_client_id = entry["clientId"]
            break

    if existing_client_id:
        # 4. Get existing participation info
        item = participation.get_item(Key={"clientId": existing_client_id}).get("Item", {})
        round_value = item.get("round", 1)
        if isinstance(round_value, Decimal):
            round_value = int(round_value)

        # 5. Generate JWT token including clientId
        token = generate_token({
            "modelId":  model_id,
            "userId":   user_id,
            "clientId": existing_client_id
        })

        print(f"[EXISTING] Token for user {user_id}: {token}")  # ✅ Print the token

        return jsonify({
         
            "token": token
     
        })

    # 6. New client case
    new_client_id = str(uuid.uuid4())
    round_value = 1

    # 7. Add new client to participatedClients list
    participated_clients.append({
        "userId":   user_id,
        "clientId": new_client_id
    })

    metadata_table.update_item(
        Key={"modelId": model_id},
        UpdateExpression="SET participatedClients = :pc",
        ExpressionAttributeValues={":pc": participated_clients}
    )

    # 8. Insert into participation table
    participation.put_item(Item={
        "clientId":        new_client_id,
        "userId":          user_id,
        "modelId":         model_id,
        "round":           round_value,
        "round1_accuracy": "",
        "ev":              ""
    })

    # 9. Generate token for new participant
    token = generate_token({
        "modelId":  model_id,
        "userId":   user_id,
        "clientId": new_client_id
    })

    print(f"[NEW] Token for user {user_id}: {token}")  # ✅ Print the token

    return jsonify({
      
        "token": token
    })
     
@clients.route("/getModelMetadata", methods=["GET"])
def get_metadata():
    # 1. Extract and validate token
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return jsonify({"error": "Missing or invalid Authorization header"}), 401

    token = auth.split(" ", 1)[1]
    payload = decode_token(token)
    if "error" in payload:
        return jsonify(payload), 401

    model_id = payload.get("modelId")
    user_id  = payload.get("userId")

    print(f"[GET METADATA] modelId: {model_id}, userId: {user_id}")

    # 2. Fetch model from metadata_table
    model = metadata_table.get_item(Key={"modelId": model_id}).get("Item")
    if not model:
        return jsonify({"error": "Model not found"}), 404

    model_user_id = model.get("userId")  # ✅ FIXED: was incorrectly written as model.get_item("userId")

    # 3. Find clientId for this user in participatedClients
    participated_clients = model.get("participatedClients", [])
    client_id = None
    for entry in participated_clients:
        if entry.get("userId") == user_id:
            client_id = entry.get("clientId")
            break

    if not client_id:
        return jsonify({"error": "Client not registered for this model"}), 404

    # 4. Fetch participation info
    participation_item = participation.get_item(Key={"clientId": client_id}).get("Item", {})
    round_value = participation_item.get("round", 1)
    if isinstance(round_value, Decimal):
        round_value = int(round_value)

    # 5. Fetch model creator (user) info
    user = users_table.get_item(Key={"userId": model_user_id}).get("Item")
    if not user:
        return jsonify({"error": "User not found"}), 404

    # 6. Build response
    return jsonify({
        "modelId":         model_id,
        "modelName":       model.get("modelName"),
        "modelType":       model.get("modelType"),
        "framework":      model.get("framework"),
        "username":        user.get("username"),
        "email":           user.get("email"),
        "round":           round_value,
        "objective":       model.get("objective", ""),
        "description":     model.get("description", ""),
        "message":         model.get("message", ""),
        "dataRequirement": model.get("dataRequirement", ""),
        "datasetFormat":   model.get("datasetFormat", ""),
        "organization":    "xyz"  # Replace this with dynamic value if needed
    })
