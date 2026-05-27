from cryptography.fernet import Fernet, InvalidToken
import base64
import hashlib


class SecureEncryption:
    def __init__(self, key: str):
        """
        Initializes the encryption class with a user-supplied key.

        :param key: A string that will be converted into a Fernet-compatible key.
        """
        self.fernet = Fernet(self._generate_fernet_key(key))

    def _generate_fernet_key(self, key: str) -> bytes:
        """
        Generates a 32-byte base64-encoded key from the provided string.

        :param key: A string used to derive the Fernet key.
        :return: Fernet-compatible key.
        """
        # Use SHA-256 to get a 32-byte hash, then base64 encode it to get a Fernet key
        sha256_hash = hashlib.sha256(key.encode()).digest()
        return base64.urlsafe_b64encode(sha256_hash)

    def encrypt(self, data: str) -> str:
        """
        Encrypts the provided plaintext string.

        :param data: The plaintext string to encrypt.
        :return: The encrypted string (token).
        """
        try:
            encrypted_data = self.fernet.encrypt(data.encode())
            return encrypted_data.decode()
        except Exception as e:
            raise ValueError(f"Encryption failed: {e}")

    def decrypt(self, token: str) -> str:
        """
        Decrypts the provided encrypted token.

        :param token: The encrypted string.
        :return: The decrypted plaintext string.
        """
        try:
            decrypted_data = self.fernet.decrypt(token.encode())
            return decrypted_data.decode()
        except InvalidToken:
            raise ValueError("Decryption failed: Invalid token or incorrect key.")
        except Exception as e:
            raise ValueError(f"Decryption failed: {e}")


# Example usage
# if __name__ == "__main__":
#     # Hardcoded encryption key
#     secret_key = "my-strong-hardcoded-key"  # In production, use environment vars or key management

#     se = SecureEncryption(secret_key)

#     plaintext = "Hello, this is a secret message."
#     encrypted = se.encrypt(plaintext)
#     print("Encrypted:", encrypted)

#     decrypted = se.decrypt(encrypted)
#     print("Decrypted:", decrypted)
