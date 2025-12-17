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
  // Mapeamento dos novos sprites completos (Champions)
  const championSprites = {
    idle: '/images/sprites/champion_lift.png', // Usando lift como idle por enquanto ou criar um específico se necessário
    lift: '/images/sprites/champion_lift.png',
    run: '/images/sprites/champion_run.png',
    pushup: '/images/sprites/champion_pushup.png',
  };

  // Animações CSS específicas para cada ação
  const animationClass = {
    idle: 'animate-bounce-slow',
    lift: 'animate-pulse-fast',
    run: 'animate-run',
    pushup: 'animate-pushup',
  };

  // Ajusta a duração da animação baseada na performance
  const animationDuration = action === 'idle' ? '2s' : `${1 + (100 - performance) / 50}s`;
  
  // Efeito de tremedeira para performance baixa (< 30)
  const shakeClass = performance < 30 && action !== 'idle' ? 'animate-shake' : '';
  
  // Filtro de cor para indicar cansaço
  const fatigueFilter = performance < 40 ? 'sepia(0.5) hue-rotate(-50deg) saturate(3)' : 'none';

  return (
    <div className={cn("relative flex flex-col items-center justify-center transition-all duration-500", className, shakeClass)}>
      
      {/* Container Principal do Sprite */}
      <div className="relative w-48 h-48">
        {/* Sprite do Campeão */}
        <img 
          src={championSprites[action]} 
          alt="Champion Sprite" 
          className={cn("w-full h-full object-contain pixelated relative z-10", animationClass[action])}
          style={{ animationDuration, filter: fatigueFilter }}
        />

        {/* Badge com Foto do Jogador (Lateral/Flutuante) */}
        <div className="absolute -bottom-4 -right-4 z-30 flex flex-col items-center animate-bounce-slow" style={{ animationDuration: '3s' }}>
          <div className="relative w-16 h-16 rounded-full border-4 border-white shadow-lg overflow-hidden bg-yellow-400">
            <img 
              src={avatarUrl} 
              alt={playerName} 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Barra de Stamina */}
      {action !== 'idle' && (
        <div className="mt-4 w-32 h-3 bg-black/50 rounded-full overflow-hidden border-2 border-white/50 shadow-md">
          <div 
            className={cn("h-full transition-all duration-300", 
              performance > 60 ? "bg-gradient-to-r from-green-400 to-green-600" : 
              performance > 30 ? "bg-gradient-to-r from-yellow-400 to-yellow-600" : 
              "bg-gradient-to-r from-red-400 to-red-600"
            )}
            style={{ width: `${performance}%` }}
          />
        </div>
      )}
      
      {/* Nome do Jogador */}
      {playerName && (
        <div className="mt-2 px-3 py-1 bg-black/60 rounded-lg border border-white/20 backdrop-blur-sm">
          <span className="text-white font-press-start text-xs tracking-widest shadow-black drop-shadow-md">
            {playerName}
          </span>
        </div>
      )}
    </div>
  );
}
