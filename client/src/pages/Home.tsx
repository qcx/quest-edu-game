import React, { useEffect, useState } from 'react';
import { useGame, Player } from '@/contexts/GameContext';
import { Button } from '@/components/ui/button';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { cn } from '@/lib/utils';
import { GameCanvas } from '@/components/GameCanvas';

// Componente de Sprite do Personagem (Quest Style) - Mantido para Intro e Winner
const QuestCharacter = ({ player, action = 'idle', className, showName = true }: { player: Player, action?: string, className?: string, showName?: boolean }) => {
  return (
    <div className={cn("relative flex flex-col items-center transition-all duration-500", className)}>
      {/* Nome */}
      {showName && (
        <div className="mb-2 px-2 py-1 bg-black/70 rounded border border-white/20 backdrop-blur-sm z-20">
          <span className="text-white font-pixel text-xs tracking-widest uppercase whitespace-nowrap">
            {player.name}
          </span>
        </div>
      )}

      {/* Container do Sprite */}
      <div className="relative w-32 h-32 flex items-end justify-center">
        {/* Corpo (Sprite Completo) */}
        <img 
          src={player.sprite} 
          alt={player.name} 
          className={cn("h-full object-contain pixelated relative z-10", 
            action === 'run' ? 'animate-run' : 'animate-bounce-slow'
          )}
        />
      </div>
    </div>
  );
};

// Tela Inicial
const StartScreen = () => {
  const { startGame } = useGame();
  const { playSound } = useSoundEffects();
  
  const handleStart = () => {
    playSound('click');
    startGame();
  };

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden bg-slate-900">
      <div className="absolute inset-0 bg-[url('/images/backgrounds/tower_top.png')] bg-cover bg-center opacity-30" />
      
      <div className="z-10 flex flex-col items-center gap-8 animate-in zoom-in duration-1000">
        <h1 className="text-6xl md:text-8xl text-yellow-400 font-pixel drop-shadow-[8px_8px_0_black] text-center leading-tight">
          QUEST<br/>EDU
        </h1>
        <p className="text-2xl text-white font-pixel animate-pulse">A TORRE DO DESTINO</p>
        
        <Button onClick={handleStart} className="btn-pixel text-3xl px-12 py-8 bg-green-600 hover:bg-green-500 text-white mt-8 shadow-[0_10px_0_rgb(20,83,45)] active:shadow-none active:translate-y-[10px] transition-all">
          INICIAR JORNADA
        </Button>
      </div>
    </div>
  );
};

// Tela de Introdução (Meet the Champions)
const IntroScreen = () => {
  const { players } = useGame();
  const { playSound } = useSoundEffects();
  const [visibleIndex, setVisibleIndex] = useState(-1);

  useEffect(() => {
    playSound('announce');
    
    // Revelar um por um
    const interval = setInterval(() => {
      setVisibleIndex(prev => {
        if (prev < players.length - 1) {
          playSound('click'); // Som de "pop" ao aparecer
          return prev + 1;
        }
        return prev;
      });
    }, 1000); // 1 segundo por jogador

    return () => clearInterval(interval);
  }, [players.length]);

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden bg-slate-800">
      <div className="absolute inset-0 bg-[url('/images/backgrounds/tower_level_1.png')] bg-cover bg-center opacity-50" />
      
      <div className="absolute top-10 z-20 bg-black/60 p-4 rounded-xl border-4 border-white">
        <h2 className="text-4xl text-white font-pixel text-center">OS CAMPEÕES</h2>
      </div>

      {/* Indicador de Avanço Manual */}
      <div className="absolute bottom-8 right-8 z-50 animate-pulse">
        <span className="text-white/50 font-pixel text-sm bg-black/30 px-3 py-1 rounded border border-white/20">
          PRESSIONE [ESPAÇO] PARA AVANÇAR ➡️
        </span>
      </div>

      <div className="z-10 flex flex-wrap justify-center gap-8 md:gap-12 items-center max-w-6xl px-4">
        {players.map((p, i) => (
          <div 
            key={p.id} 
            className={cn(
              "flex flex-col items-center gap-4 transition-all duration-500",
              i <= visibleIndex ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-50 translate-y-10"
            )}
          >
            {/* Card de Apresentação */}
            <div className="relative bg-slate-900/80 p-4 rounded-lg border-2 border-yellow-500/50 flex flex-col items-center w-48">
              {/* Foto Real */}
              <div className="w-20 h-20 rounded-full border-2 border-white overflow-hidden mb-4 shadow-lg">
                <img src={p.avatar} alt={p.name} className="w-full h-full object-cover" />
              </div>
              
              {/* Seta indicando transformação */}
              <div className="text-yellow-400 text-xl mb-2">⬇</div>

              {/* Sprite Pixel Art */}
              <div className="h-24 w-24 flex items-center justify-center">
                <img src={p.sprite} alt="Pixel Art" className="h-full object-contain pixelated" />
              </div>

              <div className="mt-2 text-white font-pixel text-lg">{p.name}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Fase 1: Chão de Lava (Canvas)
const Phase1Screen = () => {
  const { activePlayers } = useGame();
  const { playSound } = useSoundEffects();
  const [count, setCount] = useState(3);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => {
        if (prev > 1) {
          playSound('click');
          return prev - 1;
        }
        return 0;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <GameCanvas 
      players={activePlayers}
      stage="PHASE_1"
      backgroundSrc="/images/backgrounds/tower_level_1.png"
      count={count}
      message={count === 0 ? "O CHÃO É LAVA!" : undefined}
    />
  );
};

// Transição (Eliminação)
const TransitionScreen = ({ stage }: { stage: number }) => {
  const { eliminatedPlayer, players } = useGame();
  const { playSound } = useSoundEffects();

  useEffect(() => {
    playSound('elimination');
  }, []);

  if (!eliminatedPlayer) return null;

  const survivors = players.filter(p => !p.isEliminated && p.id !== eliminatedPlayer.id);

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center bg-black">
      <div className="text-center z-10 animate-in zoom-in duration-300">
        <h2 className="text-6xl text-red-500 font-pixel mb-8">DEU RUIM!</h2>
        
        <div className="relative inline-block">
          <QuestCharacter player={eliminatedPlayer} className="scale-[2] grayscale opacity-70" showName={false} />
        </div>

        <p className="text-2xl text-white font-pixel mt-8">
          {eliminatedPlayer.name} ficou pelo caminho...
        </p>
      </div>

      <div className="absolute bottom-10 flex gap-4 opacity-50">
        <span className="text-white font-pixel">Sobreviventes:</span>
        {survivors.map(p => (
          <div key={p.id} className="w-12 h-12 rounded-full overflow-hidden border border-white bg-slate-800">
             <img src={p.sprite} className="w-full h-full object-contain pixelated" />
          </div>
        ))}
      </div>

      {/* Indicador de Avanço Manual */}
      <div className="absolute bottom-8 right-8 z-50 animate-pulse">
        <span className="text-white/50 font-pixel text-sm bg-black/30 px-3 py-1 rounded border border-white/20">
          PRESSIONE [ESPAÇO] PARA AVANÇAR ➡️
        </span>
      </div>
    </div>
  );
};

// Fase 2: Slime (Canvas)
const Phase2Screen = () => {
  const { activePlayers } = useGame();
  const { playSound } = useSoundEffects();
  const [count, setCount] = useState(3);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => prev > 0 ? prev - 1 : 0);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <GameCanvas 
      players={activePlayers}
      stage="PHASE_2"
      backgroundSrc="/images/backgrounds/tower_level_2.png"
      count={count}
      message={count === 0 ? "CUIDADO COM O SLIME!" : undefined}
    />
  );
};

// Fase 3: Ponte de Gelo (Canvas) - NOVO
const Phase3Screen = () => {
  const { activePlayers } = useGame();
  const [count, setCount] = useState(3);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => prev > 0 ? prev - 1 : 0);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <GameCanvas 
      players={activePlayers}
      stage="PHASE_3"
      backgroundSrc="/images/backgrounds/tower_level_ice.png"
      count={count}
      message={count === 0 ? "VENTANIA GÉLIDA!" : undefined}
    />
  );
};

