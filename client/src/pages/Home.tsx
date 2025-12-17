import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { GameLayout } from '@/components/GameLayout';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import { PlayerAnimator } from '@/components/PlayerAnimator';
import { Button } from '@/components/ui/button';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useEffect, useRef } from 'react';

const StartScreen = () => {
  const { startGame } = useGame();
  const { playSound } = useSoundEffects();
  
  const handleStart = () => {
    playSound('click');
    startGame();
  };

  return (
    <GameLayout>
      <div className="flex flex-col items-center gap-12">
        <img src="/images/logo_na_boa.png" alt="Na BOA" className="w-96 animate-bounce-slow" />
        <Button onClick={handleStart} className="btn-pixel text-2xl bg-accent text-accent-foreground hover:bg-accent/90">
          INICIAR JOGO
        </Button>
      </div>
    </GameLayout>
  );
};

const PlayersIntroScreen = () => {
  const { players, nextStage } = useGame();
  const { playSound } = useSoundEffects();

  const handleNext = () => {
    playSound('stage_start');
    nextStage();
  };

  return (
    <GameLayout title="COMPETIDORES">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12 justify-items-center">
        {players.map(player => (
          <PlayerAvatar key={player.id} name={player.name} image={player.avatar} size="lg" />
        ))}
      </div>
      <div className="flex justify-center">
        <Button onClick={handleNext} className="btn-pixel text-xl bg-primary text-primary-foreground">
          COMEÇAR RODADA
        </Button>
      </div>
    </GameLayout>
  );
};

const MinigameAnnounceScreen = () => {
  const { currentMinigame, nextStage } = useGame();
  const { playSound } = useSoundEffects();

  useEffect(() => {
    playSound('announce');
  }, [playSound]);
  
  const handleNext = () => {
    playSound('click');
    nextStage();
  };

  if (!currentMinigame) return null;

  return (
    <GameLayout>
      <div className="flex flex-col items-center gap-8 text-center animate-in zoom-in duration-500">
        <h2 className="text-3xl text-yellow-400 drop-shadow-[4px_4px_0_black]">PRÓXIMO DESAFIO</h2>
        <div className="card-pixel bg-card p-8 flex flex-col items-center gap-4 max-w-2xl">
          <h1 className="text-4xl md:text-5xl text-white mb-4">{currentMinigame.name}</h1>
          <p className="text-xl text-gray-300">{currentMinigame.description}</p>
        </div>
        <Button onClick={handleNext} className="btn-pixel text-xl bg-accent text-accent-foreground mt-8">
          VAMOS LÁ!
        </Button>
      </div>
    </GameLayout>
  );
};

