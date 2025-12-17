import React, { useEffect, useState } from 'react';
import { useGame, Player, STAGE_DURATIONS } from '@/contexts/GameContext';
import { Button } from '@/components/ui/button';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { cn } from '@/lib/utils';
import { GameCanvas } from '@/components/GameCanvas';
import { TournamentBracket } from '@/components/TournamentBracket';

// Lista de Assets para Preload
const ASSETS_TO_PRELOAD = [
  '/images/backgrounds/tower_top.png',
  '/images/backgrounds/tower_level_1.png',
  '/images/backgrounds/tower_level_2.png',
  '/images/backgrounds/tower_level_ice.png',
  '/images/backgrounds/tower_level_4.png',
  '/images/sprites/hero_lucas.png',
  '/images/sprites/hero_pamela.png',
  '/images/sprites/hero_jordania.png',
  '/images/sprites/hero_stefani.png',
  '/images/sprites/hero_kaique.png',
];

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
          QUEST FINAL
        </Button>
      </div>
    </div>
  );
};

// Tela de Explicação da Quest Final
const QuestExplanationScreen = () => {
  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden bg-slate-900 text-white p-8">
      <div className="absolute inset-0 bg-[url('/images/backgrounds/tower_level_1.png')] bg-cover bg-center opacity-20" />
      
      <div className="z-10 max-w-4xl text-center space-y-8 animate-in fade-in duration-1000">
        <h2 className="text-5xl text-yellow-400 font-pixel mb-8">A QUEST FINAL</h2>
        
        <div className="bg-black/60 p-8 rounded-xl border-4 border-white/20 backdrop-blur-sm space-y-6 text-xl md:text-2xl font-pixel leading-relaxed">
          <p>
            Bravos guerreiros, vocês chegaram à <span className="text-red-400">Torre do Destino</span>.
          </p>
          <p>
            Apenas um de vocês conquistará o <span className="text-yellow-400">Tesouro Supremo</span>.
          </p>
          <p>
            Enfrentem o <span className="text-orange-400">Chão de Lava</span>, o <span className="text-green-400">Ácido Corrosivo</span> e a <span className="text-cyan-400">Ventania Gélida</span>.
          </p>
          <p>
            Que a sorte esteja com vocês!
          </p>
        </div>

        <div className="animate-pulse mt-12">
          <span className="text-white/50 font-pixel text-sm bg-black/30 px-3 py-1 rounded border border-white/20">
            PRESSIONE [ESPAÇO] PARA COMEÇAR ➡️
          </span>
        </div>
      </div>
    </div>
  );
};

// Tela de Introdução (Meet the Champions)
const IntroScreen = () => {
  const { players } = useGame();
  const { playSound } = useSoundEffects();
  const [visibleIndex, setVisibleIndex] = useState(-1);

  // Títulos RPG divertidos baseados no nome
  const getPlayerTitle = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('pâmela') || n.includes('pamela')) return 'A GUERREIRA SOLAR';
    if (n.includes('lucas')) return 'O MAGO DAS TELAS';
    if (n.includes('jordania')) return 'A LADINA SOMBRIA';
    if (n.includes('stefani')) return 'A ARQUEIRA VELOZ';
    if (n.includes('kaique')) return 'O PALADINO JUSTO';
    return 'O AVENTUREIRO';
  };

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

      {/* Container ajustado para melhor distribuição visual */}
      <div className="z-10 w-full px-4 mt-16 flex justify-center">
        {/* max-w-[900px] força a quebra para 3 itens na primeira linha (3 * 200px + gaps) */}
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-12 md:gap-x-16 max-w-[900px]">
          {players.map((p, i) => (
            <div 
              key={p.id} 
              className={cn(
                "flex flex-col items-center transition-all duration-500",
                // Ajuste para forçar quebra de linha elegante se forem 5 jogadores (3 em cima, 2 embaixo)
                // Mas o flex-wrap natural com justify-center já faz isso bem se o gap for adequado.
                // Vamos dar uma margem negativa no topo para a segunda linha se necessário, ou apenas garantir o gap.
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
              <div className="text-yellow-400 font-pixel text-[10px] tracking-widest uppercase mt-1 text-center px-2">
                {getPlayerTitle(p.name)}
              </div>
            </div>
          </div>
        ))}
        </div>
      </div>
    </div>
  );
};

// Fase 1: Chão de Lava (Canvas)
const Phase1Screen = () => {
  const { activePlayers } = useGame();
  const { playSound } = useSoundEffects();
  const [count, setCount] = useState(3);
  const [panicStartTime, setPanicStartTime] = useState<number | undefined>(undefined);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => {
        if (prev > 1) {
          playSound('click');
          return prev - 1;
        }
        if (prev === 1) {
          // Quando o contador chega a 0 (início do pânico)
          setPanicStartTime(Date.now());
          return 0;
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
      panicStartTime={panicStartTime}
      panicDuration={STAGE_DURATIONS.PHASE_1}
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
  const [panicStartTime, setPanicStartTime] = useState<number | undefined>(undefined);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => {
        if (prev > 1) {
          playSound('click');
          return prev - 1;
        }
        if (prev === 1) {
          setPanicStartTime(Date.now());
          playSound('acid');
          return 0;
        }
        return 0;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <GameCanvas 
      players={activePlayers}
      stage="PHASE_2"
      backgroundSrc="/images/backgrounds/tower_level_2.png"
      count={count}
      message={count === 0 ? "ÁCIDO CORROSIVO!" : undefined}
      panicStartTime={panicStartTime}
      panicDuration={STAGE_DURATIONS.PHASE_2}
    />
  );
};

// Fase 3: Gelo (Canvas)
const Phase3Screen = () => {
  const { activePlayers } = useGame();
  const { playSound } = useSoundEffects();
  const [count, setCount] = useState(3);
  const [panicStartTime, setPanicStartTime] = useState<number | undefined>(undefined);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => {
        if (prev > 1) {
          playSound('click');
          return prev - 1;
        }
        if (prev === 1) {
          setPanicStartTime(Date.now());
          playSound('ice');
          return 0;
        }
        return 0;
      });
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
      panicStartTime={panicStartTime}
      panicDuration={STAGE_DURATIONS.PHASE_3}
    />
  );
};

