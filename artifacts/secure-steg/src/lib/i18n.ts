import { useState, useEffect } from 'react';

type Lang = 'en' | 'ar';

export const translations = {
  en: {
    title: "Secure Message Encryption & Steganography",
    tab_keys: "🗝️ Key Manager",
    tab_encrypt: "🔐 Encrypt & Hide",
    tab_decrypt: "🔓 Extract & Decrypt",
    generate_key: "⚡ Generate New Key",
    save_key: "💾 Save Key to File",
    load_key: "📂 Load Key File",
    no_key: "No key loaded — generate or load one first",
    key_loaded: "✅ Key loaded",
    message_placeholder: "Type your secret message here…",
    encrypt_btn: "🔒 Encrypt Message",
    encrypted_output: "Encrypted Ciphertext:",
    cover_image: "Cover Image (PNG):",
    browse_image: "📁 Browse",
    hide_btn: "🖼️ Hide in Image & Download",
    stego_image: "Stego Image (PNG):",
    extract_btn: "🔍 Extract Hidden Message",
    extracted_label: "Extracted (Encrypted) Message:",
    decrypt_btn: "🔓 Decrypt Message",
    decrypted_label: "Decrypted Message:",
    copy: "📋 Copy",
    copied: "✅ Copied!",
    clear_all: "🗑️ Clear All",
    drop_image: "Drag & drop a PNG image here, or click to select",
    image_capacity: "Capacity:",
    chars: "chars",
    error_key_required: "Encryption key is required.",
    error_msg_empty: "Message cannot be empty.",
    error_img_required: "Please select an image.",
    error_too_large: "Message is too large for this image.",
    error_decryption: "Decryption failed. Wrong key or corrupted data.",
    error_extraction: "Extraction failed. Is there a message hidden here?",
    error_img_format: "Only PNG images are supported for true lossless steganography.",
    step_1: "Step 1",
    step_2: "Step 2",
    encrypt_step: "Encrypt Message",
    hide_step: "Hide inside PNG",
    extract_step: "Extract from PNG",
    decrypt_step: "Decrypt Message"
  },
  ar: {
    title: "تشفير الرسائل وإخفائها في الصور",
    tab_keys: "🗝️ إدارة المفاتيح",
    tab_encrypt: "🔐 تشفير وإخفاء",
    tab_decrypt: "🔓 استخراج وفك تشفير",
    generate_key: "⚡ توليد مفتاح جديد",
    save_key: "💾 حفظ المفتاح",
    load_key: "📂 تحميل ملف المفتاح",
    no_key: "لا يوجد مفتاح — قم بتوليد مفتاح أو تحميله",
    key_loaded: "✅ تم تحميل المفتاح",
    message_placeholder: "اكتب رسالتك السرية هنا…",
    encrypt_btn: "🔒 تشفير الرسالة",
    encrypted_output: "النص المشفر:",
    cover_image: "صورة الغلاف (PNG):",
    browse_image: "📁 استعراض",
    hide_btn: "🖼️ إخفاء وتنزيل الصورة",
    stego_image: "صورة الإخفاء (PNG):",
    extract_btn: "🔍 استخراج الرسالة المخفية",
    extracted_label: "الرسالة المستخرجة (مشفرة):",
    decrypt_btn: "🔓 فك التشفير",
    decrypted_label: "الرسالة الأصلية:",
    copy: "📋 نسخ",
    copied: "✅ تم النسخ!",
    clear_all: "🗑️ مسح الكل",
    drop_image: "اسحب وأفلت صورة PNG هنا، أو انقر للاختيار",
    image_capacity: "السعة:",
    chars: "حرف",
    error_key_required: "مفتاح التشفير مطلوب.",
    error_msg_empty: "لا يمكن أن تكون الرسالة فارغة.",
    error_img_required: "الرجاء اختيار صورة.",
    error_too_large: "الرسالة كبيرة جداً على هذه الصورة.",
    error_decryption: "فشل فك التشفير. المفتاح خاطئ أو البيانات تالفة.",
    error_extraction: "فشل الاستخراج. هل توجد رسالة مخفية هنا؟",
    error_img_format: "يتم دعم صور PNG فقط للحصول على إخفاء حقيقي بدون فقدان.",
    step_1: "الخطوة 1",
    step_2: "الخطوة 2",
    encrypt_step: "تشفير الرسالة",
    hide_step: "إخفاء في صورة PNG",
    extract_step: "استخراج من صورة PNG",
    decrypt_step: "فك تشفير الرسالة"
  }
};

let currentLang: Lang = 'en';
const listeners = new Set<(lang: Lang) => void>();

export function setLanguage(lang: Lang) {
  currentLang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
  listeners.forEach(l => l(lang));
}

export function useTranslation() {
  const [lang, setLang] = useState<Lang>(currentLang);

  useEffect(() => {
    listeners.add(setLang);
    return () => {
      listeners.delete(setLang);
    };
  }, []);

  return {
    t: (key: keyof typeof translations['en']) => translations[lang][key],
    lang,
    setLanguage
  };
}
