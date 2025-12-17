import React from 'react';
import { cn } from '@/lib/utils';

interface PlayerAnimatorProps {
  avatarUrl: string;
  action: 'idle' | 'lift' | 'run' | 'pushup';
  className?: string;
  performance?: number; // 0-100
}

export function PlayerAnimator({ avatarUrl, action, className, performance = 100 }: PlayerAnimatorProps) {
  // Configurações de posição da cabeça para cada ação (ajuste fino)
  const headPositions = {
    idle: { top: '0%', left: '50%', transform: 'translateX(-50%) translateY(-50%)' },
    lift: { top: '45%', left: '50%', transform: 'translateX(-50%) translateY(-50%)' },
    run: { top: '5%', left: '55%', transform: 'translateX(-50%) translateY(-50%)' },
    pushup: { top: '20%', left: '25%', transform: 'translateX(-50%) translateY(-50%) rotate(-90deg)' },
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

  // Ajusta a duração da animação baseada na performance (quanto menor, mais lento/cansado)
  // Performance 100 = 1s (normal), Performance 0 = 3s (muito lento)
  const animationDuration = action === 'idle' ? '2s' : `${1 + (100 - performance) / 50}s`;
  
  // Efeito de tremedeira para performance baixa (< 30)
  const shakeClass = performance < 30 && action !== 'idle' ? 'animate-shake' : '';
  
  // Filtro de cor para indicar cansaço (vermelho)
  const fatigueFilter = performance < 40 ? 'sepia(0.5) hue-rotate(-50deg) saturate(3)' : 'none';

  return (
    <div className={cn("relative w-32 h-32 flex items-center justify-center transition-all duration-500", className, shakeClass)}>
      {/* Barra de Stamina (opcional, para debug visual ou feedback extra) */}
      {action !== 'idle' && (
        <div className="absolute -top-8 w-full h-2 bg-black/50 rounded-full overflow-hidden border border-white/50">
          <div 
            className={cn("h-full transition-all duration-300", 
              performance > 60 ? "bg-green-500" : performance > 30 ? "bg-yellow-500" : "bg-red-500"
            )}
            style={{ width: `${performance}%` }}
          />
        </div>
      )}

      {/* Corpo Animado */}
      <img 
        src={bodyImages[action]} 
        alt="Body" 
        className={cn("w-full h-full object-contain pixelated relative z-10", animationClass[action])}
        style={{ animationDuration, filter: fatigueFilter }}
      />
      
      {/* Cabeça do Jogador (Head Swap) */}
      <div 
        className={cn("absolute w-12 h-12 z-20 transition-all duration-300", animationClass[action])}
        style={{ ...headPositions[action], animationDuration }}
      >
        <img 
          src={avatarUrl} 
          alt="Head" 
          className="w-full h-full object-cover rounded-full border-2 border-black pixelated"
          style={{ filter: fatigueFilter }}
        />
      </div>
    </div>
  );
}
