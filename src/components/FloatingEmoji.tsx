import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface FloatingEmojiProps {
  emoji: string;
  delay: number;
  size?: 'sm' | 'md' | 'lg';
}

const FloatingEmoji: React.FC<FloatingEmojiProps> = ({ emoji, delay, size = 'md' }) => {
  const [position, setPosition] = useState({ 
    x: Math.random() * 100, 
    y: Math.random() * 100 
  });

  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl'
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setPosition({
        x: Math.random() * 95,
        y: Math.random() * 95
      });
    }, 8000 + Math.random() * 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className={cn(
        "absolute pointer-events-none select-none transition-all duration-[8000ms] ease-in-out",
        "animate-float opacity-70 hover:opacity-90",
        sizeClasses[size]
      )}
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        animationDelay: `${delay}s`,
        filter: 'drop-shadow(0 0 8px rgba(255, 140, 66, 0.3))',
        transform: `rotate(${Math.random() * 20 - 10}deg)`
      }}
    >
      <span className="inline-block animate-sparkle">
        {emoji}
      </span>
    </div>
  );
};

export default FloatingEmoji;