// Fase 4: Final Showdown (Canvas)
const Phase4Screen = () => {
  const { activePlayers } = useGame();
  const { playSound } = useSoundEffects();
  const [count, setCount] = useState(3);
  const [panicStartTime, setPanicStartTime] = useState<number | undefined>(undefined);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => {
        if (prev > 1) {
          playSound('click');
          return prev - 1;
        }
        if (prev === 1) {
          setPanicStartTime(Date.now());
          playSound('duel');
          return 0;
        }
        return 0;
      });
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
      panicStartTime={panicStartTime}
      panicDuration={STAGE_DURATIONS.PHASE_4}
    />
  );
};

// Tela de Vencedor
const WinnerScreen = () => {
  const { winner } = useGame();
  const { playSound } = useSoundEffects();

  useEffect(() => {
    playSound('winner');
  }, []);

  if (!winner) return null;

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden bg-slate-900">
      <div className="absolute inset-0 bg-[url('/images/backgrounds/tower_top.png')] bg-cover bg-center opacity-50" />
      
      {/* Confetes (CSS) */}
      <div className="absolute inset-0 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/confetti.png')] opacity-50 animate-pulse" />

      <div className="z-10 flex flex-col items-center animate-in zoom-in duration-1000 w-full max-w-4xl px-4">
        <h1 className="text-6xl md:text-8xl text-yellow-400 font-pixel drop-shadow-[8px_8px_0_black] mb-16 text-center tracking-wider">
          VENCEDOR!
        </h1>

        <div className="relative mb-12">
          {/* Coroa */}
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 text-7xl animate-bounce z-20 drop-shadow-lg">
            👑
          </div>
          
          {/* Container do Personagem com brilho */}
          <div className="relative">
            <div className="absolute inset-0 bg-yellow-500/20 blur-3xl rounded-full animate-pulse" />
            <QuestCharacter player={winner} className="scale-[3] relative z-10" />
          </div>
        </div>

        <div className="text-center space-y-6 bg-black/60 p-8 rounded-xl border-4 border-yellow-500/50 backdrop-blur-sm w-full max-w-lg mx-auto">
          <h2 className="text-5xl text-white font-pixel drop-shadow-md">{winner.name}</h2>
          <p className="text-2xl text-yellow-300 font-pixel animate-pulse">Conquistou o Tesouro Supremo!</p>
        </div>

        <Button 
          onClick={() => window.location.reload()} 
          className="mt-16 btn-pixel bg-blue-600 hover:bg-blue-500 text-white text-2xl px-10 py-6 shadow-[0_0_20px_rgba(37,99,235,0.5)] transition-transform hover:scale-105"
        >
          JOGAR NOVAMENTE
        </Button>
      </div>
    </div>
  );
};

// Componente Principal
const Home = () => {
  const { currentStage, isLoading, players } = useGame();
  const [assetsLoaded, setAssetsLoaded] = useState(false);

  // Preload de Assets
  useEffect(() => {
    let loadedCount = 0;
    const totalAssets = ASSETS_TO_PRELOAD.length;

    ASSETS_TO_PRELOAD.forEach(src => {
      const img = new Image();
      // Adiciona timestamp para evitar cache
      img.src = `${src}?t=${Date.now()}`;
      img.onload = () => {
        loadedCount++;
        if (loadedCount === totalAssets) {
          setAssetsLoaded(true);
        }
      };
      img.onerror = () => {
        console.error(`Erro ao carregar asset: ${src}`);
        loadedCount++; // Conta mesmo com erro para não travar
        if (loadedCount === totalAssets) {
          setAssetsLoaded(true);
        }
      };
    });
  }, []);

  if (isLoading || !assetsLoaded) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-slate-900 text-white font-pixel">
        CARREGANDO ASSETS...
      </div>
    );
  }

  return (
    <div className="w-full h-screen overflow-hidden bg-slate-950 select-none">
      {currentStage === 'START' && <StartScreen />}
      {currentStage === 'INTRO' && <IntroScreen />}
      {currentStage === 'EXPLANATION' && <QuestExplanationScreen />}
      
      {currentStage === 'BRACKET_1' && <TournamentBracket players={players} currentLevel={1} />}
      {currentStage === 'PHASE_1' && <Phase1Screen />}
      {currentStage === 'TRANSITION_1' && <TransitionScreen stage={1} />}
      
      {currentStage === 'BRACKET_2' && <TournamentBracket players={players} currentLevel={2} />}
      {currentStage === 'PHASE_2' && <Phase2Screen />}
      {currentStage === 'TRANSITION_2' && <TransitionScreen stage={2} />}
      
      {currentStage === 'BRACKET_3' && <TournamentBracket players={players} currentLevel={3} />}
      {currentStage === 'PHASE_3' && <Phase3Screen />}
      {currentStage === 'TRANSITION_3' && <TransitionScreen stage={3} />}
      
      {currentStage === 'BRACKET_4' && <TournamentBracket players={players} currentLevel={4} />}
      {currentStage === 'PHASE_4' && <Phase4Screen />}
      
      {currentStage === 'WINNER' && <WinnerScreen />}
    </div>
  );
};

export default Home;
