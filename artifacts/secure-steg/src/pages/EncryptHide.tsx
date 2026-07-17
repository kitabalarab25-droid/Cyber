import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from '../lib/i18n';
import { useKeyContext } from '../lib/state';
import { encryptMessage } from '../lib/crypto';
import { hideMessageInImageData, loadImageFile, imageDataToPngBlob, downloadBlob } from '../lib/steganography';
import { useToast } from '@/hooks/use-toast';
import { Lock, Image as ImageIcon, Download, Copy, CheckCircle, AlertCircle, UploadCloud } from 'lucide-react';
import { motion } from 'framer-motion';

export default function EncryptHide() {
  const { t, lang } = useTranslation();
  const { cryptoKey } = useKeyContext();
  const { toast } = useToast();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Step 1: Encrypt
  const [plaintext, setPlaintext] = useState('');
  const [ciphertext, setCiphertext] = useState('');
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [encryptError, setEncryptError] = useState('');

  // Step 2: Hide
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageCapacity, setImageCapacity] = useState<number>(0);
  const [isHiding, setIsHiding] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hideError, setHideError] = useState('');

  // Cleanup object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  const handleEncrypt = async () => {
    setEncryptError('');
    
    if (!cryptoKey) {
      setEncryptError(t('error_key_required'));
      return;
    }
    
    if (!plaintext.trim()) {
      setEncryptError(t('error_msg_empty'));
      return;
    }

    setIsEncrypting(true);
    try {
      const result = await encryptMessage(plaintext, cryptoKey);
      setCiphertext(result);
    } catch (e) {
      setEncryptError("Encryption failed.");
      console.error(e);
    } finally {
      setIsEncrypting(false);
    }
  };

  const handleCopy = () => {
    if (ciphertext) {
      navigator.clipboard.writeText(ciphertext);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied",
        description: "Ciphertext copied to clipboard.",
        className: "bg-surface border-border",
      });
    }
  };

  const processImageFile = async (file: File) => {
    if (file.type !== 'image/png') {
      setHideError(t('error_img_format'));
      return;
    }

    setHideError('');
    setImageFile(file);
    
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    
    const url = URL.createObjectURL(file);
    setImagePreviewUrl(url);

    // Calculate capacity roughly: (W * H * 3 channels) / 8 bits per byte - 4 bytes for header
    try {
      const { width, height } = await loadImageFile(file);
      const bytesCapacity = Math.floor((width * height * 3) / 8) - 4;
      setImageCapacity(bytesCapacity);
    } catch (e) {
      console.error("Failed to load image for capacity check", e);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleHideAndDownload = async () => {
    setHideError('');
    
    if (!ciphertext) {
      setHideError("Please encrypt a message first.");
      return;
    }
    
    if (!imageFile) {
      setHideError(t('error_img_required'));
      return;
    }

    // Check capacity
    const msgBytes = new TextEncoder().encode(ciphertext).length;
    if (msgBytes > imageCapacity) {
      setHideError(t('error_too_large'));
      return;
    }

    setIsHiding(true);
    try {
      const { imageData, width, height } = await loadImageFile(imageFile);
      const newImageData = hideMessageInImageData(imageData, ciphertext);
      const stegoBlob = await imageDataToPngBlob(newImageData, width, height);
      
      const originalName = imageFile.name.replace(/\.[^/.]+$/, "");
      downloadBlob(stegoBlob, `${originalName}_secure.png`);
      
      toast({
        title: "Success",
        description: "Message hidden successfully. File downloaded.",
        className: "bg-surface border-success text-success",
      });
    } catch (e: any) {
      setHideError(e.message || "Failed to hide message in image.");
      console.error(e);
    } finally {
      setIsHiding(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-4xl mx-auto flex flex-col gap-8 pb-10"
    >
      {/* STEP 1: ENCRYPT */}
      <div className="bg-surface border border-border rounded-xl p-6 shadow-xl relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent-cyan/0 via-accent-cyan to-accent-cyan/0 opacity-50" />
        
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 rounded-full bg-accent-cyan/20 text-accent-cyan flex items-center justify-center font-mono font-bold">
            1
          </div>
          <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
            <Lock size={20} className="text-accent-cyan" />
            {t('encrypt_step')}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Side */}
          <div className="flex flex-col gap-4">
            <textarea
              value={plaintext}
              onChange={(e) => setPlaintext(e.target.value)}
              placeholder={t('message_placeholder')}
              className="w-full bg-surface2 border border-border rounded-lg p-4 text-foreground min-h-[160px] resize-y focus:outline-none focus:border-accent-cyan/50 transition-colors"
            />
            
            {encryptError && (
              <div className="flex items-center gap-2 text-error text-sm">
                <AlertCircle size={16} />
                <span>{encryptError}</span>
              </div>
            )}
            
            <button
              onClick={handleEncrypt}
              disabled={isEncrypting || !cryptoKey}
              className="w-full flex items-center justify-center gap-2 bg-accent-cyan text-background font-medium py-3 px-4 rounded-lg hover:bg-accent-cyan/90 transition-all hover:shadow-[0_0_15px_rgba(57,208,216,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Lock size={18} />
              {t('encrypt_btn')}
            </button>
            
            {!cryptoKey && (
              <p className="text-error text-xs text-center">{t('error_key_required')}</p>
            )}
          </div>

          {/* Output Side */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-end">
              <label className="text-sm font-medium text-text-dim">{t('encrypted_output')}</label>
              {ciphertext && (
                <button 
                  onClick={handleCopy}
                  className="text-xs flex items-center gap-1 text-accent-cyan hover:text-accent-cyan/80 transition-colors"
                >
                  {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
                  {copied ? t('copied') : t('copy')}
                </button>
              )}
            </div>
            <textarea
              readOnly
              value={ciphertext}
              className="w-full bg-surface2 border border-border rounded-lg p-4 font-mono text-sm resize-none flex-grow min-h-[160px] focus:outline-none text-accent-violet break-all"
              dir="ltr"
            />
          </div>
        </div>
      </div>

      {/* STEP 2: HIDE */}
      <div className={`bg-surface border rounded-xl p-6 shadow-xl relative transition-all duration-300 ${ciphertext ? 'border-border opacity-100' : 'border-border/50 opacity-50 grayscale-[0.5]'}`}>
        
        {ciphertext && (
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent-violet/0 via-accent-violet to-accent-violet/0 opacity-50" />
        )}
        
        <div className="flex items-center gap-4 mb-6">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-mono font-bold ${ciphertext ? 'bg-accent-violet/20 text-accent-violet' : 'bg-surface2 text-text-dim'}`}>
            2
          </div>
          <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
            <ImageIcon size={20} className={ciphertext ? 'text-accent-violet' : 'text-text-dim'} />
            {t('hide_step')}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative">
          
          {/* Disable overlay if step 1 not complete */}
          {!ciphertext && (
            <div className="absolute inset-0 z-10 bg-surface/20 backdrop-blur-[1px] flex items-center justify-center rounded-lg">
              <span className="bg-surface2 px-4 py-2 rounded-full text-sm text-text-dim border border-border">
                Complete Step 1 first
              </span>
            </div>
          )}

          {/* Image Input */}
          <div className="flex flex-col gap-4">
            <label className="text-sm font-medium text-text-dim">{t('cover_image')}</label>
            
            <div 
              className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer min-h-[220px]
                ${isDragging ? 'border-accent-violet bg-accent-violet/5' : 'border-border hover:border-accent-violet/50 hover:bg-surface2/50'}
                ${imagePreviewUrl ? 'p-2' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/png" 
                className="hidden" 
              />
              
              {imagePreviewUrl ? (
                <div className="relative w-full h-full min-h-[200px] rounded-lg overflow-hidden flex items-center justify-center bg-black/20">
                  <img 
                    src={imagePreviewUrl} 
                    alt="Preview" 
                    className="max-w-full max-h-[200px] object-contain"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity">
                    <span className="text-white flex items-center gap-2 bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm">
                      <UploadCloud size={18} /> Change Image
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full bg-surface2 flex items-center justify-center mb-4 text-text-dim group-hover:text-accent-violet transition-colors">
                    <UploadCloud size={32} />
                  </div>
                  <p className="text-foreground font-medium mb-1">{t('drop_image')}</p>
                  <p className="text-sm text-text-dim">{t('error_img_format')}</p>
                </>
              )}
            </div>
            
            {imageCapacity > 0 && (
              <div className="flex justify-between items-center text-sm px-1">
                <span className="text-text-dim">{t('image_capacity')}</span>
                <span className={`font-mono ${new TextEncoder().encode(ciphertext).length > imageCapacity ? 'text-error' : 'text-accent-cyan'}`}>
                  {new TextEncoder().encode(ciphertext).length} / {imageCapacity} {t('chars')}
                </span>
              </div>
            )}
          </div>

          {/* Action Side */}
          <div className="flex flex-col justify-end gap-4">
            
            <div className="bg-surface2 border border-border rounded-lg p-5 text-sm text-text-dim flex gap-3 items-start h-full">
              <ImageIcon size={20} className="text-accent-violet shrink-0 mt-0.5" />
              <div>
                <p className="mb-2">
                  The ciphertext will be encoded into the least significant bits (LSB) of the image pixels.
                </p>
                <p>
                  The resulting image will look identical to the human eye, but will carry your secret payload. 
                  <strong className="text-foreground ml-1">Do not compress, resize, or convert the downloaded PNG</strong>, as that destroys the hidden data.
                </p>
              </div>
            </div>

            {hideError && (
              <div className="flex items-center gap-2 text-error text-sm mt-2">
                <AlertCircle size={16} />
                <span>{hideError}</span>
              </div>
            )}

            <button
              onClick={handleHideAndDownload}
              disabled={isHiding || !imageFile || !ciphertext || (new TextEncoder().encode(ciphertext).length > imageCapacity)}
              className="w-full flex items-center justify-center gap-2 bg-accent-violet text-background font-medium py-4 px-4 rounded-lg hover:bg-accent-violet/90 transition-all hover:shadow-[0_0_15px_rgba(163,113,247,0.3)] disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              <Download size={20} />
              {t('hide_btn')}
            </button>
          </div>
        </div>
      </div>

    </motion.div>
  );
}
