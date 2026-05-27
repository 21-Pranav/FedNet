import json
from cryptography.fernet import Fernet

FERNET_KEY = b'YOUR_GENERATED_FERNET_KEY'  # Change this!
fernet = Fernet(FERNET_KEY)

def encrypt_json(data: dict) -> str:
    json_str = json.dumps(data)
    return fernet.encrypt(json_str.encode()).decode()

def decrypt_json(encrypted: str) -> dict:
    return json.loads(fernet.decrypt(encrypted.encode()).decode())
