import React from 'react';
import { cn } from '@/lib/utils';

interface PlayerAnimatorProps {
  avatarUrl: string;
  action: 'idle' | 'lift' | 'run' | 'pushup';
  className?: string;
}

export function PlayerAnimator({ avatarUrl, action, className }: PlayerAnimatorProps) {
  // Configurações de posição da cabeça para cada ação (ajuste fino)
  const headPositions = {
    idle: { top: '-15%', left: '50%', transform: 'translateX(-50%)' },
    lift: { top: '35%', left: '50%', transform: 'translateX(-50%)' }, // Cabeça mais baixa pois os braços estão levantados
    run: { top: '-10%', left: '55%', transform: 'translateX(-50%)' },
    pushup: { top: '10%', left: '25%', transform: 'translateX(-50%) rotate(-90deg)' }, // Cabeça rotacionada para flexão
  };

  const bodyImages = {
    idle: '/images/sprites/body_idle.png',
    lift: '/images/sprites/body_lift.png',
    run: '/images/sprites/body_run.png',
    pushup: '/images/sprites/body_pushup.png',
  };

  // Animações CSS específicas para cada ação
  const animationClass = {
    idle: 'animate-bounce-slow',
    lift: 'animate-pulse-fast',
    run: 'animate-run',
    pushup: 'animate-pushup',
  };

  return (
    <div className={cn("relative w-32 h-32 flex items-center justify-center", className)}>
      {/* Corpo Animado */}
      <img 
        src={bodyImages[action]} 
        alt="Body" 
        className={cn("w-full h-full object-contain pixelated relative z-10", animationClass[action])}
      />
      
      {/* Cabeça do Jogador (Head Swap) */}
      <div 
        className={cn("absolute w-12 h-12 z-20 transition-all duration-300", animationClass[action])}
        style={headPositions[action]}
      >
        <img 
          src={avatarUrl} 
          alt="Head" 
          className="w-full h-full object-cover rounded-full border-2 border-black pixelated"
        />
      </div>
    </div>
  );
}
