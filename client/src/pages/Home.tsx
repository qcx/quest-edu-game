import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { GameLayout } from '@/components/GameLayout';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import { PlayerAnimator } from '@/components/PlayerAnimator';
import { Button } from '@/components/ui/button';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useEffect } from 'react';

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
  const { currentMinigame, nextStage, activePlayers } = useGame();
  const { playSound } = useSoundEffects();
  const [timeLeft, setTimeLeft] = React.useState(30);
  const totalTime = 30;

  useEffect(() => {
    // Toca apito no início
    playSound('whistle');

    // Timer regressivo
    const timerInterval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerInterval);
          // Transição automática quando o tempo acaba
          playSound('whistle'); // Apito final
          setTimeout(() => nextStage(), 1000); // Pequeno delay antes de mudar
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Loop de sons de ambiente baseados no minigame
    const sfxInterval = setInterval(() => {
      if (timeLeft > 0) {
        if (Number(currentMinigame?.id) === 1) playSound('grunt'); // Levantamento de peso
        if (Number(currentMinigame?.id) === 2) playSound('step');  // Corrida
        if (Number(currentMinigame?.id) === 3) playSound('grunt'); // Flexão
      }
    }, 2000);

    return () => {
      clearInterval(timerInterval);
      clearInterval(sfxInterval);
    };
  }, [currentMinigame, playSound, nextStage]); // Removido timeLeft das dependências para evitar re-render loop do sfx

  // Mapeia o ID do minigame para a ação correspondente do PlayerAnimator
  const getActionForMinigame = (minigameId: number): 'idle' | 'lift' | 'run' | 'pushup' => {
    switch (minigameId) {
      case 1: return 'lift'; // Levantamento de Coco
      case 2: return 'run';  // Corrida na Areia
      case 3: return 'pushup'; // Flexões de Praia
      default: return 'idle';
    }
  };
  
  if (!currentMinigame) return null;

  const action = getActionForMinigame(Number(currentMinigame.id));
  const progressPercentage = (timeLeft / totalTime) * 100;

  return (
    <GameLayout title={currentMinigame.name}>
      <div className="flex flex-col items-center gap-6 w-full">
        
        {/* Barra de Tempo */}
        <div className="w-full max-w-4xl flex flex-col items-center gap-2">
          <div className="flex justify-between w-full text-white font-pixel text-xl">
            <span>TEMPO</span>
            <span className={timeLeft <= 5 ? "text-red-500 animate-pulse" : ""}>{timeLeft}s</span>
          </div>
          <div className="w-full h-8 bg-black/50 border-2 border-white rounded-full overflow-hidden relative">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-yellow-400 transition-all duration-1000 ease-linear"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Arena de Competição */}
        <div className="w-full max-w-7xl min-h-[500px] bg-black/20 rounded-xl border-4 border-white/30 p-8 relative overflow-hidden backdrop-blur-sm">
          {/* Grid de Jogadores Animados */}
          <div className="flex flex-wrap justify-center gap-20 items-end h-full pb-16 content-end">
            {activePlayers.map((player, index) => (
              <div key={player.id} className="flex flex-col items-center gap-2 animate-in slide-in-from-bottom duration-500" style={{ animationDelay: `${index * 100}ms` }}>
                <PlayerAnimator 
                  avatarUrl={player.avatar} 
                  action={action} 
                  className="scale-150"
                />
                <span className="font-pixel text-white text-shadow-sm bg-black/50 px-3 py-1 rounded text-base mt-4">
                  {player.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </GameLayout>
  );
};

const EliminationSuspenseScreen = () => {
  const { nextStage, activePlayers } = useGame();
  const [shuffling, setShuffling] = React.useState(true);
  const [displayIndex, setDisplayIndex] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setDisplayIndex(prev => (prev + 1) % activePlayers.length);
    }, 100);
    
    // Auto advance after 3 seconds
    const timeout = setTimeout(() => {
      setShuffling(false);
      nextStage();
    }, 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [activePlayers.length, nextStage]);

  const currentPlayer = activePlayers[displayIndex];

  return (
    <GameLayout title="QUEM SERÁ ELIMINADO?">
      <div className="flex flex-col items-center justify-center h-96">
        <div className="scale-150 transition-all duration-100">
          {currentPlayer && (
            <PlayerAvatar 
              name={currentPlayer.name} 
              image={currentPlayer.avatar} 
              size="xl" 
              className="animate-bounce"
            />
          )}
        </div>
        <p className="mt-12 text-2xl text-white animate-pulse">Sorteando...</p>
      </div>
    </GameLayout>
  );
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
