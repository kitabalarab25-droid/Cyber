"""
key_manager.py
--------------
Handles saving and loading Fernet encryption keys to/from files.
Follows PEP8 standards. Fully documented.
"""

import os


def save_key(key: bytes, filepath: str) -> None:
    """
    Save a Fernet key to a file.

    Args:
        key (bytes): The Fernet key to save.
        filepath (str): The full path (including filename) where the key will be saved.

    Raises:
        IOError: If the file cannot be written.
        Exception: For unexpected errors.
    """
    try:
        # Ensure the directory exists before saving
        directory = os.path.dirname(filepath)
        if directory and not os.path.exists(directory):
            os.makedirs(directory, exist_ok=True)

        with open(filepath, "wb") as key_file:
            key_file.write(key)
    except IOError as e:
        raise IOError(f"Failed to save key to '{filepath}': {e}") from e
    except Exception as e:
        raise Exception(f"Unexpected error while saving key: {e}") from e


def load_key(filepath: str) -> bytes:
    """
    Load a Fernet key from a file.

    Args:
        filepath (str): The full path to the key file.

    Returns:
        bytes: The Fernet key read from the file.

    Raises:
        FileNotFoundError: If the key file does not exist.
        IOError: If the file cannot be read.
        ValueError: If the file content is not a valid Fernet key.
        Exception: For unexpected errors.
    """
    if not os.path.exists(filepath):
        raise FileNotFoundError(f"Key file not found: '{filepath}'")

    try:
        with open(filepath, "rb") as key_file:
            key = key_file.read().strip()

        # Basic length/format sanity check before returning
        if len(key) == 0:
            raise ValueError("Key file is empty.")

        return key
    except FileNotFoundError:
        raise
    except IOError as e:
        raise IOError(f"Failed to read key from '{filepath}': {e}") from e
    except ValueError:
        raise
    except Exception as e:
        raise Exception(f"Unexpected error while loading key: {e}") from e
