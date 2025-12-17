import { useEffect, useRef } from 'react';
import { useGame } from '@/contexts/GameContext';

export const BackgroundMusic = () => {
  const { currentStage, isMuted } = useGame();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) return;

    // Tocar música apenas durante as fases de jogo ativo (não no início ou fim)
    const shouldPlay = 
      !isMuted && 
      currentStage !== 'START' && 
      currentStage !== 'WINNER';

    if (shouldPlay) {
      if (audioRef.current.paused) {
        audioRef.current.volume = 0.3;
        audioRef.current.play().catch(e => console.log("Music play error:", e));
      }
    } else {
      if (!audioRef.current.paused) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0; // Reiniciar música quando parar
      }
    }
  }, [currentStage, isMuted]);

  return <audio ref={audioRef} loop src="/sounds/beach_soundtrack.wav" />;
};
