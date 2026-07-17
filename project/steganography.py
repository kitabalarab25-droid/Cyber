"""
steganography.py
----------------
LSB (Least Significant Bit) steganography utilities using the stegano library.
Supports hiding encrypted text inside PNG images and extracting it back.
Follows PEP8 standards. Fully documented.
"""

import os
from stegano import lsb
from PIL import Image


def hide_message_in_image(message: str, input_image_path: str, output_image_path: str) -> None:
    """
    Hide a text message inside a PNG image using LSB steganography.

    Args:
        message (str): The text (typically an encrypted string) to hide.
        input_image_path (str): Path to the original PNG image.
        output_image_path (str): Path where the new image (with hidden message) will be saved.

    Raises:
        FileNotFoundError: If the input image does not exist.
        ValueError: If the input image is not a PNG, or the message is empty,
                    or the image is too small to hold the message.
        Exception: For unexpected errors.
    """
    # Validate input image existence
    if not os.path.exists(input_image_path):
        raise FileNotFoundError(f"Image not found: '{input_image_path}'")

    # Validate PNG format
    ext = os.path.splitext(input_image_path)[1].lower()
    if ext != ".png":
        raise ValueError("Only PNG images are supported for steganography.")

    # Validate message is not empty
    if not message or not message.strip():
        raise ValueError("Cannot hide an empty message.")

    try:
        # Verify image can be opened
        with Image.open(input_image_path) as img:
            width, height = img.size
            # Rough capacity check: each pixel's LSB can hold ~1 bit → 3 bits/pixel
            # stegano encodes in UTF-8 so each char ≈ 8 bits; add delimiter overhead
            max_chars = (width * height * 3) // 8
            if len(message) > max_chars:
                raise ValueError(
                    f"Message is too long for this image. "
                    f"Max ~{max_chars} characters for a {width}×{height} image."
                )

        # Hide the message using LSB steganography
        secret_image = lsb.hide(input_image_path, message)

        # Ensure output directory exists
        output_dir = os.path.dirname(output_image_path)
        if output_dir and not os.path.exists(output_dir):
            os.makedirs(output_dir, exist_ok=True)

        # Save the stego image; force PNG format
        if not output_image_path.lower().endswith(".png"):
            output_image_path += ".png"
        secret_image.save(output_image_path)

    except (FileNotFoundError, ValueError):
        raise
    except Exception as e:
        raise Exception(f"Failed to hide message in image: {e}") from e


def extract_message_from_image(image_path: str) -> str:
    """
    Extract a hidden text message from a PNG image using LSB steganography.

    Args:
        image_path (str): Path to the PNG image that contains a hidden message.

    Returns:
        str: The extracted hidden message.

    Raises:
        FileNotFoundError: If the image does not exist.
        ValueError: If the image is not a PNG or no hidden message is found.
        Exception: For unexpected errors.
    """
    # Validate image existence
    if not os.path.exists(image_path):
        raise FileNotFoundError(f"Image not found: '{image_path}'")

    # Validate PNG format
    ext = os.path.splitext(image_path)[1].lower()
    if ext != ".png":
        raise ValueError("Only PNG images are supported for message extraction.")

    try:
        hidden_message = lsb.reveal(image_path)

        if hidden_message is None or hidden_message.strip() == "":
            raise ValueError("No hidden message was found in this image.")

        return hidden_message

    except (FileNotFoundError, ValueError):
        raise
    except Exception as e:
        raise Exception(f"Failed to extract message from image: {e}") from e
