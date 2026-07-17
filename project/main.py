"""
main.py
-------
Entry point for the Secure Message Encryption and Steganography application.
Initialises the Tkinter root window and launches the GUI.

Usage:
    python main.py

Follows PEP8 standards. Fully documented.
"""

import tkinter as tk
from gui import SecureMessageApp


def main() -> None:
    """
    Create the Tkinter root window and start the application event loop.
    """
    root = tk.Tk()

    # Instantiate the main application (builds the entire UI)
    app = SecureMessageApp(root)  # noqa: F841  (kept to prevent GC)

    # Start the Tkinter main event loop — blocks until the window is closed
    root.mainloop()


if __name__ == "__main__":
    main()
