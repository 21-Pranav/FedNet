
import uuid
import secrets
import hashlib
import datetime
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from flask import Blueprint, request, jsonify, redirect
from boto3.dynamodb.conditions import Attr
from config import users_table

auth = Blueprint("auth", __name__)

# Email config from .env
EMAIL_HOST = os.getenv("EMAIL_HOST")
EMAIL_PORT = int(os.getenv("EMAIL_PORT", 587))
EMAIL_ADDRESS = os.getenv("EMAIL_ADDRESS")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")

# Session and frontend config
SESSION_DURATION_HOURS = 12
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5000")

def hash_password(password):
    return hashlib.sha256(password.encode()).hexdigest()

def current_timestamp_iso():
    return datetime.datetime.utcnow().isoformat()

def is_token_expired(created_at_iso):
    created_time = datetime.datetime.fromisoformat(created_at_iso)
    now = datetime.datetime.utcnow()
    return (now - created_time) > datetime.timedelta(hours=SESSION_DURATION_HOURS)

def send_verification_email(email, token):
    verification_link = f"{BACKEND_URL}/api/verify-email?token={token}"
    msg = MIMEMultipart()
    msg['From'] = EMAIL_ADDRESS
    msg['To'] = email
    msg['Subject'] = 'FedNet Email Verification'

    body = f"""
    Hello,<br><br>
    Please verify your email by clicking the link below:<br>
    <a href="{verification_link}">Verify Email</a><br><br>
    If you did not request this, please ignore this email.<br><br>
    Regards,<br>
    FedNet Team
    """
    msg.attach(MIMEText(body, 'html'))

    try:
        with smtplib.SMTP(EMAIL_HOST, EMAIL_PORT) as server:
            server.starttls()
            server.login(EMAIL_ADDRESS, EMAIL_PASSWORD)
            server.sendmail(EMAIL_ADDRESS, email, msg.as_string())
        print(f"✅ Verification email sent to {email}")
    except Exception as e:
        print("❌ Failed to send verification email:", e)

@auth.route("/register", methods=["POST"])
def register():
    try:
        data = request.get_json()
        username = data.get("username", "").strip()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not username or not email or not password:
            return jsonify({"error": "Username, Email, and Password are required"}), 400

        existing_user_resp = users_table.scan(
            FilterExpression=Attr("email").eq(email)
        )
        existing_users = existing_user_resp.get("Items", [])
        if existing_users:
            return jsonify({"error": "Email already registered"}), 400

        hashed_password = hash_password(password)
        user_id = str(uuid.uuid4())
        session_token = secrets.token_urlsafe(32)
        session_token_created_at = current_timestamp_iso()
        email_verification_token = secrets.token_urlsafe(48)

        users_table.put_item(
            Item={
                "userId": user_id,
                "username": username,
                "email": email,
                "password": hashed_password,
                "modelIds": [],
                "model_participated": [],
                "sessionToken": session_token,
                "sessionTokenCreatedAt": session_token_created_at,
                "emailVerified": False,
                "emailVerificationToken": email_verification_token
            }
        )
        print(f"📝 Registered user {email} with userId {user_id}")
        send_verification_email(email, email_verification_token)

        return jsonify({
            "status": "success",
            "userId": user_id,
            "message": "User registered successfully. Please check your email to verify your account."
        }), 200
    except Exception as e:
        print("❌ Error in register:", str(e))
        return jsonify({"error": str(e)}), 500

@auth.route("/verify-email", methods=["GET"])
def verify_email():
    token = request.args.get("token")
    if not token:
        return jsonify({"error": "Verification token is missing"}), 400

    response = users_table.scan(
        FilterExpression=Attr("emailVerificationToken").eq(token)
    )
    users = response.get("Items", [])
    if not users:
        return jsonify({"error": "Invalid or expired verification token"}), 400

    user = users[0]
    if user.get("emailVerified"):
        return redirect(f"{FRONTEND_URL}/auth?mode=login")

    users_table.update_item(
        Key={"userId": user["userId"]},
        UpdateExpression="SET emailVerified = :v REMOVE emailVerificationToken",
        ExpressionAttributeValues={":v": True}
    )
    print(f"✅ Email verified for userId {user['userId']}")
    return redirect(f"{FRONTEND_URL}/auth?mode=login")

