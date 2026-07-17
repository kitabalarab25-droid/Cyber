import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from '../lib/i18n';
import { useKeyContext } from '../lib/state';
import { decryptMessage } from '../lib/crypto';
import { extractMessageFromImageData, loadImageFile } from '../lib/steganography';
import { useToast } from '@/hooks/use-toast';
import { Unlock, Search, Copy, CheckCircle, AlertCircle, UploadCloud, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ExtractDecrypt() {
  const { t, lang } = useTranslation();
  const { cryptoKey } = useKeyContext();
  const { toast } = useToast();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Step 1: Extract
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [extractedCiphertext, setExtractedCiphertext] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState('');

  // Step 2: Decrypt
  const [decryptedMessage, setDecryptedMessage] = useState('');
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [decryptError, setDecryptError] = useState('');
  const [copied, setCopied] = useState(false);

  // Cleanup object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  const processImageFile = async (file: File) => {
    if (file.type !== 'image/png') {
      setExtractError(t('error_img_format'));
      return;
    }

    setExtractError('');
    setExtractedCiphertext('');
    setDecryptedMessage('');
    setImageFile(file);
    
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    
    const url = URL.createObjectURL(file);
    setImagePreviewUrl(url);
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

  const handleExtract = async () => {
    setExtractError('');
    setExtractedCiphertext('');
    
    if (!imageFile) {
      setExtractError(t('error_img_required'));
      return;
    }

    setIsExtracting(true);
    try {
      const { imageData } = await loadImageFile(imageFile);
      const message = extractMessageFromImageData(imageData);
      setExtractedCiphertext(message);
      toast({
        title: "Extraction Successful",
        description: "Hidden data found.",
        className: "bg-surface border-success text-success",
      });
    } catch (e: any) {
      setExtractError(t('error_extraction'));
      console.error(e);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleDecrypt = async () => {
    setDecryptError('');
    setDecryptedMessage('');
    
    if (!cryptoKey) {
      setDecryptError(t('error_key_required'));
      return;
    }
    
    if (!extractedCiphertext) {
      return;
    }

    setIsDecrypting(true);
    try {
      const plaintext = await decryptMessage(extractedCiphertext, cryptoKey);
      setDecryptedMessage(plaintext);
      toast({
        title: "Decryption Successful",
        description: "Message unlocked.",
        className: "bg-surface border-success text-success",
      });
    } catch (e) {
      setDecryptError(t('error_decryption'));
      console.error(e);
    } finally {
      setIsDecrypting(false);
    }
  };

  const handleCopy = () => {
    if (decryptedMessage) {
      navigator.clipboard.writeText(decryptedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied",
        description: "Message copied to clipboard.",
        className: "bg-surface border-border",
      });
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-4xl mx-auto flex flex-col gap-8 pb-10"
    >
      {/* STEP 1: EXTRACT */}
      <div className="bg-surface border border-border rounded-xl p-6 shadow-xl relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent-violet/0 via-accent-violet to-accent-violet/0 opacity-50" />
        
        <div className="flex items-center gap-4 mb-6">
          <div className="w-10 h-10 rounded-full bg-accent-violet/20 text-accent-violet flex items-center justify-center font-mono font-bold">
            1
          </div>
          <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
            <Search size={20} className="text-accent-violet" />
            {t('extract_step')}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Image Input side */}
          <div className="flex flex-col gap-4">
            <label className="text-sm font-medium text-text-dim">{t('stego_image')}</label>
            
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
                    <ImageIcon size={32} />
                  </div>
                  <p className="text-foreground font-medium mb-1">{t('drop_image')}</p>
                </>
              )}
            </div>

            {extractError && (
              <div className="flex items-center gap-2 text-error text-sm">
                <AlertCircle size={16} />
                <span>{extractError}</span>
              </div>
            )}
            
            <button
              onClick={handleExtract}
              disabled={isExtracting || !imageFile}
              className="w-full flex items-center justify-center gap-2 bg-accent-violet text-background font-medium py-3 px-4 rounded-lg hover:bg-accent-violet/90 transition-all hover:shadow-[0_0_15px_rgba(163,113,247,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Search size={18} />
              {t('extract_btn')}
            </button>
          </div>

          {/* Output Side */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-text-dim mt-2">{t('extracted_label')}</label>
            <textarea
              readOnly
              value={extractedCiphertext}
              placeholder="Extracted data will appear here..."
              className="w-full bg-surface2 border border-border rounded-lg p-4 font-mono text-sm resize-none flex-grow min-h-[220px] focus:outline-none text-text-dim break-all"
              dir="ltr"
            />
          </div>
        </div>
      </div>

      {/* STEP 2: DECRYPT */}
      <div className={`bg-surface border rounded-xl p-6 shadow-xl relative transition-all duration-300 ${extractedCiphertext ? 'border-border opacity-100' : 'border-border/50 opacity-50 grayscale-[0.5]'}`}>
        
        {extractedCiphertext && (
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent-cyan/0 via-accent-cyan to-accent-cyan/0 opacity-50" />
        )}
        
        <div className="flex items-center gap-4 mb-6">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-mono font-bold ${extractedCiphertext ? 'bg-accent-cyan/20 text-accent-cyan' : 'bg-surface2 text-text-dim'}`}>
            2
          </div>
          <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
            <Unlock size={20} className={extractedCiphertext ? 'text-accent-cyan' : 'text-text-dim'} />
            {t('decrypt_step')}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative">
          
          {/* Disable overlay if step 1 not complete */}
          {!extractedCiphertext && (
            <div className="absolute inset-0 z-10 bg-surface/20 backdrop-blur-[1px] flex items-center justify-center rounded-lg">
              <span className="bg-surface2 px-4 py-2 rounded-full text-sm text-text-dim border border-border">
                Extract ciphertext first
              </span>
            </div>
          )}

          {/* Action side */}
          <div className="flex flex-col gap-4">
            
            {!cryptoKey ? (
              <div className="bg-error/10 border border-error/20 rounded-lg p-5 text-sm text-error flex gap-3 items-start h-full">
                <AlertCircle size={20} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold mb-1">{t('error_key_required')}</p>
                  <p>You must load your encryption key in the Key Manager tab before you can decrypt messages.</p>
                </div>
              </div>
            ) : (
              <div className="bg-surface2 border border-border rounded-lg p-5 text-sm text-text-dim flex gap-3 items-start h-full">
                <Unlock size={20} className="text-accent-cyan shrink-0 mt-0.5" />
                <p>
                  Using your loaded 256-bit AES key to decrypt the ciphertext. If the wrong key is used, decryption will fail.
                </p>
              </div>
            )}

            {decryptError && (
              <div className="flex items-center gap-2 text-error text-sm">
                <AlertCircle size={16} />
                <span>{decryptError}</span>
              </div>
            )}

            <button
              onClick={handleDecrypt}
              disabled={isDecrypting || !extractedCiphertext || !cryptoKey}
              className="w-full flex items-center justify-center gap-2 bg-accent-cyan text-background font-medium py-4 px-4 rounded-lg hover:bg-accent-cyan/90 transition-all hover:shadow-[0_0_15px_rgba(57,208,216,0.3)] disabled:opacity-50 disabled:cursor-not-allowed mt-auto"
            >
              <Unlock size={20} />
              {t('decrypt_btn')}
            </button>
          </div>

          {/* Output Side */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-end">
              <label className="text-sm font-medium text-text-dim">{t('decrypted_label')}</label>
              {decryptedMessage && (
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
              value={decryptedMessage}
              placeholder="Original message will appear here..."
              className="w-full bg-surface2 border border-border rounded-lg p-4 text-foreground min-h-[160px] resize-y flex-grow focus:outline-none"
            />
          </div>

        </div>
      </div>

    </motion.div>
  );
}
