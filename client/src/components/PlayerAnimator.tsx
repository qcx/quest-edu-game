import React from 'react';
import { cn } from '@/lib/utils';

interface PlayerAnimatorProps {
  avatarUrl: string;
  action: 'idle' | 'lift' | 'run' | 'pushup';
  className?: string;
  performance?: number; // 0-100
  playerName?: string;
}

export function PlayerAnimator({ avatarUrl, action, className, performance = 100, playerName }: PlayerAnimatorProps) {
  const championSprites = {
    idle: '/images/sprites/champion_lift.png',
    lift: '/images/sprites/champion_lift.png',
    run: '/images/sprites/champion_run.png',
    pushup: '/images/sprites/champion_pushup.png',
  };

  const animationClass = {
    idle: 'animate-bounce-slow',
    lift: 'animate-pulse-fast',
    run: 'animate-run',
    pushup: 'animate-pushup',
  };

  const animationDuration = action === 'idle' ? '2s' : `${1 + (100 - performance) / 50}s`;
  const shakeClass = performance < 30 && action !== 'idle' ? 'animate-shake' : '';
  
  // Visual feedback for performance
  const fatigueFilter = performance < 40 ? 'sepia(0.5) hue-rotate(-50deg) saturate(3)' : 'none';
  const sweatOpacity = performance < 50 ? (100 - performance) / 100 : 0;

  return (
    <div className={cn("relative flex flex-col items-center justify-end transition-all duration-500 group", className, shakeClass)}>
      
      {/* Sombra no Chão (Oval) */}
      <div className="absolute bottom-8 w-32 h-4 bg-black/40 rounded-[100%] blur-sm transform scale-x-150 z-0" />

      {/* Container Principal do Sprite */}
      <div className="relative w-64 h-64 flex items-end justify-center">
        
        {/* Partículas de Suor (para baixa performance) */}
        <div 
          className="absolute top-0 right-10 text-blue-300 text-2xl font-pixel animate-bounce z-20"
          style={{ opacity: sweatOpacity, animationDuration: '0.5s' }}
        >
          💦
        </div>

        {/* Sprite do Campeão */}
        <img 
          src={championSprites[action]} 
          alt="Champion Sprite" 
          className={cn("h-full object-contain pixelated relative z-10 drop-shadow-[0_0_2px_rgba(255,255,255,0.5)]", animationClass[action])}
          style={{ animationDuration, filter: fatigueFilter }}
        />

        {/* Badge com Foto do Jogador (Integrado ao lado) */}
        <div className="absolute bottom-0 -right-8 z-30 flex flex-col items-center animate-bounce-slow" style={{ animationDuration: '3s' }}>
          <div className="relative w-14 h-14 rounded-full border-2 border-white shadow-lg overflow-hidden bg-yellow-400">
            <img 
              src={avatarUrl} 
              alt={playerName} 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
      
      {/* Nome do Jogador (Estilo Pixel Limpo) */}
      {playerName && (
        <div className="mt-2 z-20">
          <span className="text-white font-pixel text-sm tracking-widest drop-shadow-[2px_2px_0_black] uppercase">
            {playerName}
          </span>
        </div>
      )}
    </div>
  );
}
