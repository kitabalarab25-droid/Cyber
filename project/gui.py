"""
gui.py
------
Main graphical user interface for the Secure Message Encryption and Steganography app.
Built with Tkinter. Supports Arabic and English. Dark mode. Menu bar included.
Follows PEP8 standards. Fully documented with OOP structure.
"""

import os
import tkinter as tk
from tkinter import ttk, filedialog, messagebox, scrolledtext
import threading

from crypto_utils import generate_key, encrypt_message, decrypt_message, validate_key
from key_manager import save_key, load_key
from steganography import hide_message_in_image, extract_message_from_image


# ---------------------------------------------------------------------------
# Language dictionaries
# ---------------------------------------------------------------------------
TRANSLATIONS = {
    "en": {
        "title": "Secure Message Encryption & Steganography",
        "tab_encrypt": "🔐 Encrypt & Hide",
        "tab_decrypt": "🔓 Extract & Decrypt",
        "tab_key": "🗝️ Key Manager",
        # Key Manager tab
        "key_section": "Encryption Key",
        "btn_generate": "⚡ Generate New Key",
        "btn_save_key": "💾 Save Key to File",
        "btn_load_key": "📂 Load Key from File",
        "key_label": "Current Key:",
        "key_placeholder": "No key loaded — generate or load one first.",
        # Encrypt & Hide tab
        "msg_label": "Message to Encrypt:",
        "msg_placeholder": "Type your secret message here…",
        "btn_encrypt": "🔒 Encrypt Message",
        "encrypted_label": "Encrypted Output:",
        "image_label": "Cover Image (PNG):",
        "btn_browse_img": "📁 Browse Image",
        "output_label": "Output Image Path:",
        "btn_browse_out": "📁 Browse Output",
        "btn_hide": "🖼️ Hide in Image",
        # Decrypt & Extract tab
        "stego_label": "Stego Image (PNG):",
        "btn_browse_stego": "📁 Browse Image",
        "btn_extract": "🔍 Extract Message",
        "extracted_label": "Extracted (Encrypted) Message:",
        "btn_decrypt": "🔓 Decrypt Message",
        "decrypted_label": "Decrypted Message:",
        # Buttons
        "btn_copy": "📋 Copy",
        "btn_clear": "🗑️ Clear All",
        # Status
        "status_ready": "Ready.",
        # Menu
        "menu_file": "File",
        "menu_tools": "Tools",
        "menu_help": "Help",
        "menu_about": "About",
        "menu_exit": "Exit",
        "menu_clear": "Clear All Fields",
        "menu_lang_en": "English",
        "menu_lang_ar": "العربية",
        "menu_about_text": "About",
        "menu_help_text": "Help / Usage",
        # Dialogs
        "about_title": "About",
        "about_body": (
            "Secure Message Encryption & Steganography\n"
            "Version 1.0\n\n"
            "Encrypt messages with Fernet (AES-128-CBC)\n"
            "and hide them inside PNG images using LSB steganography.\n\n"
            "Built with Python, Tkinter, cryptography, stegano, Pillow."
        ),
        "help_title": "Help",
        "help_body": (
            "1. Go to 'Key Manager' and generate or load an encryption key.\n"
            "2. In 'Encrypt & Hide':\n"
            "   • Type your message and click 'Encrypt Message'.\n"
            "   • Browse a PNG image and choose an output path.\n"
            "   • Click 'Hide in Image' to embed the encrypted message.\n"
            "3. In 'Extract & Decrypt':\n"
            "   • Browse the stego image and click 'Extract Message'.\n"
            "   • Click 'Decrypt Message' to reveal the original text.\n"
            "4. Use the same key for encryption and decryption."
        ),
    },
    "ar": {
        "title": "تشفير الرسائل وإخفائها في الصور",
        "tab_encrypt": "🔐 تشفير وإخفاء",
        "tab_decrypt": "🔓 استخراج وفك التشفير",
        "tab_key": "🗝️ إدارة المفتاح",
        # Key Manager tab
        "key_section": "مفتاح التشفير",
        "btn_generate": "⚡ توليد مفتاح جديد",
        "btn_save_key": "💾 حفظ المفتاح",
        "btn_load_key": "📂 تحميل مفتاح",
        "key_label": "المفتاح الحالي:",
        "key_placeholder": "لا يوجد مفتاح — قم بتوليد مفتاح أو تحميله أولاً.",
        # Encrypt & Hide tab
        "msg_label": "الرسالة للتشفير:",
        "msg_placeholder": "اكتب رسالتك السرية هنا…",
        "btn_encrypt": "🔒 تشفير الرسالة",
        "encrypted_label": "النص المشفر:",
        "image_label": "صورة الغلاف (PNG):",
        "btn_browse_img": "📁 استعراض",
        "output_label": "مسار الصورة الناتجة:",
        "btn_browse_out": "📁 استعراض",
        "btn_hide": "🖼️ إخفاء في الصورة",
        # Decrypt & Extract tab
        "stego_label": "صورة الإخفاء (PNG):",
        "btn_browse_stego": "📁 استعراض",
        "btn_extract": "🔍 استخراج الرسالة",
        "extracted_label": "الرسالة المستخرجة (مشفرة):",
        "btn_decrypt": "🔓 فك التشفير",
        "decrypted_label": "الرسالة الأصلية:",
        # Buttons
        "btn_copy": "📋 نسخ",
        "btn_clear": "🗑️ مسح الكل",
        # Status
        "status_ready": "جاهز.",
        # Menu
        "menu_file": "ملف",
        "menu_tools": "أدوات",
        "menu_help": "مساعدة",
        "menu_about": "حول",
        "menu_exit": "خروج",
        "menu_clear": "مسح جميع الحقول",
        "menu_lang_en": "English",
        "menu_lang_ar": "العربية",
        "menu_about_text": "حول البرنامج",
        "menu_help_text": "تعليمات الاستخدام",
        # Dialogs
        "about_title": "حول البرنامج",
        "about_body": (
            "تشفير الرسائل وإخفائها في الصور\n"
            "الإصدار 1.0\n\n"
            "يشفر الرسائل بخوارزمية Fernet (AES-128-CBC)\n"
            "ويخفيها داخل صور PNG باستخدام تقنية LSB.\n\n"
            "مبني بـ Python, Tkinter, cryptography, stegano, Pillow."
        ),
        "help_title": "تعليمات الاستخدام",
        "help_body": (
            "1. انتقل إلى 'إدارة المفتاح' وقم بتوليد أو تحميل مفتاح تشفير.\n"
            "2. في 'تشفير وإخفاء':\n"
            "   • أدخل رسالتك واضغط 'تشفير الرسالة'.\n"
            "   • اختر صورة PNG ومسار الصورة الناتجة.\n"
            "   • اضغط 'إخفاء في الصورة' لتضمين الرسالة.\n"
            "3. في 'استخراج وفك التشفير':\n"
            "   • اختر صورة الإخفاء واضغط 'استخراج الرسالة'.\n"
            "   • اضغط 'فك التشفير' لعرض الرسالة الأصلية.\n"
            "4. يجب استخدام نفس المفتاح عند التشفير وفك التشفير."
        ),
    },
}