// Fase 4: Final Showdown (Canvas) - NOVO
const Phase4Screen = () => {
  const { activePlayers } = useGame();
  const [count, setCount] = useState(3);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => prev > 0 ? prev - 1 : 0);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <GameCanvas 
      players={activePlayers}
      stage="PHASE_4"
      backgroundSrc="/images/backgrounds/tower_level_4.png"
      count={count}
      message={count === 0 ? "DUELO FINAL!" : undefined}
    />
  );
};

// Vencedor
const WinnerScreen = () => {
  const { winner, resetGame } = useGame();
  const { playSound } = useSoundEffects();

  useEffect(() => {
    playSound('winner');
  }, []);

  if (!winner) return null;

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden bg-sky-400">
      <div className="absolute inset-0 bg-[url('/images/backgrounds/tower_top.png')] bg-cover bg-center" />
      
      {/* Confete (CSS Particles seria ideal, aqui simplificado) */}
      <div className="absolute inset-0 pointer-events-none bg-[url('data:image/svg+xml;base64,...')] opacity-50" />

      <div className="z-20 flex flex-col items-center gap-8 animate-in zoom-in duration-1000">
        <h1 className="text-6xl md:text-8xl text-yellow-400 font-pixel drop-shadow-[8px_8px_0_black] text-center">
          CAMPEÃO DA QUEST!
        </h1>
        
        <div className="relative scale-[3] my-12">
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 text-6xl animate-bounce">👑</div>
          <QuestCharacter player={winner} action="idle" showName={false} />
          <div className="absolute bottom-0 w-full h-4 bg-black/30 rounded-full blur-sm" />
        </div>

        <div className="bg-white/90 p-8 rounded-xl border-4 border-yellow-500 text-center shadow-xl">
          <h2 className="text-4xl text-black font-pixel mb-2">{winner.name}</h2>
          <p className="text-xl text-gray-600 font-pixel">Conquistou o Tesouro Supremo!</p>
        </div>

        <Button onClick={resetGame} className="btn-pixel text-xl bg-white text-black mt-8 hover:bg-gray-100">
          JOGAR NOVAMENTE
        </Button>
      </div>
    </div>
  );
};

export default function Home() {
  const { currentStage, isLoading } = useGame();

  if (isLoading) {
    return <div className="min-h-screen bg-black flex items-center justify-center text-white font-pixel">CARREGANDO...</div>;
  }

  switch (currentStage) {
    case 'START': return <StartScreen />;
    case 'INTRO': return <IntroScreen />;
    case 'PHASE_1': return <Phase1Screen />;
    case 'TRANSITION_1': return <TransitionScreen stage={1} />;
    case 'PHASE_2': return <Phase2Screen />;
    case 'TRANSITION_2': return <TransitionScreen stage={2} />;
    case 'PHASE_3': return <Phase3Screen />;
    case 'TRANSITION_3': return <TransitionScreen stage={3} />;
    case 'PHASE_4': return <Phase4Screen />;
    case 'WINNER': return <WinnerScreen />;
    default: return <StartScreen />;
  }
}
