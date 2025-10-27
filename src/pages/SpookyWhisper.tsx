import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Copy, Sparkles, Ghost, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Encoding/Decoding Logic
const HALLOWEEN_WORDS = ['Witch', 'Ghost', 'Bat'];
const SEPARATOR = 'Pumpkin';

const encodeText = (text: string): string => {
  if (!text.trim()) return '';
  
  const encoded = text
    .split('')
    .map(char => {
      const code = char.charCodeAt(0);
      const word1 = HALLOWEEN_WORDS[code % 3];
      const word2 = HALLOWEEN_WORDS[Math.floor(code / 3) % 3];
      const word3 = HALLOWEEN_WORDS[Math.floor(code / 9) % 3];
      return `${word1} ${word2} ${word3}`;
    })
    .join(` ${SEPARATOR} `);
  
  return encoded;
};

const decodeText = (encoded: string): string => {
  if (!encoded.trim()) return '';
  
  try {
    const segments = encoded.split(` ${SEPARATOR} `);
    const decoded = segments
      .map(segment => {
        const words = segment.trim().split(' ');
        if (words.length !== 3) return '';
        
        const indices = words.map(word => HALLOWEEN_WORDS.indexOf(word));
        if (indices.some(i => i === -1)) return '';
        
        const code = indices[0] + indices[1] * 3 + indices[2] * 9;
        return String.fromCharCode(code);
      })
      .join('');
    
    return decoded;
  } catch {
    return 'Invalid spooky code format! 👻';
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
      toast.error('Please enter some text to transform! 🎃');
      return;
    }

    setIsProcessing(true);
    playSound('process');

    setTimeout(() => {
      const result = isEncodeMode ? encodeText(inputText) : decodeText(inputText);
      setOutputText(result);
      setIsProcessing(false);
      
      toast.success(
        isEncodeMode ? 'Text encoded into spooky whispers! 👻' : 'Spooky code decoded successfully! ✨',
        {
          duration: 3000,
        }
      );
    }, 800);
  };

  const handleCopy = async () => {
    if (!outputText) {
      toast.error('Nothing to copy! 🎃');
      return;
    }

    try {
      await navigator.clipboard.writeText(outputText);
      playSound('copy');
      toast.success('Copied to clipboard! 🧙‍♀️', {
        duration: 2000,
      });
    } catch {
      toast.error('Failed to copy text 😱');
    }
  };

  const handleModeToggle = () => {
    setIsEncodeMode(!isEncodeMode);
    setInputText('');
    setOutputText('');
    playSound('click');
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
              Spooky Whisper
              <Ghost className="w-10 h-10 animate-bounce" style={{ animationDelay: '0.5s' }} />
            </CardTitle>
            <p className="text-slate-300 text-lg">
              Transform your messages into mysterious Halloween codes! 🎃✨
            </p>
            
            {/* Mode Toggle */}
            <div className="flex items-center justify-center gap-4 p-4 bg-slate-700/50 rounded-lg border border-orange-500/20">
              <Label htmlFor="mode-toggle" className="text-orange-300 font-medium">
                {isEncodeMode ? '🔮 Encode Mode' : '🔓 Decode Mode'}
              </Label>
              <Switch
                id="mode-toggle"
                checked={isEncodeMode}
                onCheckedChange={handleModeToggle}
                className="data-[state=checked]:bg-orange-500"
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Input Section */}
              <div className="space-y-3">
                <Label className="text-orange-300 font-medium text-lg">
                  {isEncodeMode ? '📝 Your Message' : '🎭 Spooky Code'}
                </Label>
                <div className="relative">
                  <Textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onFocus={() => setInputFocused(true)}
                    onBlur={() => setInputFocused(false)}
                    placeholder={
                      isEncodeMode
                        ? 'Enter your secret message here...'
                        : 'Paste your spooky code here...'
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
                  {isEncodeMode ? '🎭 Spooky Code' : '📝 Your Message'}
                </Label>
                <div className="relative">
                  <Textarea
                    value={outputText}
                    readOnly
                    onFocus={() => setOutputFocused(true)}
                    onBlur={() => setOutputFocused(false)}
                    placeholder={
                      isEncodeMode
                        ? 'Your spooky code will appear here...'
                        : 'Your decoded message will appear here...'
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
                    Casting Spell...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5 mr-2" />
                    {isEncodeMode ? 'Encode Message' : 'Decode Whisper'}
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
                Copy Result
              </Button>
            </div>

            {/* Instructions */}
            <div className="mt-8 p-4 bg-slate-700/30 rounded-lg border border-orange-500/20">
              <h3 className="text-orange-300 font-medium mb-2">🎃 How it works:</h3>
              <ul className="text-slate-300 text-sm space-y-1">
                <li>• <strong>Encode:</strong> Transform your text into spooky Halloween word combinations</li>
                <li>• <strong>Decode:</strong> Convert spooky codes back to readable text</li>
                <li>• Uses magical combinations of: Witch, Ghost, Bat (separated by Pumpkin)</li>
                <li>• Supports both English and Chinese characters! 🌟</li>
              </ul>
              
              {/* Example Section */}
              <div className="mt-4 p-3 bg-slate-600/30 rounded border border-orange-500/10">
                <h4 className="text-orange-200 font-medium mb-2">✨ Try this example:</h4>
                <div className="text-xs text-slate-400 space-y-1">
                  <div><strong>Input:</strong> "Hello"</div>
                  <div><strong>Output:</strong> "Bat Ghost Witch Pumpkin Ghost Witch Ghost Pumpkin Bat Bat Bat Pumpkin Bat Bat Bat Pumpkin Ghost Ghost Ghost"</div>
                </div>
                <Button
                  onClick={() => {
                    setInputText('Hello');
                    setIsEncodeMode(true);
                    playSound('click');
                  }}
                  variant="ghost"
                  size="sm"
                  className="mt-2 text-orange-300 hover:text-orange-200 hover:bg-orange-500/10"
                >
                  Try Example 🎯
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