@auth.route("/login", methods=["POST"])
def login():
    try:
        data = request.get_json()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not email or not password:
            return jsonify({"error": "Email and password are required"}), 400

        hashed_password = hash_password(password)

        response = users_table.scan(
            FilterExpression=Attr("email").eq(email)
        )
        users = response.get("Items", [])
        if not users or users[0]["password"] != hashed_password:
            return jsonify({"error": "Invalid credentials"}), 401

        if not users[0].get("emailVerified", False):
            return jsonify({"error": "Email not verified. Please verify your email before logging in."}), 403

        session_token = secrets.token_urlsafe(32)
        session_token_created_at = current_timestamp_iso()

        users_table.update_item(
            Key={"userId": users[0]["userId"]},
            UpdateExpression="SET sessionToken = :s, sessionTokenCreatedAt = :t",
            ExpressionAttributeValues={
                ":s": session_token,
                ":t": session_token_created_at
            }
        )

        print(f"🔐 User {email} logged in with session token")
        return jsonify({
            "status": "success",
            "userId": users[0]["userId"],
            "sessionToken": session_token
        }), 200
    except Exception as e:
        print("❌ Error in login:", str(e))
        return jsonify({"error": str(e)}), 500

@auth.route("/checkSession", methods=["POST"])
def check_session():
    try:
        data = request.get_json()
        session_token = data.get("sessionToken")
        if not session_token:
            return jsonify({"error": "Session token required"}), 400

        response = users_table.scan(
            FilterExpression=Attr("sessionToken").eq(session_token)
        )
        users = response.get("Items", [])
        if not users:
            return jsonify({"authenticated": False}), 401

        session_created_at = users[0].get("sessionTokenCreatedAt")
        if not session_created_at or is_token_expired(session_created_at):
            users_table.update_item(
                Key={"userId": users[0]["userId"]},
                UpdateExpression="REMOVE sessionToken, sessionTokenCreatedAt"
            )
            return jsonify({"authenticated": False, "message": "Session expired"}), 401

        return jsonify({"authenticated": True, "userId": users[0]["userId"]}), 200
    except Exception as e:
        print("❌ Error in checkSession:", str(e))
        return jsonify({"error": str(e)}), 500

@auth.route("/google-auth", methods=["POST"])
def google_login():
    try:
        data = request.get_json()
        email = data.get("email", "").strip().lower()
        username = data.get("username", "").strip()
        if not email or not username:
            return jsonify({"error": "Invalid Google user data"}), 400

        response = users_table.scan(
            FilterExpression=Attr("email").eq(email)
        )
        users = response.get("Items", [])

        if users:
            user_id = users[0]["userId"]
        else:
            user_id = str(uuid.uuid4())
            users_table.put_item(
                Item={
                    "userId": user_id,
                    "username": username,
                    "email": email,
                    "password": "",
                    "modelIds": [],
                    "model_participated": [],
                    "sessionToken": "",
                    "sessionTokenCreatedAt": "",
                    "emailVerified": True,
                }
            )

        session_token = secrets.token_urlsafe(32)
        session_token_created_at = current_timestamp_iso()

        users_table.update_item(
            Key={"userId": user_id},
            UpdateExpression="SET sessionToken = :s, sessionTokenCreatedAt = :t",
            ExpressionAttributeValues={
                ":s": session_token,
                ":t": session_token_created_at,
            }
        )

        return jsonify({
            "status": "success",
            "userId": user_id,
            "sessionToken": session_token
        }), 200
    except Exception as e:
        print("❌ Google login error:", str(e))
        return jsonify({"error": str(e)}), 500
