import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Copy, Sparkles, Ghost, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageToggle from '@/components/LanguageToggle';
import FloatingEmoji from '@/components/FloatingEmoji';

// Encoding/Decoding Logic - Perfect bidirectional translation with emoji encoding
const HALLOWEEN_EMOJIS = ['😈', '👻', '🎃', '🦇', '☠️', '🧙‍♀️', '🔮', '🩸', '🦴', '🕸️', '🪦', '🪄'];
const EMOJI_TO_INDEX: { [key: string]: number } = {
  '😈': 0, '👻': 1, '🎃': 2, '🦇': 3, '☠️': 4, '🧙‍♀️': 5, 
  '🔮': 6, '🩸': 7, '🦴': 8, '🕸️': 9, '🪦': 10, '🪄': 11
};

const encodeText = (text: string): string => {
  if (!text.trim()) return '';
  
  // 移除人工限制，允许编码任意长度的文本以确保完整性
  // 使用base-12系统，12个表情符号，比base-6更高效
  
  // 将文本转换为UTF-8字节
  const textBytes = new TextEncoder().encode(text);
  
  // 将字节转换为大数
  let bigNumber = 0n;
  for (let i = 0; i < textBytes.length; i++) {
    bigNumber = bigNumber * 256n + BigInt(textBytes[i]);
  }
  
  // 将大数转换为base-12表情符号
  const dataEmojis: string[] = [];
  if (bigNumber === 0n) {
    dataEmojis.push(HALLOWEEN_EMOJIS[0]);
  } else {
    let temp = bigNumber;
    while (temp > 0n) {
      const remainder = Number(temp % 12n);
      dataEmojis.unshift(HALLOWEEN_EMOJIS[remainder]);
      temp = temp / 12n;
    }
  }
  
  // 用base-12编码原始字节长度
  const lengthEmojis: string[] = [];
  let lengthNum = BigInt(textBytes.length);
  if (lengthNum === 0n) {
    lengthEmojis.push(HALLOWEEN_EMOJIS[0]);
  } else {
    while (lengthNum > 0n) {
      const remainder = Number(lengthNum % 12n);
      lengthEmojis.unshift(HALLOWEEN_EMOJIS[remainder]);
      lengthNum = lengthNum / 12n;
    }
  }
  
  // 构建结果：[长度表情符号] + 分隔符 + [数据表情符号]
  let result = [...lengthEmojis, '🔥', ...dataEmojis]; // 🔥作为分隔符
  
  return result.join('');
};

// Helper function to split string into individual emojis/characters properly
const splitEmojis = (str: string): string[] => {
  const result: string[] = [];
  let i = 0;
  
  while (i < str.length) {
    // Check for known Halloween emojis first
    let found = false;
    for (const emoji of HALLOWEEN_EMOJIS) {
      if (str.substring(i, i + emoji.length) === emoji) {
        result.push(emoji);
        i += emoji.length;
        found = true;
        break;
      }
    }
    
    // Check for separator and truncation emojis
    if (!found) {
      if (str.substring(i, i + 2) === '🔥') {
        result.push('🔥');
        i += 2;
      } else if (str.substring(i, i + 2) === '💀') {
        result.push('💀');
        i += 2;
      } else {
        // Skip unknown character
        i++;
      }
    }
  }
  
  return result;
};

const decodeText = (encoded: string): string => {
  if (!encoded.trim()) return '';
  
  try {
    // 正确分割表情符号
    const emojis = splitEmojis(encoded.trim());
    const separatorIndex = emojis.indexOf('🔥');
    
    if (separatorIndex === -1) return '无效的恐怖密码格式！👻';
    
    const lengthEmojis = emojis.slice(0, separatorIndex);
    const dataEmojis = emojis.slice(separatorIndex + 1);
    
    // 从base-12解码原始字节长度
    let originalLength = 0n;
    for (const emoji of lengthEmojis) {
      const index = EMOJI_TO_INDEX[emoji];
      if (index === undefined) return '无效的恐怖密码格式！👻';
      originalLength = originalLength * 12n + BigInt(index);
    }
    
    // 从base-12将数据解码回大数
    let bigNumber = 0n;
    for (const emoji of dataEmojis) {
      const index = EMOJI_TO_INDEX[emoji];
      if (index === undefined) return '无效的恐怖密码格式！👻';
      bigNumber = bigNumber * 12n + BigInt(index);
    }
    
    // 将大数转换回字节
    const bytes: number[] = [];
    const targetLength = Number(originalLength);
    let tempBigNumber = bigNumber;
    
    // 从大数提取字节 - 正确处理前导零
    for (let i = 0; i < targetLength; i++) {
      if (tempBigNumber === 0n) {
        // 如果大数已耗尽，用前导零填充
        bytes.unshift(0);
      } else {
        bytes.unshift(Number(tempBigNumber % 256n));
        tempBigNumber = tempBigNumber / 256n;
      }
    }
    
    // 将字节转换回文本
    try {
      const uint8Array = new Uint8Array(bytes);
      const result = new TextDecoder('utf-8', { fatal: false }).decode(uint8Array);
      return result;
    } catch (error) {
      return '无效的恐怖密码格式！👻';
    }
  } catch (error) {
    return '无效的恐怖密码格式！👻';
  }
};

