# Secure Message Encryption & Steganography

A professional desktop application that lets you **encrypt secret messages** and **hide them inside PNG images** using strong cryptography (Fernet / AES-128-CBC) and LSB steganography.

---

## Features

| Feature | Description |
|---|---|
| 🔑 Key Generation | Generate a cryptographically secure Fernet key |
| 💾 Save / Load Key | Persist keys to `.key` files for reuse |
| 🔒 Message Encryption | Encrypt any text with the Fernet algorithm |
| 🖼️ Hide in Image | Embed encrypted text inside a PNG using LSB steganography |
| 🔍 Extract from Image | Retrieve the hidden message from a stego image |
| 🔓 Decryption | Decrypt the extracted message back to plaintext |
| 📋 Clipboard Copy | Copy any output to the clipboard with one click |
| 🌐 Bilingual UI | Toggle between English and Arabic at runtime |
| 🌙 Dark Mode | Modern dark UI throughout |

---

## Project Structure

```
project/
├── main.py            ← Entry point — run this
├── gui.py             ← Tkinter GUI (SecureMessageApp class)
├── crypto_utils.py    ← Encryption / decryption (Fernet)
├── steganography.py   ← Hide / extract messages (LSB)
├── key_manager.py     ← Save / load key files
├── requirements.txt   ← Python dependencies
├── README.md          ← This file
└── assets/            ← (place sample images here)
```

---

## Installation

### Prerequisites

- Python 3.10 or newer
- `pip` package manager

### Steps

```bash
# 1. Clone or download the project folder
cd project

# 2. (Optional but recommended) create a virtual environment
python -m venv venv
source venv/bin/activate      # Linux / macOS
venv\Scripts\activate.bat     # Windows

# 3. Install dependencies
pip install -r requirements.txt
```

---

## Running the Application

```bash
python main.py
```

The GUI window opens immediately.

---

## Usage Guide

### 1. Generate or Load an Encryption Key

1. Open the **🗝️ Key Manager** tab.
2. Click **⚡ Generate New Key** to create a fresh Fernet key.
   - Or click **📂 Load Key from File** to reuse a previously saved key.
3. Click **💾 Save Key to File** and choose a safe location (e.g. `my_key.key`).

> ⚠️ **Keep your key safe.** Anyone with the key and the stego image can decrypt the message.

---

### 2. Encrypting a Message

1. Open the **🔐 Encrypt & Hide** tab.
2. Type your secret message in the **Message to Encrypt** box.
3. Click **🔒 Encrypt Message**.
   - The encrypted ciphertext appears in the **Encrypted Output** box.

---

### 3. Hiding the Encrypted Message in an Image

1. Still in the **🔐 Encrypt & Hide** tab:
2. Click **📁 Browse Image** next to **Cover Image (PNG)** and select a PNG file.
3. Click **📁 Browse Output** and choose where to save the stego image.
4. Click **🖼️ Hide in Image**.
   - A new PNG is saved at the output path — visually identical to the original but containing your secret.

---

### 4. Extracting the Hidden Message

1. Open the **🔓 Extract & Decrypt** tab.
2. Click **📁 Browse Image** next to **Stego Image (PNG)** and select the stego PNG.
3. Click **🔍 Extract Message**.
   - The encrypted ciphertext appears in the **Extracted (Encrypted) Message** box.

---

### 5. Decrypting the Message

1. Make sure the correct key is loaded in the **🗝️ Key Manager** tab.
2. Click **🔓 Decrypt Message** in the **Extract & Decrypt** tab.
   - The original plaintext appears in **Decrypted Message**.

---

## Screenshots

> _Place screenshots here after running the app._
>
> ![Key Manager tab](assets/screenshot_key_manager.png)
> ![Encrypt & Hide tab](assets/screenshot_encrypt.png)
> ![Extract & Decrypt tab](assets/screenshot_decrypt.png)

---

## Security Notes

- Keys are generated using Python's `os.urandom()` via the `cryptography` library (CSPRNG).
- Fernet provides authenticated encryption — tampering with the ciphertext is detected.
- LSB steganography is not meant to be undetectable under forensic analysis; it provides obscurity, not security. Combine it with strong encryption (this app does both).

---

## Dependencies

| Package | Purpose |
|---|---|
| `cryptography` | Fernet authenticated symmetric encryption |
| `stegano` | LSB steganography for PNG images |
| `Pillow` | Image opening and saving |

---

## License

MIT — free for personal and educational use.
