import React, { useState, useRef } from 'react';
import { useTranslation } from '../lib/i18n';
import { useKeyContext } from '../lib/state';
import { generateKey, saveKeyToFile, loadKeyFromFile } from '../lib/crypto';
import { useToast } from '@/hooks/use-toast';
import { Key, Copy, Download, Upload, CheckCircle, AlertCircle, RefreshCw, X } from 'lucide-react';
import { motion } from 'framer-motion';

export default function KeyManager() {
  const { t, lang } = useTranslation();
  const { keyBase64, setKey, clearKey } = useKeyContext();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const newKey = await generateKey();
      await setKey(newKey);
      toast({
        title: "Success",
        description: "New 256-bit AES key generated.",
        className: "bg-surface border-success text-success",
      });
    } catch (e) {
      toast({
        title: "Error",
        description: "Failed to generate key.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    if (keyBase64) {
      saveKeyToFile(keyBase64);
      toast({
        title: "Key Downloaded",
        description: "Save this file securely.",
        className: "bg-surface border-accent-cyan text-accent-cyan",
      });
    }
  };

  const handleLoadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const loadedBase64 = await loadKeyFromFile(file);
      await setKey(loadedBase64);
      toast({
        title: "Key Loaded",
        description: "Encryption key successfully imported.",
        className: "bg-surface border-success text-success",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to load key file.",
        variant: "destructive",
      });
    }
    
    // Reset input
    e.target.value = '';
  };

  const handleCopy = () => {
    if (keyBase64) {
      navigator.clipboard.writeText(keyBase64);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied",
        description: "Key copied to clipboard.",
        className: "bg-surface border-border",
      });
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-3xl mx-auto flex flex-col gap-6"
    >
      <div className="bg-surface border border-border rounded-xl p-6 shadow-xl relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-accent-violet/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-accent-cyan/5 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />
        
        <div className="flex items-center justify-between mb-6 relative z-10">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${keyBase64 ? 'bg-success/20 text-success' : 'bg-surface2 text-text-dim'}`}>
              <Key size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">Key Status</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className={`w-2 h-2 rounded-full ${keyBase64 ? 'bg-success shadow-[0_0_8px_rgba(63,185,80,0.6)]' : 'bg-error shadow-[0_0_8px_rgba(248,81,73,0.6)]'}`}></span>
                <span className="text-sm text-text-dim">
                  {keyBase64 ? t('key_loaded') : t('no_key')}
                </span>
              </div>
            </div>
          </div>
          
          {keyBase64 && (
            <button 
              onClick={clearKey}
              className="text-text-dim hover:text-error transition-colors flex items-center gap-1 text-sm bg-surface2 px-3 py-1.5 rounded-md border border-border"
            >
              <X size={14} />
              {t('clear_all')}
            </button>
          )}
        </div>

        <div className="relative z-10 group mb-8">
          <div className="flex justify-between items-end mb-2">
            <label className="text-sm font-medium text-foreground">Current 256-bit AES Key</label>
            {keyBase64 && (
              <button 
                onClick={handleCopy}
                className="text-xs flex items-center gap-1 text-accent-cyan hover:text-accent-cyan/80 transition-colors"
              >
                {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
                {copied ? t('copied') : t('copy')}
              </button>
            )}
          </div>
          
          <div className="relative">
            <textarea
              readOnly
              value={keyBase64 || "••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••"}
              className={`w-full bg-surface2 border border-border rounded-lg p-4 font-mono text-sm resize-none h-24 focus:outline-none focus:border-accent-cyan/50 transition-colors ${!keyBase64 ? 'text-text-dim opacity-50' : 'text-accent-cyan'}`}
              dir="ltr"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="flex items-center justify-center gap-2 bg-accent-cyan text-background font-medium py-3 px-4 rounded-lg hover:bg-accent-cyan/90 transition-all hover:shadow-[0_0_15px_rgba(57,208,216,0.3)] disabled:opacity-70"
          >
            <RefreshCw size={18} className={isGenerating ? "animate-spin" : ""} />
            {t('generate_key')}
          </button>
          
          <button
            onClick={handleSave}
            disabled={!keyBase64}
            className="flex items-center justify-center gap-2 bg-surface2 text-foreground border border-border font-medium py-3 px-4 rounded-lg hover:bg-border transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download size={18} />
            {t('save_key')}
          </button>
          
          <button
            onClick={handleLoadClick}
            className="flex items-center justify-center gap-2 bg-surface2 text-foreground border border-border font-medium py-3 px-4 rounded-lg hover:bg-border transition-colors"
          >
            <Upload size={18} />
            {t('load_key')}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept=".key,.txt" 
              className="hidden" 
            />
          </button>
        </div>
      </div>
      
      <div className="bg-surface2 border border-border/50 rounded-lg p-5 text-sm text-text-dim flex gap-3 items-start">
        <AlertCircle size={20} className="text-accent-violet shrink-0 mt-0.5" />
        <p>
          Keys are never sent to a server. This app runs entirely in your browser.
          You need the exact same key to decrypt any messages you encrypt. Save your key securely.
        </p>
      </div>
    </motion.div>
  );
}