const MinigamePlayScreen = () => {
  const { currentMinigame, nextStage, activePlayers, updatePlayerPerformance } = useGame();
  const { playSound } = useSoundEffects();
  const [timeLeft, setTimeLeft] = React.useState(15);
  const totalTime = 15;
  
  // Refs para evitar dependências em useEffects que causam loops
  const nextStageRef = useRef(nextStage);
  const playSoundRef = useRef(playSound);
  const activePlayersRef = useRef(activePlayers);
  const updatePerfRef = useRef(updatePlayerPerformance);
  const currentMinigameRef = useRef(currentMinigame);

  // Atualizar refs quando props mudam
  useEffect(() => {
    nextStageRef.current = nextStage;
    playSoundRef.current = playSound;
    activePlayersRef.current = activePlayers;
    updatePerfRef.current = updatePlayerPerformance;
    currentMinigameRef.current = currentMinigame;
  }, [nextStage, playSound, activePlayers, updatePlayerPerformance, currentMinigame]);

  // Inicializar performance apenas uma vez ao montar
  useEffect(() => {
    activePlayersRef.current.forEach(p => updatePerfRef.current(p.id, 100));
    playSoundRef.current('whistle');
  }, []);

  // Timer e Lógica do Jogo
  useEffect(() => {
    const timerInterval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerInterval);
          playSoundRef.current('whistle');
          setTimeout(() => nextStageRef.current(), 1000);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const performanceInterval = setInterval(() => {
      activePlayersRef.current.forEach(p => {
        const change = Math.random() * 7 - 5; 
        const currentPerf = p.performance !== undefined ? p.performance : 100;
        let newPerf = Math.max(0, Math.min(100, currentPerf + change));
        
        // Acesso direto ao estado anterior de timeLeft não é possível aqui sem ref ou dependência
        // Simplificação: cansaço aleatório extra
        if (Math.random() > 0.8) {
           newPerf -= 5;
        }
        
        updatePerfRef.current(p.id, newPerf);
      });
    }, 500);

    const sfxInterval = setInterval(() => {
      const minigameId = currentMinigameRef.current?.id;
      if (minigameId === 'coconut_lift') playSoundRef.current('grunt');
      if (minigameId === 'sand_run') playSoundRef.current('step');
      if (minigameId === 'beach_flex') playSoundRef.current('grunt');
    }, 2000);

    return () => {
      clearInterval(timerInterval);
      clearInterval(performanceInterval);
      clearInterval(sfxInterval);
    };
  }, []); // Dependências vazias para rodar apenas uma vez e evitar re-renders

  // Mapeia o ID do minigame para a ação correspondente
  const getActionForMinigame = (minigameId: string): 'idle' | 'lift' | 'run' | 'pushup' => {
    switch (minigameId) {
      case 'coconut_lift': return 'lift';
      case 'sand_run': return 'run';
      case 'beach_flex': return 'pushup';
      default: return 'idle';
    }
  };
  
  if (!currentMinigame) return null;

  const action = getActionForMinigame(currentMinigame.id);
  const progressPercentage = (timeLeft / totalTime) * 100;

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Fundo Panorâmico Unificado */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat z-0"
        style={{ backgroundImage: 'url(/images/backgrounds/beach_arena.png)' }}
      />
      
      {/* Overlay de Vinheta para Foco */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/10 z-0 pointer-events-none" />

      {/* Conteúdo do Jogo */}
      <div className="relative z-10 flex flex-col h-full">
        
        {/* Cabeçalho Flutuante */}
        <div className="pt-8 px-8 flex flex-col items-center gap-4">
          <h1 className="text-4xl md:text-5xl text-white font-pixel drop-shadow-[4px_4px_0_black] text-center">
            {currentMinigame.name}
          </h1>
          
          {/* Barra de Tempo Estilizada */}
          <div className="w-full max-w-3xl flex items-center gap-4">
            <span className="text-white font-pixel text-xl drop-shadow-md">TEMPO</span>
            <div className="flex-1 h-6 bg-black/40 border-2 border-white rounded-full overflow-hidden relative backdrop-blur-sm">
              <div 
                className="h-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-500 transition-all duration-1000 ease-linear shadow-[0_0_10px_rgba(255,255,255,0.5)]"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <span className={cn("text-white font-pixel text-xl drop-shadow-md w-12 text-right", timeLeft <= 5 ? "text-red-400 animate-pulse scale-110" : "")}>
              {timeLeft}s
            </span>
          </div>
        </div>

        {/* Arena de Jogadores (Unified Ground) */}
        <div className="flex-1 flex items-end justify-center pb-12 px-4">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 items-end w-full max-w-7xl">
            {activePlayers.map((player, index) => (
              <div 
                key={player.id} 
                className="animate-in slide-in-from-bottom duration-700 ease-out" 
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <PlayerAnimator 
                  avatarUrl={player.avatar} 
                  action={action} 
                  className="scale-125 md:scale-150 origin-bottom hover:scale-[1.6] transition-transform duration-300"
                  performance={player.performance}
                  playerName={player.name}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const EliminationSuspenseScreen = () => {
  const { nextStage } = useGame();

  // Avança imediatamente para a revelação
  React.useEffect(() => {
    const timer = setTimeout(() => {
      nextStage();
    }, 100); // Pequeno delay para garantir renderização limpa
    return () => clearTimeout(timer);
  }, [nextStage]);

  return null;
};

const EliminationRevealScreen = () => {
  const { eliminatedPlayer, nextStage, activePlayers } = useGame();
  const { playSound } = useSoundEffects();

  useEffect(() => {
    playSound('elimination');
  }, [playSound]);

  const handleNext = () => {
    playSound('click');
    nextStage();
  };
  
  if (!eliminatedPlayer) return null;

  return (
    <GameLayout title="ELIMINADO!">
      <div className="flex flex-col items-center gap-8 animate-in zoom-in duration-300">
        <div className="relative">
          <PlayerAvatar 
            name={eliminatedPlayer.name} 
            image={eliminatedPlayer.avatar} 
            size="xl" 
            isEliminated={true}
          />
          <div className="absolute -top-4 -right-4 text-6xl animate-bounce">👋</div>
        </div>
        
        <div className="card-pixel bg-red-900/80 p-6 text-center">
          <h2 className="text-2xl text-white mb-2">Deu ruim para {eliminatedPlayer.name}!</h2>
          <p className="text-gray-300">Mais sorte na próxima vez...</p>
        </div>

        <div className="mt-8">
          <h3 className="text-xl text-white mb-4 text-center">Ainda no jogo ({activePlayers.length - 1}):</h3>
          <div className="flex flex-wrap justify-center gap-4">
            {activePlayers.filter(p => p.id !== eliminatedPlayer.id).map(p => (
              <PlayerAvatar key={p.id} name={p.name} image={p.avatar} size="sm" />
            ))}
          </div>
        </div>

        <Button onClick={handleNext} className="btn-pixel text-xl bg-primary text-primary-foreground mt-8">
          CONTINUAR
        </Button>
      </div>
    </GameLayout>
  );
};

const WinnerScreen = () => {
  const { winner, resetGame } = useGame();
  const { playSound } = useSoundEffects();

  useEffect(() => {
    playSound('winner');
  }, [playSound]);

  const handleReset = () => {
    playSound('click');
    resetGame();
  };
  
  if (!winner) return null;

  return (
    <GameLayout>
      <div className="flex flex-col items-center gap-8 animate-in zoom-in duration-700">
        <h1 className="text-6xl md:text-8xl text-yellow-400 drop-shadow-[6px_6px_0_black] mb-4 text-center">
          VENCEDOR!
        </h1>
        
        <div className="relative scale-150 mb-12">
          <div className="absolute -inset-20 bg-yellow-500/20 blur-xl rounded-full animate-pulse"></div>
          <PlayerAvatar name={winner.name} image={winner.avatar} size="xl" />
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 text-6xl">👑</div>
        </div>

        <div className="card-pixel bg-yellow-600/80 p-8 text-center max-w-2xl">
          <h2 className="text-3xl text-white mb-2">Parabéns, {winner.name}!</h2>
          <p className="text-xl text-white">Você sobreviveu a todos os desafios da praia!</p>
        </div>

        <Button onClick={handleReset} className="btn-pixel text-xl bg-white text-black mt-12">
          JOGAR NOVAMENTE
        </Button>
      </div>
    </GameLayout>
  );
};

// Helper function for cn if not imported
import { cn } from '@/lib/utils';

export default function Home() {
  const { currentStage, isLoading } = useGame();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white font-pixel">
        CARREGANDO...
      </div>
    );
  }

  switch (currentStage) {
    case 'START':
      return <StartScreen />;
    case 'PLAYERS_INTRO':
      return <PlayersIntroScreen />;
    case 'MINIGAME_ANNOUNCE':
      return <MinigameAnnounceScreen />;
    case 'MINIGAME_PLAY':
      return <MinigamePlayScreen />;
    case 'ELIMINATION_SUSPENSE':
      return <EliminationSuspenseScreen />;
    case 'ELIMINATION_REVEAL':
      return <EliminationRevealScreen />;
    case 'WINNER':
      return <WinnerScreen />;
    default:
      return <StartScreen />;
  }
}
