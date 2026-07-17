"""
crypto_utils.py
---------------
Encryption and decryption utilities using the Fernet symmetric encryption.
Follows PEP8 standards. All operations are fully documented.
"""

from cryptography.fernet import Fernet, InvalidToken


def generate_key() -> bytes:
    """
    Generate a new Fernet encryption key.

    Returns:
        bytes: A URL-safe base64-encoded 32-byte key.
    """
    return Fernet.generate_key()


def encrypt_message(message: str, key: bytes) -> str:
    """
    Encrypt a plaintext message using the provided Fernet key.

    Args:
        message (str): The plaintext message to encrypt.
        key (bytes): A valid Fernet key.

    Returns:
        str: The encrypted message as a decoded string (URL-safe base64).

    Raises:
        ValueError: If the key is invalid.
        Exception: For unexpected errors.
    """
    try:
        fernet = Fernet(key)
        encrypted_bytes = fernet.encrypt(message.encode("utf-8"))
        return encrypted_bytes.decode("utf-8")
    except (ValueError, TypeError) as e:
        raise ValueError(f"Invalid encryption key: {e}") from e
    except Exception as e:
        raise Exception(f"Encryption failed: {e}") from e


def decrypt_message(encrypted_message: str, key: bytes) -> str:
    """
    Decrypt an encrypted message using the provided Fernet key.

    Args:
        encrypted_message (str): The encrypted message string.
        key (bytes): A valid Fernet key that matches the encryption key.

    Returns:
        str: The decrypted plaintext message.

    Raises:
        ValueError: If the key is invalid or the token cannot be decrypted.
        Exception: For unexpected errors.
    """
    try:
        fernet = Fernet(key)
        decrypted_bytes = fernet.decrypt(encrypted_message.encode("utf-8"))
        return decrypted_bytes.decode("utf-8")
    except InvalidToken:
        raise ValueError(
            "Decryption failed: The key is incorrect or the message is corrupted."
        )
    except (ValueError, TypeError) as e:
        raise ValueError(f"Invalid key or message format: {e}") from e
    except Exception as e:
        raise Exception(f"Decryption failed: {e}") from e


def validate_key(key: bytes) -> bool:
    """
    Validate whether the given bytes represent a valid Fernet key.

    Args:
        key (bytes): The key to validate.

    Returns:
        bool: True if the key is valid, False otherwise.
    """
    try:
        Fernet(key)
        return True
    except Exception:
        return False
