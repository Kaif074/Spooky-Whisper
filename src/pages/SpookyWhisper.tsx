import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Copy, Sparkles, Ghost, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// 编码/解码逻辑 - 完全可逆的算法，支持所有Unicode字符
const HALLOWEEN_WORDS = ['Witch', 'Ghost', 'Bat'];
const SEPARATOR = 'Pumpkin';
const CHAR_SEPARATOR = 'Cauldron'; // 字符分隔符

const encodeText = (text: string): string => {
  if (!text.trim()) return '';
  
  const encoded = text
    .split('')
    .map(char => {
      const code = char.charCodeAt(0);
      // 使用三进制表示
      const base3 = code.toString(3);
      
      return base3
        .split('')
        .map(digit => HALLOWEEN_WORDS[parseInt(digit)])
        .join(' ');
    })
    .join(` ${CHAR_SEPARATOR} `);
  
  return encoded;
};

const decodeText = (encoded: string): string => {
  if (!encoded.trim()) return '';
  
  try {
    const charSegments = encoded.split(` ${CHAR_SEPARATOR} `);
    const decoded = charSegments
      .map(segment => {
        const words = segment.trim().split(' ');
        if (words.length === 0) return '';
        
        const indices = words.map(word => HALLOWEEN_WORDS.indexOf(word));
        if (indices.some(i => i === -1)) return '';
        
        // 将三进制数字转换回字符码
        const base3String = indices.join('');
        const code = parseInt(base3String, 3);
        return String.fromCharCode(code);
      })
      .join('');
    
    return decoded;
  } catch (error) {
    return '无效的神秘代码格式！👻';
  }
};

// Floating Bat Component
const FloatingBat: React.FC<{ delay: number }> = ({ delay }) => {
  const [position, setPosition] = useState({ x: Math.random() * 100, y: Math.random() * 100 });
  const [isFlying, setIsFlying] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setPosition({
        x: Math.random() * 100,
        y: Math.random() * 100
      });
    }, 3000 + delay * 1000);

    return () => clearInterval(interval);
  }, [delay]);

  const handleMouseEnter = () => {
    setIsFlying(true);
    setPosition({
      x: Math.random() * 100,
      y: Math.random() * 100
    });
    setTimeout(() => setIsFlying(false), 1000);
  };

  return (
    <div
      className={cn(
        "absolute text-2xl transition-all duration-1000 pointer-events-auto cursor-pointer z-10",
        isFlying && "scale-150 rotate-12"
      )}
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        animationDelay: `${delay}s`
      }}
      onMouseEnter={handleMouseEnter}
    >
      🦇
    </div>
  );
};

// Sparkle Trail Component
const SparkleTrail: React.FC<{ x: number; y: number; show: boolean }> = ({ x, y, show }) => {
  if (!show) return null;

  return (
    <div
      className="fixed pointer-events-none z-50"
      style={{ left: x - 10, top: y - 10 }}
    >
      <Sparkles className="w-5 h-5 text-orange-400 animate-pulse" />
    </div>
  );
};

