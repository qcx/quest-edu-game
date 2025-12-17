import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';

// Tipos
export type Player = {
  id: number;
  name: string;
  avatar: string;
  sprite: string;
  isEliminated: boolean;
  eliminationStage?: number; // 1, 2, 3, 4 (onde 4 é a final)
  eliminationGag?: string;
};

export type GameStage = 
  | 'START' 
  | 'INTRO' 
  | 'EXPLANATION'
  | 'BRACKET_1' // Show Level 1
  | 'PHASE_1' | 'TRANSITION_1' 
  | 'BRACKET_2' // Show Level 2
  | 'PHASE_2' | 'TRANSITION_2' 
  | 'BRACKET_3' // Show Level 3
  | 'PHASE_3' | 'TRANSITION_3' 
  | 'BRACKET_4' // Show Final Level
  | 'PHASE_4' // Final Showdown (1v1)
  | 'WINNER';

interface GameContextType {
  players: Player[];
  activePlayers: Player[];
  currentStage: GameStage;
  winner: Player | null;
  eliminatedPlayer: Player | null;
  isMuted: boolean;
  toggleMute: () => void;
  startGame: () => void;
  resetGame: () => void;
  nextStage: () => void;
  isLoading: boolean;
  autoPlay: boolean;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

// Configuração das Fases (Duração em ms)
// 0 = Manual (Espera Espaço/Enter)
// >0 = Automático (Avança após X ms)
export const STAGE_DURATIONS: Record<GameStage, number> = {
  START: 0,
  INTRO: 0, // Manual
  EXPLANATION: 0, // Manual
  BRACKET_1: 0, // Manual (Show start state)
  PHASE_1: 8000, // Auto (Lava)
  TRANSITION_1: 0, // Manual (Elimination)
  BRACKET_2: 0, // Manual (Show progress)
  PHASE_2: 8000, // Auto (Slime)
  TRANSITION_2: 0, // Manual (Elimination)
  BRACKET_3: 0, // Manual (Show progress)
  PHASE_3: 8000, // Auto (Ice Bridge)
  TRANSITION_3: 0, // Manual (Elimination)
  BRACKET_4: 0, // Manual (Show Finalists)
  PHASE_4: 10000, // Auto (Final Showdown)
  WINNER: 0 // Manual (Fim)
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

  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const response = await fetch('/players.json');
        const data = await response.json();
        
        const playersWithStatus = data.players.map((p: any) => {
          const normalizedName = p.name.toLowerCase();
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
    const shuffled = [...currentPlayers].sort(() => Math.random() - 0.5);
    const winner = shuffled[0];
    const losers = shuffled.slice(1);

    const totalLosers = losers.length;
    
    const scriptedPlayers = currentPlayers.map(p => {
      if (p.id === winner.id) {
        return { ...p, isEliminated: false };
      }
      
      const loserIndex = losers.findIndex(l => l.id === p.id);
      let stage = 1;

      if (totalLosers >= 4) {
        if (loserIndex === 0) stage = 1;
        else if (loserIndex === 1) stage = 2;
        else if (loserIndex === 2) stage = 3;
        else stage = 4;
      } else {
        stage = (loserIndex % 3) + 1;
        if (stage === 4) stage = 3;
      }

      if (loserIndex === totalLosers - 1) {
        stage = 4;
      }

      return {
        ...p,
        isEliminated: false,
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
    setPlayers(prev => prev.map(p => ({ ...p, isEliminated: false })));
  };

  // Avançar Fase Manualmente
  const advanceStage = () => {
    setCurrentStage(prev => {
      switch (prev) {
        case 'INTRO': return 'EXPLANATION';
        case 'EXPLANATION': return 'BRACKET_1'; // Intro -> Explicação -> Bracket 1
        case 'BRACKET_1': return 'PHASE_1';
        case 'PHASE_1': return 'TRANSITION_1';
        case 'TRANSITION_1': return 'BRACKET_2'; // Elimination -> Bracket 2
        case 'BRACKET_2': return 'PHASE_2';
        case 'PHASE_2': return 'TRANSITION_2';
        case 'TRANSITION_2': return 'BRACKET_3'; // Elimination -> Bracket 3
        case 'BRACKET_3': return 'PHASE_3';
        case 'PHASE_3': return 'TRANSITION_3';
        case 'TRANSITION_3': return 'BRACKET_4'; // Elimination -> Bracket 4 (Finalists)
        case 'BRACKET_4': return 'PHASE_4';
        case 'PHASE_4': return 'WINNER';
        case 'WINNER': return 'WINNER';
        default: return 'START';
      }
    });
  };

  // Efeito para Avanço Automático
  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (!autoPlay) return;

    const duration = STAGE_DURATIONS[currentStage];
    
    if (duration > 0) {
      timerRef.current = setTimeout(() => {
        advanceStage();
      }, duration);
    }
  }, [currentStage, autoPlay]);

  // Listener de Teclado para Avançar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (currentStage === 'START') return;
      
      const isManualStage = STAGE_DURATIONS[currentStage] === 0;

      if (isManualStage && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        advanceStage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStage]);

  // Efeito para processar eliminações
  useEffect(() => {
    if (currentStage.startsWith('TRANSITION')) {
      const stageNum = parseInt(currentStage.split('_')[1]);
      const victims = players.filter(p => p.eliminationStage === stageNum && !p.isEliminated);
      
      if (victims.length > 0) {
        setEliminatedPlayer(victims[0]);
        setPlayers(prev => prev.map(p => {
          if (p.eliminationStage === stageNum) {
            return { ...p, isEliminated: true };
          }
          return p;
        }));
      }
    } else if (currentStage === 'WINNER') {
      const finalLoser = players.find(p => p.eliminationStage === 4 && !p.isEliminated);
      if (finalLoser) {
        setPlayers(prev => prev.map(p => p.id === finalLoser.id ? { ...p, isEliminated: true } : p));
      }
    }
  }, [currentStage]);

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
      nextStage: advanceStage,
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
