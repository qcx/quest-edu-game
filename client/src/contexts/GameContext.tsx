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
  | 'PHASE_1' | 'TRANSITION_1' 
  | 'PHASE_2' | 'TRANSITION_2' 
  | 'PHASE_3' | 'TRANSITION_3' 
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
  nextStage: () => void; // Adicionado para controle manual explícito
  isLoading: boolean;
  autoPlay: boolean;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

// Configuração das Fases (Duração em ms)
const STAGE_DURATIONS = {
  START: 0,
  INTRO: 0, // Manual
  PHASE_1: 8000, // Auto (Lava)
  TRANSITION_1: 0, // Manual
  PHASE_2: 8000, // Auto (Slime)
  TRANSITION_2: 0, // Manual
  PHASE_3: 8000, // Auto (Ice Bridge)
  TRANSITION_3: 0, // Manual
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
    // 1. Escolher Vencedor
    const shuffled = [...currentPlayers].sort(() => Math.random() - 0.5);
    const winner = shuffled[0];
    const losers = shuffled.slice(1); // Todos os outros perdem

    // 2. Definir Ordem de Eliminação para garantir Final 1v1
    // Total Players: 5
    // Phase 1: Elimina 1 (Restam 4)
    // Phase 2: Elimina 1 (Restam 3)
    // Phase 3: Elimina 1 (Restam 2) -> FINAL 1v1
    // Phase 4 (Final): Elimina 1 (Resta 1 - Vencedor)

    // Se tivermos mais ou menos jogadores, precisamos ajustar dinamicamente
    // Vamos distribuir as eliminações para que sobrem exatamente 2 na Phase 4
    
    const totalLosers = losers.length;
    // Precisamos eliminar (totalPlayers - 2) antes da fase 4
    // Se tivermos 5 jogadores, precisamos eliminar 3 antes da fase 4.
    // Distribuição ideal: 1 na Fase 1, 1 na Fase 2, 1 na Fase 3.
    
    const scriptedPlayers = currentPlayers.map(p => {
      if (p.id === winner.id) {
        return { ...p, isEliminated: false };
      }
      
      const loserIndex = losers.findIndex(l => l.id === p.id);
      let stage = 1;

      // Lógica de distribuição para 5 jogadores (padrão)
      if (totalLosers >= 4) { // 5 jogadores no total
        if (loserIndex === 0) stage = 1;
        else if (loserIndex === 1) stage = 2;
        else if (loserIndex === 2) stage = 3;
        else stage = 4; // Perde na final
      } else {
        // Fallback simples para menos jogadores
        stage = (loserIndex % 3) + 1;
        if (stage === 4) stage = 3; // Cap no 3 se não for final
      }

      // O último perdedor SEMPRE deve ser na fase 4 (Final)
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
        case 'INTRO': return 'PHASE_1';
        case 'PHASE_1': return 'TRANSITION_1';
        case 'TRANSITION_1': return 'PHASE_2';
        case 'PHASE_2': return 'TRANSITION_2';
        case 'TRANSITION_2': return 'PHASE_3';
        case 'PHASE_3': return 'TRANSITION_3';
        case 'TRANSITION_3': return 'PHASE_4'; // Final Showdown
        case 'PHASE_4': return 'WINNER';
        case 'WINNER': return 'WINNER';
        default: return 'START';
      }
    });
  };

  // Efeito para Avanço Automático (Apenas nas fases de jogo)
  useEffect(() => {
    if (!autoPlay) return;

    const duration = STAGE_DURATIONS[currentStage];
    
    // Se a duração for > 0, avança automaticamente
    if (duration > 0) {
      timerRef.current = setTimeout(() => {
        advanceStage();
      }, duration);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentStage, autoPlay]);

  // Listener de Teclado para Avançar (Apenas nas fases manuais)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (currentStage === 'START') return; // Na tela inicial, só o botão inicia
      
      // Só permite avançar manualmente se a duração for 0 (fase manual)
      // OU se for uma fase automática que o usuário quer pular (opcional, mas seguro manter)
      // Para seguir estritamente o pedido: Manual APENAS nas transições de eliminação
      
      const isManualStage = STAGE_DURATIONS[currentStage] === 0;

      if (isManualStage && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        advanceStage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStage]);

  // Efeito para processar eliminações quando a fase muda
  useEffect(() => {
    if (currentStage.startsWith('TRANSITION')) {
      // Extrair o número da fase da string (TRANSITION_1 -> 1)
      const stageNum = parseInt(currentStage.split('_')[1]);
      
      const victims = players.filter(p => p.eliminationStage === stageNum && !p.isEliminated);
      
      if (victims.length > 0) {
        // Se houver múltiplos eliminados na mesma fase, pegamos o primeiro para exibir
        // (Numa versão futura, poderíamos mostrar todos)
        setEliminatedPlayer(victims[0]);
        
        setPlayers(prev => prev.map(p => {
          if (p.eliminationStage === stageNum) {
            return { ...p, isEliminated: true };
          }
          return p;
        }));
      }
    } else if (currentStage === 'WINNER') {
      // Eliminar o perdedor da final (Fase 4)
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
      nextStage: advanceStage, // Expor a função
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
