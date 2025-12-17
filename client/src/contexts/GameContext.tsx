import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Tipos
export type Player = {
  id: number;
  name: string;
  avatar: string;
  isEliminated: boolean;
  performance?: number; // 0 a 100, onde 0 é eliminado
};

export type GameStage = 'START' | 'PLAYERS_INTRO' | 'MINIGAME_ANNOUNCE' | 'MINIGAME_PLAY' | 'ELIMINATION_SUSPENSE' | 'ELIMINATION_REVEAL' | 'WINNER';

export type Minigame = {
  id: string;
  name: string;
  description: string;
  image: string;
};

interface GameContextType {
  players: Player[];
  activePlayers: Player[];
  currentStage: GameStage;
  currentMinigame: Minigame | null;
  eliminatedPlayer: Player | null;
  winner: Player | null;
  isMuted: boolean;
  toggleMute: () => void;
  startGame: () => void;
  nextStage: () => void;
  resetGame: () => void;
  isLoading: boolean;
  updatePlayerPerformance: (playerId: number, performance: number) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const MINIGAMES: Minigame[] = [
  {
    id: 'coconut_lift',
    name: 'Levantamento de Coco',
    description: 'Quem aguenta mais peso tropical?',
    image: '/images/minigame_coconut_lift.png'
  },
  {
    id: 'sand_run',
    name: 'Corrida na Areia',
    description: 'Pernas pra que te quero!',
    image: '/images/minigame_sand_run.png'
  },
  {
    id: 'beach_flex',
    name: 'Flexão Praiana',
    description: 'Fortalecendo o core para o verão!',
    image: '/images/minigame_coconut_lift.png' // Reusing for now
  },
  {
    id: 'tug_of_war',
    name: 'Cabo de Guerra',
    description: 'Força bruta na areia!',
    image: '/images/minigame_sand_run.png' // Reusing for now
  }
];

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentStage, setCurrentStage] = useState<GameStage>('START');
  const [currentMinigame, setCurrentMinigame] = useState<Minigame | null>(null);
  const [eliminatedPlayer, setEliminatedPlayer] = useState<Player | null>(null);
  const [winner, setWinner] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  const toggleMute = () => setIsMuted(prev => !prev);

  const updatePlayerPerformance = (playerId: number, performance: number) => {
    setPlayers(prev => prev.map(p => 
      p.id === playerId ? { ...p, performance } : p
    ));
  };

  // Carregar jogadores do JSON
  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const response = await fetch('/players.json');
        const data = await response.json();
        const playersWithStatus = data.players.map((p: any) => ({ ...p, isEliminated: false }));
        setPlayers(playersWithStatus);
      } catch (error) {
        console.error("Erro ao carregar jogadores:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPlayers();
  }, []);

  const activePlayers = players.filter(p => !p.isEliminated);

  const startGame = () => {
    // Resetar status de eliminação
    const resetPlayers = players.map(p => ({ ...p, isEliminated: false }));
    setPlayers(resetPlayers);
    setWinner(null);
    setEliminatedPlayer(null);
    setCurrentStage('PLAYERS_INTRO');
  };

  const pickRandomMinigame = () => {
    const randomIndex = Math.floor(Math.random() * MINIGAMES.length);
    setCurrentMinigame(MINIGAMES[randomIndex]);
  };

  const eliminateLowestPerformancePlayer = () => {
    if (activePlayers.length <= 1) return;

    // Encontrar jogador com menor performance
    // Se performance não estiver definida, fallback para aleatório (mas idealmente deve ser setada no minigame)
    let playerToEliminate = activePlayers[0];
    let minPerformance = 101;

    activePlayers.forEach(p => {
      const perf = p.performance !== undefined ? p.performance : Math.random() * 100;
      if (perf < minPerformance) {
        minPerformance = perf;
        playerToEliminate = p;
      }
    });
    
    setEliminatedPlayer(playerToEliminate);
    
    // Atualizar lista de jogadores
    setPlayers(prev => prev.map(p => 
      p.id === playerToEliminate.id ? { ...p, isEliminated: true } : p
    ));
  };

  const nextStage = () => {
    switch (currentStage) {
      case 'START':
        startGame();
        break;
      case 'PLAYERS_INTRO':
        pickRandomMinigame();
        setCurrentStage('MINIGAME_ANNOUNCE');
        break;
      case 'MINIGAME_ANNOUNCE':
        setCurrentStage('MINIGAME_PLAY');
        break;
      case 'MINIGAME_PLAY':
        setCurrentStage('ELIMINATION_SUSPENSE');
        break;
      case 'ELIMINATION_SUSPENSE':
        eliminateLowestPerformancePlayer();
        setCurrentStage('ELIMINATION_REVEAL');
        break;
      case 'ELIMINATION_REVEAL':
        // Verificar se temos um vencedor
        const remaining = players.filter(p => !p.isEliminated && p.id !== eliminatedPlayer?.id); // Check against current state logic
        // Nota: activePlayers é derivado do state, então na próxima renderização estará atualizado.
        // Mas aqui precisamos saber quantos SOBRARAM após a eliminação que acabamos de fazer.
        // O setPlayers é assíncrono, então activePlayers ainda não atualizou aqui dentro.
        // Vamos usar a lógica: se tínhamos N ativos, e eliminamos 1, agora temos N-1.
        
        if (activePlayers.length - 1 <= 1) {
          // Encontrar o vencedor (o único que não foi eliminado e não é o eliminado atual)
          const winnerPlayer = players.find(p => !p.isEliminated && p.id !== eliminatedPlayer?.id);
          setWinner(winnerPlayer || null);
          setCurrentStage('WINNER');
        } else {
          // Nova rodada
          pickRandomMinigame();
          setCurrentStage('MINIGAME_ANNOUNCE');
        }
        break;
      case 'WINNER':
        setCurrentStage('START');
        break;
    }
  };

  const resetGame = () => {
    setCurrentStage('START');
    setWinner(null);
    setEliminatedPlayer(null);
    setPlayers(prev => prev.map(p => ({ ...p, isEliminated: false })));
  };

  return (
    <GameContext.Provider value={{
      players,
      activePlayers,
      currentStage,
      currentMinigame,
      eliminatedPlayer,
      winner,
      isMuted,
      toggleMute,
      startGame,
      nextStage,
      resetGame,
      isLoading,
      updatePlayerPerformance
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
