import React, { createContext, useContext, useState, ReactNode } from 'react';
import { importKey } from './crypto';

interface KeyContextType {
  keyBase64: string | null;
  cryptoKey: CryptoKey | null;
  setKey: (base64: string) => Promise<void>;
  clearKey: () => void;
}

const KeyContext = createContext<KeyContextType | undefined>(undefined);

export function KeyProvider({ children }: { children: ReactNode }) {
  const [keyBase64, setKeyBase64] = useState<string | null>(null);
  const [cryptoKey, setCryptoKey] = useState<CryptoKey | null>(null);

  const handleSetKey = async (base64: string) => {
    try {
      const imported = await importKey(base64);
      setKeyBase64(base64);
      setCryptoKey(imported);
    } catch (e) {
      throw new Error('Invalid key format');
    }
  };

  const clearKey = () => {
    setKeyBase64(null);
    setCryptoKey(null);
  };

  return (
    <KeyContext.Provider value={{ keyBase64, cryptoKey, setKey: handleSetKey, clearKey }}>
      {children}
    </KeyContext.Provider>
  );
}

export function useKeyContext() {
  const context = useContext(KeyContext);
  if (!context) {
    throw new Error('useKeyContext must be used within a KeyProvider');
  }
  return context;
}
