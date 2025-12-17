import { useEffect, useRef } from 'react';
import { useGame } from '@/contexts/GameContext';

export const BackgroundMusic = () => {
  const { currentStage, isMuted } = useGame();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) return;

    // Tocar música durante as fases de ação e introdução
    const activeStages = ['INTRO', 'PHASE_1', 'PHASE_2', 'PHASE_3'];
    const shouldPlay = !isMuted && activeStages.includes(currentStage);

    if (shouldPlay) {
      if (audioRef.current.paused) {
        audioRef.current.volume = 0.3;
        audioRef.current.play().catch(e => console.log("Music play error:", e));
      }
    } else {
      if (!audioRef.current.paused) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    }
  }, [currentStage, isMuted]);

  // Usar música de aventura leve
  return <audio ref={audioRef} loop src="/sounds/music_competition.wav" />;
};
