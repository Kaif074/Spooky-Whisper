import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'hi';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    // Header
    title: 'Spooky Whisper',
    subtitle: 'Transform your messages into mysterious Halloween codes! 🎃✨',
    
    // Mode buttons
    encodeMode: '🔮 Encode Mode',
    decodeMode: '🔓 Decode Mode',
    
    // Input/Output labels
    yourMessage: '📝 Your Message',
    spookyCode: '🎭 Spooky Code',
    
    // Placeholders
    enterMessage: 'Enter your secret message here...',
    pasteCode: 'Paste your spooky code here...',
    codeWillAppear: 'Your spooky code will appear here...',
    messageWillAppear: 'Your decoded message will appear here...',
    
    // Buttons
    encodeMessage: 'Encode Message',
    decodeWhisper: 'Decode Whisper',
    castingSpell: 'Casting Spell...',
    copyResult: 'Copy Result',
    
    // Instructions
    howItWorks: '🎃 How it works:',
    encodeDesc: 'Transform your text into spooky Halloween emoji combinations',
    decodeDesc: 'Convert spooky emoji codes back to readable text',
    magicCombination: 'Uses magical combinations of: 😈👻🎃🦇☠️🧙‍♀️🔮🩸🦴🕸️🪦🪄 (separated by 🔥)',
    fullSupport: 'Fully reversible algorithm, supports English, Hindi and all Unicode characters! 🌟',
    
    // Example
    tryExample: '✨ Try this example:',
    exampleInput: 'Input:',
    exampleOutput: 'Output:',
    exampleText: '"Hello!"',
    exampleResult: '🔮🔥🦴🪄👻🩸👻🎃☠️🪄🔮😈🕸️👻🧙‍♀️',
    tryExampleBtn: 'Try Example 🎯',
    
    // Toast messages
    copySuccess: 'Successfully copied to clipboard! 🎉',
    copyError: 'Copy failed, please manually select and copy text 😱',
    invalidCode: 'Invalid spooky code format! 👻',
    
    // Language toggle
    language: 'Language'
  },
  hi: {
    // Header
    title: 'रहस्यमय फुसफुसाहट',
    subtitle: 'अपने संदेशों को रहस्यमय हैलोवीन कोड में बदलें! 🎃✨',
    
    // Mode buttons
    encodeMode: '🔮 एनकोड मोड',
    decodeMode: '🔓 डिकोड मोड',
    
    // Input/Output labels
    yourMessage: '📝 आपका संदेश',
    spookyCode: '🎭 रहस्यमय कोड',
    
    // Placeholders
    enterMessage: 'यहाँ अपना गुप्त संदेश दर्ज करें...',
    pasteCode: 'यहाँ अपना रहस्यमय कोड पेस्ट करें...',
    codeWillAppear: 'आपका रहस्यमय कोड यहाँ दिखाई देगा...',
    messageWillAppear: 'आपका डिकोड किया गया संदेश यहाँ दिखाई देगा...',
    
    // Buttons
    encodeMessage: 'संदेश एनकोड करें',
    decodeWhisper: 'फुसफुसाहट डिकोड करें',
    castingSpell: 'जादू चल रहा है...',
    copyResult: 'परिणाम कॉपी करें',
    
    // Instructions
    howItWorks: '🎃 यह कैसे काम करता है:',
    encodeDesc: 'अपने टेक्स्ट को रहस्यमय हैलोवीन इमोजी संयोजनों में बदलें',
    decodeDesc: 'रहस्यमय इमोजी कोड को पठनीय टेक्स्ट में वापस बदलें',
    magicCombination: 'जादुई संयोजनों का उपयोग करता है: 😈👻🎃🦇☠️🧙‍♀️🔮🩸🦴🕸️🪦🪄 (🔥 द्वारा अलग किया गया)',
    fullSupport: 'पूरी तरह से प्रतिवर्ती एल्गोरिदम, अंग्रेजी, हिंदी और सभी यूनिकोड वर्णों का समर्थन करता है! 🌟',
    
    // Example
    tryExample: '✨ इस उदाहरण को आज़माएं:',
    exampleInput: 'इनपुट:',
    exampleOutput: 'आउटपुट:',
    exampleText: '"Hello!"',
    exampleResult: '🔮🔥🦴🪄👻🩸👻🎃☠️🪄🔮😈🕸️👻🧙‍♀️',
    tryExampleBtn: 'उदाहरण आज़माएं 🎯',
    
    // Toast messages
    copySuccess: 'क्लिपबोर्ड पर सफलतापूर्वक कॉपी किया गया! 🎉',
    copyError: 'कॉपी विफल रहा, कृपया मैन्युअल रूप से टेक्स्ट का चयन करें और कॉपी करें 😱',
    invalidCode: 'अमान्य रहस्यमय कोड प्रारूप! 👻',
    
    // Language toggle
    language: 'भाषा'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations['en']] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};