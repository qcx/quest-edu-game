import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';

// Tipos
export type Player = {
  id: number;
  name: string;
  avatar: string;
  sprite: string; // Novo: sprite específico do jogador
  isEliminated: boolean;
  eliminationStage?: number; // 1, 2, 3 (onde 3 é a final)
  eliminationGag?: string; // 'trip', 'slime', 'chicken', 'mimic', etc.
};

export type GameStage = 'START' | 'INTRO' | 'PHASE_1' | 'TRANSITION_1' | 'PHASE_2' | 'TRANSITION_2' | 'PHASE_3' | 'WINNER';

interface GameContextType {
  players: Player[];
  activePlayers: Player[];
  currentStage: GameStage;
  winner: Player | null;
  eliminatedPlayer: Player | null; // Jogador eliminado na fase ATUAL
  isMuted: boolean;
  toggleMute: () => void;
  startGame: () => void;
  resetGame: () => void;
  isLoading: boolean;
  autoPlay: boolean;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

// Configuração das Fases (Duração em ms)
const STAGE_DURATIONS = {
  START: 0, // Manual start
  INTRO: 8000, // Aumentado para dar tempo de ver os campeões
  PHASE_1: 8000,
  TRANSITION_1: 4000,
  PHASE_2: 8000,
  TRANSITION_2: 4000,
  PHASE_3: 10000,
  WINNER: 15000 // Loop
};

const ELIMINATION_GAGS = ['trip', 'slime', 'chicken', 'mimic', 'abduction', 'sleep', 'wind', 'banana', 'ice', 'wall'];

// Mapeamento de Sprites por Nome (Normalizado)
const PLAYER_SPRITES: Record<string, string> = {
  'lucas': '/images/sprites/hero_lucas.png',
  'pamela': '/images/sprites/hero_pamela.png',
  'pâmela': '/images/sprites/hero_pamela.png',
  'jordania': '/images/sprites/hero_jordania.png',
  'stefani': '/images/sprites/hero_stefani.png',
  'kaique': '/images/sprites/hero_kaique.png'
};

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentStage, setCurrentStage] = useState<GameStage>('START');
  const [winner, setWinner] = useState<Player | null>(null);
  const [eliminatedPlayer, setEliminatedPlayer] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const toggleMute = () => setIsMuted(prev => !prev);

  // Carregar jogadores e atribuir sprites específicos
  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const response = await fetch('/players.json');
        const data = await response.json();
        
        const playersWithStatus = data.players.map((p: any) => {
          const normalizedName = p.name.toLowerCase();
          // Fallback para Lucas se não encontrar sprite específico
          const sprite = PLAYER_SPRITES[normalizedName] || '/images/sprites/hero_lucas.png';
          
          return {
            ...p,
            isEliminated: false,
            sprite: sprite
          };
        });
        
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

  // Lógica de Sorteio Antecipado (Scripted Fate)
  const scriptGameOutcome = (currentPlayers: Player[]) => {
    // 1. Escolher Vencedor
    const shuffled = [...currentPlayers].sort(() => Math.random() - 0.5);
    const winner = shuffled[0];
    const losers = shuffled.slice(1);

    // 2. Definir Ordem de Eliminação (Quem sai na Fase 1, Fase 2, Fase 3)
    // Fase 1: Elimina 1 (restam 4) -> Se tivermos 5 jogadores
    // Fase 2: Elimina 1 (restam 3)
    // Fase 3: Elimina 2 (resta 1 - Vencedor)
    
    // Atribuir metadados de eliminação
    const scriptedPlayers = currentPlayers.map(p => {
      if (p.id === winner.id) {
        return { ...p, isEliminated: false };
      }
      
      const loserIndex = losers.findIndex(l => l.id === p.id);
      let stage = 1;
      if (loserIndex === 0) stage = 1; // Primeiro a sair
      else if (loserIndex === 1) stage = 2; // Segundo a sair
      else stage = 3; // Sai na final (pode ter mais de um se tiver muitos jogadores)

      return {
        ...p,
        isEliminated: false, // Começa vivo
        eliminationStage: stage,
        eliminationGag: ELIMINATION_GAGS[Math.floor(Math.random() * ELIMINATION_GAGS.length)]
      };
    });

    setPlayers(scriptedPlayers);
    setWinner(winner);
  };

  const startGame = () => {
    if (players.length < 2) return;
    
    scriptGameOutcome(players);
    setCurrentStage('INTRO');
    setAutoPlay(true);
    setEliminatedPlayer(null);
  };

  const resetGame = () => {
    setCurrentStage('START');
    setWinner(null);
    setEliminatedPlayer(null);
    setAutoPlay(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    
    // Resetar status visual
    setPlayers(prev => prev.map(p => ({ ...p, isEliminated: false })));
  };

  // Sequenciador Automático de Fases
  useEffect(() => {
    if (!autoPlay) return;

    const advance = () => {
      setCurrentStage(prev => {
        switch (prev) {
          case 'INTRO': return 'PHASE_1';
          case 'PHASE_1': return 'TRANSITION_1';
          case 'TRANSITION_1': return 'PHASE_2';
          case 'PHASE_2': return 'TRANSITION_2';
          case 'TRANSITION_2': return 'PHASE_3';
          case 'PHASE_3': return 'WINNER';
          case 'WINNER': return 'WINNER'; // Fica no loop
          default: return 'START';
        }
      });
    };

    const duration = STAGE_DURATIONS[currentStage];
    if (duration > 0 && currentStage !== 'WINNER') {
      timerRef.current = setTimeout(advance, duration);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentStage, autoPlay]);

  // Efeitos colaterais de mudança de fase (Eliminações)
  useEffect(() => {
    if (currentStage === 'TRANSITION_1') {
      // Eliminar quem estava marcado para sair na fase 1
      const victim = players.find(p => p.eliminationStage === 1);
      if (victim) {
        setEliminatedPlayer(victim);
        setPlayers(prev => prev.map(p => p.id === victim.id ? { ...p, isEliminated: true } : p));
      }
    }
    else if (currentStage === 'TRANSITION_2') {
      // Eliminar quem estava marcado para sair na fase 2
      const victim = players.find(p => p.eliminationStage === 2);
      if (victim) {
        setEliminatedPlayer(victim);
        setPlayers(prev => prev.map(p => p.id === victim.id ? { ...p, isEliminated: true } : p));
      }
    }
    else if (currentStage === 'WINNER') {
      // Eliminar restantes (Fase 3)
      const victims = players.filter(p => p.eliminationStage === 3);
      if (victims.length > 0) {
        setEliminatedPlayer(victims[0]); // Apenas para mostrar o último eliminado se quiser
        setPlayers(prev => prev.map(p => p.eliminationStage === 3 ? { ...p, isEliminated: true } : p));
      }
    }
  }, [currentStage]); // Dependência apenas do estágio para evitar loops

  return (
    <GameContext.Provider value={{
      players,
      activePlayers,
      currentStage,
      winner,
      eliminatedPlayer,
      isMuted,
      toggleMute,
      startGame,
      resetGame,
      isLoading,
      autoPlay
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
