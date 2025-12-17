import React, { useEffect, useState } from 'react';
import { useGame, Player } from '@/contexts/GameContext';
import { Button } from '@/components/ui/button';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { cn } from '@/lib/utils';

// Componente de Sprite do Personagem (Quest Style)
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

// Fase 1: Chão de Lava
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
    <div className="relative w-full h-screen flex flex-col items-center justify-end pb-20 overflow-hidden bg-orange-900">
      <div className="absolute inset-0 bg-[url('/images/backgrounds/tower_level_1.png')] bg-cover bg-center animate-pulse-slow" />
      
      {/* Lava Overlay */}
      <div className="absolute bottom-0 w-full h-32 bg-orange-600/50 blur-xl animate-pulse" />

      {count > 0 ? (
        <div className="absolute inset-0 flex items-center justify-center z-50">
          <span className="text-[200px] font-pixel text-white drop-shadow-[10px_10px_0_black] animate-ping">
            {count}
          </span>
        </div>
      ) : (
        <div className="absolute top-32 z-20 text-4xl text-red-500 font-pixel animate-shake">
          O CHÃO É LAVA!
        </div>
      )}

      <div className="z-10 flex gap-8 md:gap-16 items-end w-full justify-center px-20">
        {activePlayers.map((p) => (
          <div key={p.id} className={cn("transition-all duration-500", count === 0 ? "animate-run-fast translate-x-[100px]" : "")}>
            <QuestCharacter player={p} action={count === 0 ? 'run' : 'idle'} className="scale-125" />
          </div>
        ))}
      </div>
    </div>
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
          <div className="absolute top-0 right-0 text-6xl animate-bounce">👻</div>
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
    </div>
  );
};

// Fase 2: Slime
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
    <div className="relative w-full h-screen flex flex-col items-center justify-end pb-20 overflow-hidden bg-green-900">
      <div className="absolute inset-0 bg-[url('/images/backgrounds/tower_level_2.png')] bg-cover bg-center" />
      
      {/* Slime Monster */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 animate-bounce-slow z-20">
        <img src="/images/sprites/slime_monster.png" className="w-full drop-shadow-lg" />
      </div>

      {count > 0 && (
        <div className="absolute inset-0 flex items-center justify-center z-50">
          <span className="text-[150px] font-pixel text-green-400 drop-shadow-[8px_8px_0_black]">
            {count}
          </span>
        </div>
      )}

      <div className="z-10 flex gap-12 justify-center w-full">
        {activePlayers.map((p) => (
          <QuestCharacter key={p.id} player={p} className="scale-125" />
        ))}
      </div>
    </div>
  );
};

// Fase 3: Portais (Final)
const Phase3Screen = () => {
  const { activePlayers } = useGame();
  const [count, setCount] = useState(5);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => prev > 0 ? prev - 1 : 0);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-end pb-20 overflow-hidden bg-purple-900">
      <div className="absolute inset-0 bg-[url('/images/backgrounds/tower_level_3.png')] bg-cover bg-center" />
      
      <div className="absolute top-32 w-full text-center z-20">
        <h2 className="text-4xl text-purple-300 font-pixel animate-pulse">ESCOLHA O PORTAL!</h2>
      </div>

      {count > 0 && (
        <div className="absolute inset-0 flex items-center justify-center z-50">
          <span className="text-[150px] font-pixel text-purple-200 drop-shadow-[8px_8px_0_black]">
            {count}
          </span>
        </div>
      )}

      <div className="z-10 flex gap-20 justify-center w-full">
        {activePlayers.map((p) => (
          <div key={p.id} className="flex flex-col items-center gap-4">
            <div className="w-32 h-48 bg-purple-600/50 rounded-full blur-md animate-pulse border-4 border-white/50" />
            <QuestCharacter player={p} className="scale-125 -mt-20" />
          </div>
        ))}
      </div>
    </div>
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
    case 'WINNER': return <WinnerScreen />;
    default: return <StartScreen />;
  }
}
