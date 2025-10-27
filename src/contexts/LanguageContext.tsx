import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'zh';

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
    encodeDesc: 'Transform your text into spooky Halloween word combinations',
    decodeDesc: 'Convert spooky codes back to readable text',
    magicCombination: 'Uses magical combinations of: Witch, Ghost, Bat, Pumpkin, Skull, Spider (separated by Cauldron)',
    fullSupport: 'Fully reversible algorithm, supports English, Chinese and all Unicode characters! 🌟',
    
    // Example
    tryExample: '✨ Try this example:',
    exampleInput: 'Input:',
    exampleOutput: 'Output:',
    exampleText: '"Hello!"',
    exampleResult: 'Ghost Witch Cauldron Skull Skull Ghost Ghost Skull Pumpkin Spider...',
    tryExampleBtn: 'Try Example 🎯',
    
    // Toast messages
    copySuccess: 'Successfully copied to clipboard! 🎉',
    copyError: 'Copy failed, please manually select and copy text 😱',
    invalidCode: 'Invalid spooky code format! 👻',
    
    // Language toggle
    language: 'Language'
  },
  zh: {
    // Header
    title: '神秘密语',
    subtitle: '将您的消息转换为神秘的万圣节代码！🎃✨',
    
    // Mode buttons
    encodeMode: '🔮 编码模式',
    decodeMode: '🔓 解码模式',
    
    // Input/Output labels
    yourMessage: '📝 您的消息',
    spookyCode: '🎭 神秘代码',
    
    // Placeholders
    enterMessage: '在此输入您的秘密消息...',
    pasteCode: '在此粘贴您的神秘代码...',
    codeWillAppear: '您的神秘代码将在此显示...',
    messageWillAppear: '您的解码消息将在此显示...',
    
    // Buttons
    encodeMessage: '编码消息',
    decodeWhisper: '解码密语',
    castingSpell: '施展魔法中...',
    copyResult: '复制结果',
    
    // Instructions
    howItWorks: '🎃 工作原理：',
    encodeDesc: '将您的文本转换为神秘的万圣节单词组合',
    decodeDesc: '将神秘代码转换回可读文本',
    magicCombination: '使用魔法组合：Witch（女巫）、Ghost（幽灵）、Bat（蝙蝠）、Pumpkin（南瓜）、Skull（骷髅）、Spider（蜘蛛），用 Cauldron（大锅）分隔',
    fullSupport: '完全可逆算法，支持中英文及所有Unicode字符！🌟',
    
    // Example
    tryExample: '✨ 试试这个例子：',
    exampleInput: '输入：',
    exampleOutput: '输出：',
    exampleText: '"Hello!"',
    exampleResult: 'Ghost Witch Cauldron Skull Skull Ghost Ghost Skull Pumpkin Spider...',
    tryExampleBtn: '试试例子 🎯',
    
    // Toast messages
    copySuccess: '成功复制到剪贴板！🎉',
    copyError: '复制失败，请手动选择文本复制 😱',
    invalidCode: '无效的神秘代码格式！👻',
    
    // Language toggle
    language: '语言'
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