# ---------------------------------------------------------------------------
# Colour palette — dark theme
# ---------------------------------------------------------------------------
COLORS = {
    "bg": "#1a1a2e",
    "surface": "#16213e",
    "surface2": "#0f3460",
    "accent": "#e94560",
    "accent2": "#533483",
    "text": "#eaeaea",
    "text_dim": "#a0a0b0",
    "entry_bg": "#0d1b2a",
    "success": "#4caf50",
    "warning": "#ff9800",
    "error": "#f44336",
    "border": "#2a2a4a",
}

FONT_TITLE = ("Segoe UI", 16, "bold")
FONT_LABEL = ("Segoe UI", 10, "bold")
FONT_BODY = ("Segoe UI", 10)
FONT_MONO = ("Consolas", 9)
FONT_BTN = ("Segoe UI", 10, "bold")


class SecureMessageApp:
    """
    Main application class for the Secure Message Encryption and Steganography tool.
    Manages the GUI, language switching, and delegates operations to utility modules.
    """

    def __init__(self, root: tk.Tk) -> None:
        """
        Initialise the application.

        Args:
            root (tk.Tk): The Tkinter root window.
        """
        self.root = root
        self.lang = "en"  # Default language
        self.t = TRANSLATIONS[self.lang]  # Active translation dict

        # ---- Shared state ----
        self.current_key: bytes | None = None
        self.encrypted_text_var = tk.StringVar()  # Encrypted output (encrypt tab)
        self.extracted_text_var = tk.StringVar()  # Extracted encrypted text (decrypt tab)

        # ---- Build UI ----
        self._configure_root()
        self._build_menu()
        self._build_header()
        self._build_notebook()
        self._build_status_bar()

    # ------------------------------------------------------------------
    # Root window configuration
    # ------------------------------------------------------------------

    def _configure_root(self) -> None:
        """Apply root-window settings: title, size, colours, icon."""
        self.root.title(self.t["title"])
        self.root.geometry("920x720")
        self.root.minsize(800, 600)
        self.root.configure(bg=COLORS["bg"])
        self.root.resizable(True, True)

        # Apply ttk styling
        style = ttk.Style(self.root)
        style.theme_use("clam")

        # Notebook tabs
        style.configure(
            "TNotebook",
            background=COLORS["bg"],
            borderwidth=0,
        )
        style.configure(
            "TNotebook.Tab",
            background=COLORS["surface2"],
            foreground=COLORS["text_dim"],
            padding=[14, 8],
            font=FONT_BTN,
        )
        style.map(
            "TNotebook.Tab",
            background=[("selected", COLORS["accent2"])],
            foreground=[("selected", COLORS["text"])],
        )

        # Separator
        style.configure("TSeparator", background=COLORS["border"])

    # ------------------------------------------------------------------
    # Menu bar
    # ------------------------------------------------------------------

    def _build_menu(self) -> None:
        """Create and attach the menu bar."""
        self.menubar = tk.Menu(
            self.root,
            bg=COLORS["surface"],
            fg=COLORS["text"],
            activebackground=COLORS["accent2"],
            activeforeground=COLORS["text"],
            tearoff=False,
        )
        self.root.config(menu=self.menubar)

        # ---- File ----
        self.file_menu = tk.Menu(self.menubar, tearoff=False,
                                 bg=COLORS["surface"], fg=COLORS["text"],
                                 activebackground=COLORS["accent2"])
        self.menubar.add_cascade(label=self.t["menu_file"], menu=self.file_menu)
        self.file_menu.add_command(label=self.t["menu_exit"], command=self.root.quit)

        # ---- Tools ----
        self.tools_menu = tk.Menu(self.menubar, tearoff=False,
                                  bg=COLORS["surface"], fg=COLORS["text"],
                                  activebackground=COLORS["accent2"])
        self.menubar.add_cascade(label=self.t["menu_tools"], menu=self.tools_menu)
        self.tools_menu.add_command(label=self.t["menu_clear"], command=self._clear_all)
        self.tools_menu.add_separator()
        self.tools_menu.add_command(label=self.t["menu_lang_en"],
                                    command=lambda: self._set_language("en"))
        self.tools_menu.add_command(label=self.t["menu_lang_ar"],
                                    command=lambda: self._set_language("ar"))

        # ---- Help ----
        self.help_menu = tk.Menu(self.menubar, tearoff=False,
                                 bg=COLORS["surface"], fg=COLORS["text"],
                                 activebackground=COLORS["accent2"])
        self.menubar.add_cascade(label=self.t["menu_help"], menu=self.help_menu)
        self.help_menu.add_command(label=self.t["menu_help_text"], command=self._show_help)

        # ---- About ----
        self.about_menu = tk.Menu(self.menubar, tearoff=False,
                                  bg=COLORS["surface"], fg=COLORS["text"],
                                  activebackground=COLORS["accent2"])
        self.menubar.add_cascade(label=self.t["menu_about"], menu=self.about_menu)
        self.about_menu.add_command(label=self.t["menu_about_text"], command=self._show_about)

    # ------------------------------------------------------------------
    # Header
    # ------------------------------------------------------------------

    def _build_header(self) -> None:
        """Create the decorative header banner."""
        header_frame = tk.Frame(self.root, bg=COLORS["accent2"], height=60)
        header_frame.pack(fill=tk.X, side=tk.TOP)
        header_frame.pack_propagate(False)

        tk.Label(
            header_frame,
            text="🔐  " + self.t["title"],
            font=FONT_TITLE,
            bg=COLORS["accent2"],
            fg=COLORS["text"],
        ).pack(expand=True)

    # ------------------------------------------------------------------
    # Notebook (tabs)
    # ------------------------------------------------------------------

    def _build_notebook(self) -> None:
        """Create the tabbed interface."""
        self.notebook = ttk.Notebook(self.root)
        self.notebook.pack(fill=tk.BOTH, expand=True, padx=12, pady=(8, 4))

        # ---- Tab frames ----
        self.tab_key = tk.Frame(self.notebook, bg=COLORS["bg"])
        self.tab_encrypt = tk.Frame(self.notebook, bg=COLORS["bg"])
        self.tab_decrypt = tk.Frame(self.notebook, bg=COLORS["bg"])

        self.notebook.add(self.tab_key, text=self.t["tab_key"])
        self.notebook.add(self.tab_encrypt, text=self.t["tab_encrypt"])
        self.notebook.add(self.tab_decrypt, text=self.t["tab_decrypt"])

        self._build_key_tab()
        self._build_encrypt_tab()
        self._build_decrypt_tab()

    # ------------------------------------------------------------------
    # Helper: section header label
    # ------------------------------------------------------------------

    def _section_label(self, parent: tk.Widget, text: str) -> tk.Label:
        """Return a styled section-header label."""
        lbl = tk.Label(
            parent,
            text=text,
            font=FONT_LABEL,
            bg=COLORS["bg"],
            fg=COLORS["accent"],
            anchor="w",
        )
        return lbl

    def _make_label(self, parent: tk.Widget, text: str) -> tk.Label:
        """Return a standard field label."""
        return tk.Label(
            parent,
            text=text,
            font=FONT_LABEL,
            bg=COLORS["bg"],
            fg=COLORS["text_dim"],
            anchor="w",
        )

    def _make_entry(self, parent: tk.Widget, textvariable: tk.StringVar | None = None,
                    width: int = 60) -> tk.Entry:
        """Return a styled Entry widget."""
        return tk.Entry(
            parent,
            textvariable=textvariable,
            width=width,
            bg=COLORS["entry_bg"],
            fg=COLORS["text"],
            insertbackground=COLORS["text"],
            relief=tk.FLAT,
            font=FONT_BODY,
            bd=4,
        )

    def _make_button(self, parent: tk.Widget, text: str, command,
                     color: str = COLORS["accent2"]) -> tk.Button:
        """Return a styled Button widget."""
        return tk.Button(
            parent,
            text=text,
            command=command,
            bg=color,
            fg=COLORS["text"],
            activebackground=COLORS["accent"],
            activeforeground=COLORS["text"],
            relief=tk.FLAT,
            font=FONT_BTN,
            cursor="hand2",
            padx=10,
            pady=6,
        )

    def _make_scrolled_text(self, parent: tk.Widget, height: int = 5,
                            readonly: bool = False) -> scrolledtext.ScrolledText:
        """Return a styled ScrolledText widget."""
        st = scrolledtext.ScrolledText(
            parent,
            height=height,
            bg=COLORS["entry_bg"],
            fg=COLORS["text"],
            insertbackground=COLORS["text"],
            font=FONT_MONO,
            relief=tk.FLAT,
            bd=4,
            wrap=tk.WORD,
        )
        if readonly:
            st.configure(state=tk.DISABLED)
        return st

    # ------------------------------------------------------------------
    # Key Manager Tab
    # ------------------------------------------------------------------

    def _build_key_tab(self) -> None:
        """Populate the Key Manager tab."""
        tab = self.tab_key
        pad = {"padx": 20, "pady": 6}

        self._section_label(tab, self.t["key_section"]).pack(fill=tk.X, **pad)

        # Button row
        btn_frame = tk.Frame(tab, bg=COLORS["bg"])
        btn_frame.pack(fill=tk.X, padx=20, pady=4)

        self._make_button(btn_frame, self.t["btn_generate"],
                          self._generate_key).pack(side=tk.LEFT, padx=(0, 8))
        self._make_button(btn_frame, self.t["btn_save_key"],
                          self._save_key, COLORS["surface2"]).pack(side=tk.LEFT, padx=(0, 8))
        self._make_button(btn_frame, self.t["btn_load_key"],
                          self._load_key, COLORS["surface2"]).pack(side=tk.LEFT)

        # Key display
        self._make_label(tab, self.t["key_label"]).pack(fill=tk.X, **pad)
        self.key_display = self._make_scrolled_text(tab, height=3, readonly=True)
        self.key_display.pack(fill=tk.X, padx=20, pady=(0, 4))
        self._set_readonly_text(self.key_display, self.t["key_placeholder"])

        # Copy key button
        copy_frame = tk.Frame(tab, bg=COLORS["bg"])
        copy_frame.pack(fill=tk.X, padx=20, pady=4)
        self._make_button(copy_frame, self.t["btn_copy"],
                          lambda: self._copy_from_widget(self.key_display),
                          COLORS["surface2"]).pack(side=tk.LEFT)

    # ------------------------------------------------------------------
    # Encrypt & Hide Tab
    # ------------------------------------------------------------------

    def _build_encrypt_tab(self) -> None:
        """Populate the Encrypt & Hide tab."""
        tab = self.tab_encrypt
        pad = {"padx": 20, "pady": 4}

        # Message input
        self._make_label(tab, self.t["msg_label"]).pack(fill=tk.X, **pad)
        self.msg_input = self._make_scrolled_text(tab, height=5)
        self.msg_input.pack(fill=tk.X, padx=20, pady=(0, 4))
        self.msg_input.insert(tk.END, "")

        # Encrypt button + encrypted output
        btn_enc_frame = tk.Frame(tab, bg=COLORS["bg"])
        btn_enc_frame.pack(fill=tk.X, padx=20, pady=4)
        self._make_button(btn_enc_frame, self.t["btn_encrypt"],
                          self._encrypt_message).pack(side=tk.LEFT)

        self._make_label(tab, self.t["encrypted_label"]).pack(fill=tk.X, **pad)
        self.encrypted_display = self._make_scrolled_text(tab, height=4, readonly=True)
        self.encrypted_display.pack(fill=tk.X, padx=20, pady=(0, 4))

        copy_enc = tk.Frame(tab, bg=COLORS["bg"])
        copy_enc.pack(fill=tk.X, padx=20, pady=2)
        self._make_button(copy_enc, self.t["btn_copy"],
                          lambda: self._copy_from_widget(self.encrypted_display),
                          COLORS["surface2"]).pack(side=tk.LEFT)

        # Image selection row
        img_frame = tk.Frame(tab, bg=COLORS["bg"])
        img_frame.pack(fill=tk.X, padx=20, pady=4)
        self._make_label(img_frame, self.t["image_label"]).pack(side=tk.LEFT)

        self.cover_image_var = tk.StringVar()
        self._make_entry(img_frame, self.cover_image_var, width=45).pack(side=tk.LEFT, padx=6)
        self._make_button(img_frame, self.t["btn_browse_img"],
                          self._browse_cover_image,
                          COLORS["surface2"]).pack(side=tk.LEFT)

        # Output image path
        out_frame = tk.Frame(tab, bg=COLORS["bg"])
        out_frame.pack(fill=tk.X, padx=20, pady=4)
        self._make_label(out_frame, self.t["output_label"]).pack(side=tk.LEFT)

        self.output_image_var = tk.StringVar()
        self._make_entry(out_frame, self.output_image_var, width=45).pack(side=tk.LEFT, padx=6)
        self._make_button(out_frame, self.t["btn_browse_out"],
                          self._browse_output_image,
                          COLORS["surface2"]).pack(side=tk.LEFT)

        # Hide button
        hide_frame = tk.Frame(tab, bg=COLORS["bg"])
        hide_frame.pack(fill=tk.X, padx=20, pady=8)
        self._make_button(hide_frame, self.t["btn_hide"],
                          self._hide_message, COLORS["accent"]).pack(side=tk.LEFT)

        # Clear all
        self._make_button(hide_frame, self.t["btn_clear"],
                          self._clear_all, COLORS["surface2"]).pack(side=tk.RIGHT)

    # ------------------------------------------------------------------
    # Extract & Decrypt Tab
    # ------------------------------------------------------------------

    def _build_decrypt_tab(self) -> None:
        """Populate the Extract & Decrypt tab."""
        tab = self.tab_decrypt
        pad = {"padx": 20, "pady": 4}

        # Stego image selection
        stego_frame = tk.Frame(tab, bg=COLORS["bg"])
        stego_frame.pack(fill=tk.X, padx=20, pady=8)
        self._make_label(stego_frame, self.t["stego_label"]).pack(side=tk.LEFT)

        self.stego_image_var = tk.StringVar()
        self._make_entry(stego_frame, self.stego_image_var, width=45).pack(side=tk.LEFT, padx=6)
        self._make_button(stego_frame, self.t["btn_browse_stego"],
                          self._browse_stego_image,
                          COLORS["surface2"]).pack(side=tk.LEFT)

        # Extract button
        ext_frame = tk.Frame(tab, bg=COLORS["bg"])
        ext_frame.pack(fill=tk.X, padx=20, pady=4)
        self._make_button(ext_frame, self.t["btn_extract"],
                          self._extract_message, COLORS["accent2"]).pack(side=tk.LEFT)

        # Extracted (encrypted) text display
        self._make_label(tab, self.t["extracted_label"]).pack(fill=tk.X, **pad)
        self.extracted_display = self._make_scrolled_text(tab, height=4, readonly=True)
        self.extracted_display.pack(fill=tk.X, padx=20, pady=(0, 4))

        copy_ext = tk.Frame(tab, bg=COLORS["bg"])
        copy_ext.pack(fill=tk.X, padx=20, pady=2)
        self._make_button(copy_ext, self.t["btn_copy"],
                          lambda: self._copy_from_widget(self.extracted_display),
                          COLORS["surface2"]).pack(side=tk.LEFT)

        # Decrypt button
        dec_frame = tk.Frame(tab, bg=COLORS["bg"])
        dec_frame.pack(fill=tk.X, padx=20, pady=4)
        self._make_button(dec_frame, self.t["btn_decrypt"],
                          self._decrypt_message, COLORS["accent"]).pack(side=tk.LEFT)

        # Decrypted text display
        self._make_label(tab, self.t["decrypted_label"]).pack(fill=tk.X, **pad)
        self.decrypted_display = self._make_scrolled_text(tab, height=5, readonly=True)
        self.decrypted_display.pack(fill=tk.X, padx=20, pady=(0, 4))

        copy_dec = tk.Frame(tab, bg=COLORS["bg"])
        copy_dec.pack(fill=tk.X, padx=20, pady=2)
        self._make_button(copy_dec, self.t["btn_copy"],
                          lambda: self._copy_from_widget(self.decrypted_display),
                          COLORS["surface2"]).pack(side=tk.LEFT)

        # Clear all
        self._make_button(copy_dec, self.t["btn_clear"],
                          self._clear_all, COLORS["surface2"]).pack(side=tk.RIGHT)

    # ------------------------------------------------------------------
    # Status Bar
    # ------------------------------------------------------------------

    def _build_status_bar(self) -> None:
        """Create a status bar at the bottom of the window."""
        self.status_var = tk.StringVar(value=self.t["status_ready"])
        status_bar = tk.Label(
            self.root,
            textvariable=self.status_var,
            font=("Segoe UI", 9),
            bg=COLORS["surface2"],
            fg=COLORS["text_dim"],
            anchor="w",
            padx=10,
            pady=4,
        )
        status_bar.pack(fill=tk.X, side=tk.BOTTOM)

    # ------------------------------------------------------------------
    # Utility helpers
    # ------------------------------------------------------------------

    def _set_status(self, message: str, color: str = COLORS["text_dim"]) -> None:
        """Update the status bar message."""
        self.status_var.set(message)
        # Update immediately even if running in a thread context
        self.root.update_idletasks()

    def _set_readonly_text(self, widget: scrolledtext.ScrolledText, text: str) -> None:
        """Replace the content of a read-only ScrolledText widget."""
        widget.configure(state=tk.NORMAL)
        widget.delete("1.0", tk.END)
        widget.insert(tk.END, text)
        widget.configure(state=tk.DISABLED)

    def _copy_from_widget(self, widget: scrolledtext.ScrolledText) -> None:
        """Copy the content of a ScrolledText to the system clipboard."""
        content = widget.get("1.0", tk.END).strip()
        if content:
            self.root.clipboard_clear()
            self.root.clipboard_append(content)
            self._set_status("✅ Copied to clipboard.")
        else:
            self._set_status("⚠️ Nothing to copy.")

    # ------------------------------------------------------------------
    # Language switching
    # ------------------------------------------------------------------

    def _set_language(self, lang: str) -> None:
        """
        Switch the UI language and rebuild the interface.

        Args:
            lang (str): Language code — 'en' or 'ar'.
        """
        if lang not in TRANSLATIONS:
            return
        self.lang = lang
        self.t = TRANSLATIONS[lang]

        # Rebuild UI (simplest approach for Tkinter — destroy & recreate)
        for widget in self.root.winfo_children():
            widget.destroy()

        self._configure_root()
        self._build_menu()
        self._build_header()
        self._build_notebook()
        self._build_status_bar()

        # Restore key display if key is loaded
        if self.current_key:
            self._set_readonly_text(self.key_display, self.current_key.decode("utf-8"))

    # ------------------------------------------------------------------
    # Key operations
    # ------------------------------------------------------------------

    def _generate_key(self) -> None:
        """Generate a new Fernet encryption key and display it."""
        self.current_key = generate_key()
        self._set_readonly_text(self.key_display, self.current_key.decode("utf-8"))
        self._set_status("✅ New encryption key generated.", COLORS["success"])

    def _save_key(self) -> None:
        """Prompt the user to choose a file path and save the current key."""
        if not self.current_key:
            messagebox.showwarning("No Key", "Please generate or load a key first.")
            return
        filepath = filedialog.asksaveasfilename(
            title="Save Key",
            defaultextension=".key",
            filetypes=[("Key files", "*.key"), ("All files", "*.*")],
        )
        if not filepath:
            return
        try:
            save_key(self.current_key, filepath)
            self._set_status(f"✅ Key saved to: {filepath}", COLORS["success"])
            messagebox.showinfo("Saved", f"Key saved successfully:\n{filepath}")
        except Exception as e:
            messagebox.showerror("Save Error", str(e))
            self._set_status(f"❌ Failed to save key: {e}", COLORS["error"])

    def _load_key(self) -> None:
        """Prompt the user to select a key file and load it."""
        filepath = filedialog.askopenfilename(
            title="Load Key",
            filetypes=[("Key files", "*.key"), ("All files", "*.*")],
        )
        if not filepath:
            return
        try:
            key = load_key(filepath)
            if not validate_key(key):
                raise ValueError("The selected file does not contain a valid Fernet key.")
            self.current_key = key
            self._set_readonly_text(self.key_display, self.current_key.decode("utf-8"))
            self._set_status(f"✅ Key loaded from: {filepath}", COLORS["success"])
            messagebox.showinfo("Loaded", "Encryption key loaded successfully.")
        except Exception as e:
            messagebox.showerror("Load Error", str(e))
            self._set_status(f"❌ Failed to load key: {e}", COLORS["error"])

    # ------------------------------------------------------------------
    # Encrypt & Hide operations
    # ------------------------------------------------------------------

    def _encrypt_message(self) -> None:
        """Encrypt the message in the text input using the current key."""
        if not self.current_key:
            messagebox.showwarning("No Key", "Please generate or load an encryption key first.")
            return
        message = self.msg_input.get("1.0", tk.END).strip()
        if not message:
            messagebox.showwarning("Empty Message", "Please enter a message to encrypt.")
            return
        try:
            encrypted = encrypt_message(message, self.current_key)
            self._set_readonly_text(self.encrypted_display, encrypted)
            self._set_status("✅ Message encrypted successfully.", COLORS["success"])
        except Exception as e:
            messagebox.showerror("Encryption Error", str(e))
            self._set_status(f"❌ Encryption failed: {e}", COLORS["error"])

    def _browse_cover_image(self) -> None:
        """Open a file dialog to choose the cover PNG image."""
        path = filedialog.askopenfilename(
            title="Select Cover Image",
            filetypes=[("PNG images", "*.png")],
        )
        if path:
            self.cover_image_var.set(path)

    def _browse_output_image(self) -> None:
        """Open a file dialog to choose the output image path."""
        path = filedialog.asksaveasfilename(
            title="Save Output Image As",
            defaultextension=".png",
            filetypes=[("PNG images", "*.png")],
        )
        if path:
            self.output_image_var.set(path)

    def _hide_message(self) -> None:
        """
        Hide the encrypted message inside the selected image.
        Runs in a background thread to keep the UI responsive.
        """
        encrypted = self.encrypted_display.get("1.0", tk.END).strip()
        if not encrypted:
            messagebox.showwarning("No Encrypted Text",
                                   "Please encrypt a message before hiding it.")
            return
        cover = self.cover_image_var.get().strip()
        if not cover:
            messagebox.showwarning("No Image", "Please select a cover PNG image.")
            return
        output = self.output_image_var.get().strip()
        if not output:
            messagebox.showwarning("No Output Path", "Please specify an output image path.")
            return

        self._set_status("⏳ Hiding message in image…")

        def _worker():
            try:
                hide_message_in_image(encrypted, cover, output)
                self.root.after(0, lambda: self._set_status(
                    f"✅ Message hidden in image: {output}", COLORS["success"]))
                self.root.after(0, lambda: messagebox.showinfo(
                    "Success", f"Message successfully hidden!\nSaved to:\n{output}"))
            except Exception as e:
                self.root.after(0, lambda: messagebox.showerror("Hide Error", str(e)))
                self.root.after(0, lambda: self._set_status(
                    f"❌ Failed to hide message: {e}", COLORS["error"]))

        threading.Thread(target=_worker, daemon=True).start()

    # ------------------------------------------------------------------
    # Extract & Decrypt operations
    # ------------------------------------------------------------------

    def _browse_stego_image(self) -> None:
        """Open a file dialog to choose the stego PNG image."""
        path = filedialog.askopenfilename(
            title="Select Stego Image",
            filetypes=[("PNG images", "*.png")],
        )
        if path:
            self.stego_image_var.set(path)

    def _extract_message(self) -> None:
        """
        Extract the hidden message from the stego image.
        Runs in a background thread to keep the UI responsive.
        """
        stego = self.stego_image_var.get().strip()
        if not stego:
            messagebox.showwarning("No Image", "Please select a stego PNG image.")
            return

        self._set_status("⏳ Extracting hidden message…")

        def _worker():
            try:
                hidden = extract_message_from_image(stego)
                self.root.after(0, lambda: self._set_readonly_text(
                    self.extracted_display, hidden))
                self.root.after(0, lambda: self._set_status(
                    "✅ Message extracted successfully.", COLORS["success"]))
            except Exception as e:
                self.root.after(0, lambda: messagebox.showerror("Extract Error", str(e)))
                self.root.after(0, lambda: self._set_status(
                    f"❌ Extraction failed: {e}", COLORS["error"]))

        threading.Thread(target=_worker, daemon=True).start()

    def _decrypt_message(self) -> None:
        """Decrypt the extracted (encrypted) text using the current key."""
        if not self.current_key:
            messagebox.showwarning("No Key",
                                   "Please generate or load the decryption key first.")
            return
        encrypted = self.extracted_display.get("1.0", tk.END).strip()
        if not encrypted:
            messagebox.showwarning("No Message",
                                   "Please extract a hidden message from an image first.")
            return
        try:
            decrypted = decrypt_message(encrypted, self.current_key)
            self._set_readonly_text(self.decrypted_display, decrypted)
            self._set_status("✅ Message decrypted successfully.", COLORS["success"])
        except Exception as e:
            messagebox.showerror("Decryption Error", str(e))
            self._set_status(f"❌ Decryption failed: {e}", COLORS["error"])

    # ------------------------------------------------------------------
    # Global clear
    # ------------------------------------------------------------------

    def _clear_all(self) -> None:
        """Clear all text fields and reset the application state."""
        # Message input
        self.msg_input.delete("1.0", tk.END)

        # Encrypted output
        self._set_readonly_text(self.encrypted_display, "")

        # Image paths
        self.cover_image_var.set("")
        self.output_image_var.set("")
        self.stego_image_var.set("")

        # Extracted & decrypted
        self._set_readonly_text(self.extracted_display, "")
        self._set_readonly_text(self.decrypted_display, "")

        self._set_status("🗑️ All fields cleared.", COLORS["text_dim"])

    # ------------------------------------------------------------------
    # Info dialogs
    # ------------------------------------------------------------------

    def _show_about(self) -> None:
        """Display the About dialog."""
        messagebox.showinfo(self.t["about_title"], self.t["about_body"])

    def _show_help(self) -> None:
        """Display the Help / Usage dialog."""
        messagebox.showinfo(self.t["help_title"], self.t["help_body"])
