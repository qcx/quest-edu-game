import { useEffect, useRef } from 'react';
import { useGame } from '@/contexts/GameContext';

export const BackgroundMusic = () => {
  const { currentStage, isMuted } = useGame();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) return;

    // Tocar música APENAS durante a fase de competição ativa
    const shouldPlay = !isMuted && currentStage === 'MINIGAME_PLAY';

    if (shouldPlay) {
      if (audioRef.current.paused) {
        audioRef.current.volume = 0.4;
        audioRef.current.play().catch(e => console.log("Music play error:", e));
      }
    } else {
      if (!audioRef.current.paused) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    }
  }, [currentStage, isMuted]);

  // Usar a nova música de competição (loop tenso/rápido)
  return <audio ref={audioRef} loop src="/sounds/music_competition.wav" />;
};