// Halloween emojis for floating animation (using the same emojis as encoding)
const FLOATING_EMOJIS = ['😈', '👻', '🎃', '🦇', '☠️', '🧙‍♀️', '🔮', '🩸', '🦴', '🕸️', '🪦', '🪄'];

const SpookyWhisper: React.FC = () => {
  const { t } = useLanguage();
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [isEncodeMode, setIsEncodeMode] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [outputFocused, setOutputFocused] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Sound effects
  const playSound = (type: 'click' | 'success' | 'error') => {
    // Create audio context for sound effects
    if (typeof window !== 'undefined' && window.AudioContext) {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'click':
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          break;
        case 'success':
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
          break;
        case 'error':
          oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
          break;
      }
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    }
  };

  const handleProcess = async () => {
    if (!inputText.trim()) return;
    
    setIsProcessing(true);
    playSound('click');
    
    // Simulate processing delay for dramatic effect
    await new Promise(resolve => setTimeout(resolve, 800));
    
    try {
      let result: string;
      if (isEncodeMode) {
        result = encodeText(inputText);
      } else {
        result = decodeText(inputText);
        if (result.includes('无效的恐怖密码格式！👻')) {
          toast.error(t('invalidCode'));
          playSound('error');
          setIsProcessing(false);
          return;
        }
      }
      
      setOutputText(result);
      playSound('success');
    } catch (error) {
      toast.error(t('invalidCode'));
      playSound('error');
    }
    
    setIsProcessing(false);
  };

  const handleCopy = async () => {
    if (!outputText) return;
    
    try {
      await navigator.clipboard.writeText(outputText);
      toast.success(t('copySuccess'));
      playSound('success');
    } catch (error) {
      // Fallback for older browsers
      try {
        const textArea = document.createElement('textarea');
        textArea.value = outputText;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
        toast.success(t('copySuccess'));
        playSound('success');
      } catch (fallbackError) {
        toast.error(t('copyError'));
      }
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Language Toggle */}
      <LanguageToggle />
      
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1509557965043-6b9f3d2202c5?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')`,
        }}
      />
      
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/80 via-slate-900/90 to-orange-900/80" />
      
      {/* Floating Halloween Emojis */}
      {FLOATING_EMOJIS.map((emoji, index) => (
        <FloatingEmoji
          key={index}
          emoji={emoji}
          delay={index * 0.5}
          size={index % 3 === 0 ? 'lg' : index % 2 === 0 ? 'md' : 'sm'}
        />
      ))}
      
      {/* Main Content */}
      <div className="relative z-20 container mx-auto px-4 py-8 min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-4xl bg-slate-800/95 backdrop-blur-sm border-orange-500/30 shadow-2xl animate-glow">
          <CardHeader className="text-center space-y-4">
            <CardTitle className="text-4xl font-bold text-orange-400 flex items-center justify-center gap-3">
              <Ghost className="w-10 h-10 animate-bounce" />
              {t('title')}
              <Ghost className="w-10 h-10 animate-bounce" style={{ animationDelay: '0.5s' }} />
            </CardTitle>
            
            <p className="text-slate-300 text-lg">
              {t('subtitle')}
            </p>

            {/* Mode Selection Buttons */}
            <div className="flex items-center justify-center gap-4 p-4 bg-slate-700/50 rounded-lg border border-orange-500/20">
              <Button
                onClick={() => {
                  setIsEncodeMode(true);
                  setInputText('');
                  setOutputText('');
                  playSound('click');
                }}
                variant={isEncodeMode ? "default" : "outline"}
                className={cn(
                  "transition-all duration-300",
                  isEncodeMode
                    ? "bg-orange-500 hover:bg-orange-600 text-white"
                    : "border-orange-500 text-orange-400 hover:bg-orange-500 hover:text-white"
                )}
              >
                {t('encodeMode')}
              </Button>
              
              <Button
                onClick={() => {
                  setIsEncodeMode(false);
                  setInputText('');
                  setOutputText('');
                  playSound('click');
                }}
                variant={!isEncodeMode ? "default" : "outline"}
                className={cn(
                  "transition-all duration-300",
                  !isEncodeMode
                    ? "bg-orange-500 hover:bg-orange-600 text-white"
                    : "border-orange-500 text-orange-400 hover:bg-orange-500 hover:text-white"
                )}
              >
                {t('decodeMode')}
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Input Section */}
              <div className="space-y-3">
                <Label className="text-orange-300 font-medium text-lg">
                  {isEncodeMode ? t('yourMessage') : t('spookyCode')}
                </Label>
                <div className="relative">
                  <Textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onFocus={() => setInputFocused(true)}
                    onBlur={() => setInputFocused(false)}
                    placeholder={
                      isEncodeMode
                        ? t('enterMessage')
                        : t('pasteCode')
                    }
                    className={cn(
                      "min-h-[200px] bg-slate-700/70 border-2 text-slate-100 placeholder:text-slate-400 resize-none transition-all duration-300",
                      inputFocused
                        ? "border-orange-400 shadow-lg shadow-orange-400/20 scale-[1.02]"
                        : "border-slate-600 hover:border-orange-500/50"
                    )}
                  />
                  {inputFocused && (
                    <div className="absolute -top-2 -right-2 text-2xl animate-bounce">
                      👻
                    </div>
                  )}
                </div>
              </div>

              {/* Output Section */}
              <div className="space-y-3">
                <Label className="text-orange-300 font-medium text-lg">
                  {isEncodeMode ? t('spookyCode') : t('yourMessage')}
                </Label>
                <div className="relative">
                  <Textarea
                    value={outputText}
                    readOnly
                    onFocus={() => setOutputFocused(true)}
                    onBlur={() => setOutputFocused(false)}
                    placeholder={
                      isEncodeMode
                        ? t('codeWillAppear')
                        : t('messageWillAppear')
                    }
                    className={cn(
                      "min-h-[200px] bg-slate-700/70 border-2 text-slate-100 placeholder:text-slate-400 resize-none transition-all duration-300",
                      outputFocused
                        ? "border-orange-400 shadow-lg shadow-orange-400/20"
                        : "border-slate-600"
                    )}
                  />
                  {outputFocused && outputText && (
                    <div className="absolute -top-2 -right-2 text-2xl animate-bounce">
                      ✨
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                onClick={handleProcess}
                disabled={isProcessing || !inputText.trim()}
                className={cn(
                  "px-8 py-3 text-lg font-medium transition-all duration-300 transform hover:scale-105",
                  isProcessing
                    ? "bg-orange-600 animate-pulse"
                    : "bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 shadow-lg hover:shadow-orange-500/25"
                )}
              >
                {isProcessing ? (
                  <>
                    <Zap className="w-5 h-5 mr-2 animate-spin" />
                    {t('castingSpell')}
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5 mr-2" />
                    {isEncodeMode ? t('encodeMessage') : t('decodeWhisper')}
                  </>
                )}
              </Button>

              <Button
                onClick={handleCopy}
                disabled={!outputText}
                variant="outline"
                className="px-6 py-3 border-orange-500 text-orange-400 hover:bg-orange-500 hover:text-white transition-all duration-300 transform hover:scale-105"
              >
                <Copy className="w-4 h-4 mr-2" />
                {t('copyResult')}
              </Button>
            </div>

            {/* Instructions */}
            <div className="mt-8 p-4 bg-slate-700/30 rounded-lg border border-orange-500/20">
              <h3 className="text-orange-300 font-medium mb-2">{t('howItWorks')}</h3>
              <ul className="text-slate-300 text-sm space-y-1">
                <li>• <strong>Encode:</strong> {t('encodeDesc')}</li>
                <li>• <strong>Decode:</strong> {t('decodeDesc')}</li>
                <li>• {t('magicCombination')}</li>
                <li>• {t('fullSupport')}</li>
              </ul>
              
              {/* Example Section */}
              <div className="mt-4 p-3 bg-slate-600/30 rounded border border-orange-500/10">
                <h4 className="text-orange-200 font-medium mb-2">{t('tryExample')}</h4>
                <div className="text-xs text-slate-400 space-y-1">
                  <div><strong>{t('exampleInput')}</strong> {t('exampleText')}</div>
                  <div><strong>{t('exampleOutput')}</strong> {t('exampleResult')}</div>
                </div>
                <Button
                  onClick={() => {
                    setInputText(t('exampleText').replace(/"/g, ''));
                    setIsEncodeMode(true);
                    playSound('click');
                  }}
                  variant="ghost"
                  size="sm"
                  className="mt-2 text-orange-300 hover:text-orange-200 hover:bg-orange-500/10"
                >
                  {t('tryExampleBtn')}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SpookyWhisper;