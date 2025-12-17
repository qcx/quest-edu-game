import React from 'react';
import { Player } from '@/contexts/GameContext';
import { cn } from '@/lib/utils';

interface TournamentBracketProps {
  players: Player[];
  currentLevel: number; // 1, 2, 3, 4 (Final)
}

export const TournamentBracket = ({ players, currentLevel }: TournamentBracketProps) => {
  // Agrupar jogadores por status (eliminados vs ativos)
  // Mas para o bracket, queremos mostrar TODOS, mas com status visual diferente
  
  // Níveis da Torre
  const levels = [
    { id: 4, name: 'DUELO FINAL', bg: 'bg-yellow-900/80' },
    { id: 3, name: 'VENTANIA GÉLIDA', bg: 'bg-cyan-900/80' },
    { id: 2, name: 'ÁCIDO CORROSIVO', bg: 'bg-green-900/80' },
    { id: 1, name: 'CHÃO DE LAVA', bg: 'bg-red-900/80' },
  ];

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center bg-slate-900 overflow-hidden">
      {/* Fundo da Torre */}
      <div className="absolute inset-0 bg-[url('/images/backgrounds/tower_top.png')] bg-cover bg-center opacity-20 blur-sm" />
      
      <div className="z-10 w-full max-w-4xl px-4 flex flex-col gap-4 animate-in fade-in duration-500">
        <h2 className="text-4xl text-yellow-400 font-pixel text-center mb-8 drop-shadow-[4px_4px_0_black]">
          A ESCALADA
        </h2>

        <div className="flex flex-col gap-2 relative">
          {/* Linha do tempo vertical (visual) */}
          <div className="absolute left-8 top-0 bottom-0 w-1 bg-white/20 hidden md:block" />

          {levels.map((level) => {
            const isCurrent = level.id === currentLevel;
            const isPast = level.id < currentLevel;
            const isFuture = level.id > currentLevel;

            // Filtrar quem está neste nível (ou passou por ele)
            // Lógica simplificada: Mostramos quem AINDA está no jogo neste nível
            // Ou quem foi eliminado NESTE nível específico (se já passou)
            
            return (
              <div 
                key={level.id}
                className={cn(
                  "relative flex items-center gap-4 p-4 rounded-lg border-2 transition-all duration-500",
                  isCurrent ? "border-yellow-400 bg-black/60 scale-105 shadow-[0_0_20px_rgba(250,204,21,0.3)]" : 
                  isPast ? "border-white/10 bg-black/40 opacity-50 grayscale" : 
                  "border-white/20 bg-black/20 opacity-70"
                )}
              >
                {/* Indicador de Nível */}
                <div className={cn(
                  "w-16 h-16 flex items-center justify-center rounded-full border-2 font-pixel text-2xl shrink-0 z-10",
                  isCurrent ? "bg-yellow-500 text-black border-white animate-pulse" : 
                  isPast ? "bg-slate-700 text-slate-400 border-slate-600" : 
                  "bg-slate-800 text-slate-500 border-slate-700"
                )}>
                  {level.id}
                </div>

                {/* Nome do Nível */}
                <div className="flex-1">
                  <h3 className={cn(
                    "font-pixel text-xl uppercase tracking-wider",
                    isCurrent ? "text-yellow-400" : "text-white/60"
                  )}>
                    {level.name}
                  </h3>
                </div>

                {/* Jogadores neste nível (Visualização) */}
                <div className="flex gap-2">
                  {players.map(p => {
                    // Se o jogador foi eliminado em um nível ANTERIOR a este, ele não aparece aqui
                    if (p.isEliminated && p.eliminationStage && p.eliminationStage < level.id) return null;
                    
                    // Se o nível é futuro, só mostra quem ainda está vivo
                    if (isFuture && p.isEliminated && p.eliminationStage && p.eliminationStage < level.id) return null;

                    // Se o jogador foi eliminado NESTE nível (e já passamos ou estamos nele), mostra como caveira/fantasma
                    const eliminatedHere = p.isEliminated && p.eliminationStage === level.id;
                    
                    return (
                      <div key={p.id} className="relative group">
                        <div className={cn(
                          "w-10 h-10 rounded-full border overflow-hidden bg-slate-800 transition-all",
                          eliminatedHere ? "border-red-500 grayscale opacity-50" : "border-white"
                        )}>
                          <img src={p.sprite} className="w-full h-full object-contain pixelated" />
                        </div>
                        {eliminatedHere && (
                          <div className="absolute -top-2 -right-2 text-xs">❌</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Indicador de Avanço Manual */}
        <div className="mt-8 text-center animate-pulse">
          <span className="text-white/50 font-pixel text-sm bg-black/30 px-3 py-1 rounded border border-white/20">
            PRESSIONE [ESPAÇO] PARA INICIAR O NÍVEL ➡️
          </span>
        </div>
      </div>
    </div>
  );
};