const SpookyWhisper: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [isEncodeMode, setIsEncodeMode] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [showSparkle, setShowSparkle] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [outputFocused, setOutputFocused] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Mouse tracking for sparkle trail
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
      setShowSparkle(true);
      setTimeout(() => setShowSparkle(false), 200);
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Play sound effect
  const playSound = (type: 'process' | 'copy' | 'click') => {
    // Create audio context for sound effects (simplified for demo)
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      switch (type) {
        case 'process':
          oscillator.frequency.setValueAtTime(440, audioContext.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(880, audioContext.currentTime + 0.3);
          break;
        case 'copy':
          oscillator.frequency.setValueAtTime(660, audioContext.currentTime);
          break;
        case 'click':
          oscillator.frequency.setValueAtTime(220, audioContext.currentTime);
          break;
      }
      
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      // Silently fail if audio context is not available
      console.log('Audio not available');
    }
  };

  const handleProcess = () => {
    if (!inputText.trim()) {
      toast.error('请输入一些文本进行转换！🎃');
      return;
    }

    setIsProcessing(true);
    playSound('process');

    setTimeout(() => {
      const result = isEncodeMode ? encodeText(inputText) : decodeText(inputText);
      setOutputText(result);
      setIsProcessing(false);
      
      toast.success(
        isEncodeMode ? '文本已编码为神秘代码！👻' : '神秘代码解码成功！✨',
        {
          duration: 3000,
        }
      );
    }, 800);
  };

  const handleCopy = async () => {
    if (!outputText) {
      toast.error('没有内容可复制！🎃');
      return;
    }

    try {
      await navigator.clipboard.writeText(outputText);
      playSound('copy');
      toast.success('已复制到剪贴板！🧙‍♀️', {
        duration: 2000,
      });
    } catch (error) {
      // 如果剪贴板API失败，尝试使用传统方法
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
        document.body.removeChild(textArea);
        playSound('copy');
        toast.success('已复制到剪贴板！🧙‍♀️', {
          duration: 2000,
        });
      } catch (fallbackError) {
        toast.error('复制失败，请手动选择文本复制 😱');
      }
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('https://miaoda-site-img.s3cdn.medo.dev/images/069df70f-337c-41cf-be9f-40642ab92f6f.jpg')`
        }}
      />
      
      {/* Overlay for better readability */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/80 via-purple-800/70 to-slate-900/80" />

      {/* Custom Cursor */}
      <div
        className="fixed pointer-events-none z-50 transition-transform duration-100"
        style={{
          left: mousePos.x - 12,
          top: mousePos.y - 12,
          transform: 'translate(-50%, -50%)'
        }}
      >
        <div className="text-2xl animate-pulse">🎃</div>
      </div>

      {/* Sparkle Trail */}
      <SparkleTrail x={mousePos.x} y={mousePos.y} show={showSparkle} />

      {/* Floating Bats */}
      {[...Array(5)].map((_, i) => (
        <FloatingBat key={i} delay={i * 2} />
      ))}

      {/* Floating Halloween Elements */}
      <div className="absolute top-10 left-10 animate-float">
        <img 
          src="https://miaoda-site-img.s3cdn.medo.dev/images/34dc049d-2382-4895-b1ad-4f927862ef1b.jpg" 
          alt="Witch Hat" 
          className="w-16 h-16 opacity-60"
        />
      </div>
      <div className="absolute top-20 right-20 animate-float" style={{ animationDelay: '1s' }}>
        <img 
          src="https://miaoda-site-img.s3cdn.medo.dev/images/e9d4af90-2024-4e72-b059-0906b2c2cd2f.jpg" 
          alt="Friendly Ghost" 
          className="w-20 h-20 opacity-70"
        />
      </div>
      <div className="absolute bottom-20 left-20 animate-float" style={{ animationDelay: '2s' }}>
        <img 
          src="https://miaoda-site-img.s3cdn.medo.dev/images/a8f7a98c-e873-4250-aca6-7677e4cbd6cd.jpg" 
          alt="Glowing Pumpkin" 
          className="w-18 h-18 opacity-80"
        />
      </div>

      {/* Fog Animation */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-gradient-to-t from-gray-600/20 to-transparent animate-pulse" />
      </div>

      {/* Main Content */}
      <div className="relative z-20 container mx-auto px-4 py-8 min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-4xl bg-slate-800/95 backdrop-blur-sm border-orange-500/30 shadow-2xl animate-glow">
          <CardHeader className="text-center space-y-4">
            <CardTitle className="text-4xl font-bold text-orange-400 flex items-center justify-center gap-3">
              <Ghost className="w-10 h-10 animate-bounce" />
              神秘密语
              <Ghost className="w-10 h-10 animate-bounce" style={{ animationDelay: '0.5s' }} />
            </CardTitle>
            <p className="text-slate-300 text-lg">
              将您的消息转换为神秘的万圣节代码！🎃✨
            </p>
            
            {/* 模式选择按钮 */}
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
                  "px-6 py-2 transition-all duration-300",
                  isEncodeMode 
                    ? "bg-orange-500 hover:bg-orange-600 text-white" 
                    : "border-orange-500 text-orange-400 hover:bg-orange-500 hover:text-white"
                )}
              >
                🔮 编码模式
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
                  "px-6 py-2 transition-all duration-300",
                  !isEncodeMode 
                    ? "bg-orange-500 hover:bg-orange-600 text-white" 
                    : "border-orange-500 text-orange-400 hover:bg-orange-500 hover:text-white"
                )}
              >
                🔓 解码模式
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Input Section */}
              <div className="space-y-3">
                <Label className="text-orange-300 font-medium text-lg">
                  {isEncodeMode ? '📝 您的消息' : '🎭 神秘代码'}
                </Label>
                <div className="relative">
                  <Textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onFocus={() => setInputFocused(true)}
                    onBlur={() => setInputFocused(false)}
                    placeholder={
                      isEncodeMode
                        ? '在此输入您的秘密消息...'
                        : '在此粘贴您的神秘代码...'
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
                  {isEncodeMode ? '🎭 神秘代码' : '📝 您的消息'}
                </Label>
                <div className="relative">
                  <Textarea
                    value={outputText}
                    readOnly
                    onFocus={() => setOutputFocused(true)}
                    onBlur={() => setOutputFocused(false)}
                    placeholder={
                      isEncodeMode
                        ? '您的神秘代码将在此显示...'
                        : '您的解码消息将在此显示...'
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
                    施展魔法中...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5 mr-2" />
                    {isEncodeMode ? '编码消息' : '解码密语'}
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
                复制结果
              </Button>
            </div>

            {/* Instructions */}
            <div className="mt-8 p-4 bg-slate-700/30 rounded-lg border border-orange-500/20">
              <h3 className="text-orange-300 font-medium mb-2">🎃 工作原理：</h3>
              <ul className="text-slate-300 text-sm space-y-1">
                <li>• <strong>编码：</strong> 将您的文本转换为神秘的万圣节单词组合</li>
                <li>• <strong>解码：</strong> 将神秘代码转换回可读文本</li>
                <li>• 使用魔法组合：Witch（女巫）、Ghost（幽灵）、Bat（蝙蝠），用 Cauldron（大锅）分隔字符</li>
                <li>• 完全可逆算法，支持中英文及所有Unicode字符！🌟</li>
              </ul>
              
              {/* Example Section */}
              <div className="mt-4 p-3 bg-slate-600/30 rounded border border-orange-500/10">
                <h4 className="text-orange-200 font-medium mb-2">✨ 试试这个例子：</h4>
                <div className="text-xs text-slate-400 space-y-1">
                  <div><strong>输入：</strong> "你好"</div>
                  <div><strong>输出：</strong> 神秘的万圣节代码</div>
                </div>
                <Button
                  onClick={() => {
                    setInputText('你好');
                    setIsEncodeMode(true);
                    playSound('click');
                  }}
                  variant="ghost"
                  size="sm"
                  className="mt-2 text-orange-300 hover:text-orange-200 hover:bg-orange-500/10"
                >
                  试试例子 🎯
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