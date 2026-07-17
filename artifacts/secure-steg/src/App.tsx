import React, { useState } from 'react';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { Toaster } from '@/components/ui/toaster';
import { Shield, Globe } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';

import { KeyProvider } from './lib/state';
import { useTranslation } from './lib/i18n';
import KeyManager from './pages/KeyManager';
import EncryptHide from './pages/EncryptHide';
import ExtractDecrypt from './pages/ExtractDecrypt';

function AppLayout() {
  const { t, lang, setLanguage } = useTranslation();
  const [activeTab, setActiveTab] = useState<'keys' | 'encrypt' | 'decrypt'>('keys');

  const toggleLang = () => {
    setLanguage(lang === 'en' ? 'ar' : 'en');
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-accent-cyan/30">
      {/* Header */}
      <header className="border-b border-border bg-surface sticky top-0 z-50">
        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-background via-border to-background" />
        
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-accent-cyan to-accent-violet flex items-center justify-center shadow-[0_0_15px_rgba(57,208,216,0.3)]">
              <Shield size={18} className="text-background" />
            </div>
            <h1 className="font-bold tracking-tight hidden sm:block text-lg">
              {t('title')}
            </h1>
          </div>
          
          <button 
            onClick={toggleLang}
            className="flex items-center gap-2 text-sm font-medium text-text-dim hover:text-foreground transition-colors bg-surface2 px-3 py-1.5 rounded-full border border-border"
          >
            <Globe size={16} />
            {lang === 'en' ? 'العربية' : 'English'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 flex flex-col">
        
        {/* Tabs */}
        <div className="flex space-x-1 border-b border-border mb-8 overflow-x-auto no-scrollbar rtl:space-x-reverse relative">
          <TabButton 
            active={activeTab === 'keys'} 
            onClick={() => setActiveTab('keys')}
            label={t('tab_keys')}
          />
          <TabButton 
            active={activeTab === 'encrypt'} 
            onClick={() => setActiveTab('encrypt')}
            label={t('tab_encrypt')}
          />
          <TabButton 
            active={activeTab === 'decrypt'} 
            onClick={() => setActiveTab('decrypt')}
            label={t('tab_decrypt')}
          />
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 relative">
          <AnimatePresence mode="wait">
            {activeTab === 'keys' && <KeyManager key="keys" />}
            {activeTab === 'encrypt' && <EncryptHide key="encrypt" />}
            {activeTab === 'decrypt' && <ExtractDecrypt key="decrypt" />}
          </AnimatePresence>
        </div>
        
      </main>
    </div>
  );
}

function TabButton({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`px-6 py-4 text-sm font-medium transition-all relative whitespace-nowrap ${
        active ? 'text-foreground' : 'text-text-dim hover:text-foreground hover:bg-surface2/50 rounded-t-lg'
      }`}
    >
      {label}
      {active && (
        <div className="absolute bottom-0 left-0 w-full h-0.5 bg-accent-cyan shadow-[0_0_10px_rgba(57,208,216,0.8)]" />
      )}
    </button>
  );
}

function App() {
  return (
    <KeyProvider>
      <AppLayout />
      <Toaster />
    </KeyProvider>
  );
}

export default App;
