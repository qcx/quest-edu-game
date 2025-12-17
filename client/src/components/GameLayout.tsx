import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GameLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export const GameLayout = ({ children, title }: GameLayoutProps) => {
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const playAudio = () => {
      if (audioRef.current && audioRef.current.paused) {
        audioRef.current.volume = 0.3;
        audioRef.current.play().catch(e => console.log("Play error:", e));
      }
    };

    // Tentar autoplay inicial
    playAudio();

    // Adicionar listener para iniciar áudio na primeira interação se o autoplay falhar
    const handleInteraction = () => {
      playAudio();
      // Remover listeners após a primeira interação bem-sucedida
      if (audioRef.current && !audioRef.current.paused) {
        document.removeEventListener('click', handleInteraction);
        document.removeEventListener('keydown', handleInteraction);
      }
    };

    document.addEventListener('click', handleInteraction);
    document.addEventListener('keydown', handleInteraction);

    return () => {
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
    };
  }, []);

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
      if (!isMuted) {
        audioRef.current.play().catch(e => console.log("Play error:", e));
      }
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <audio ref={audioRef} loop src="/sounds/beach_soundtrack.mp3" />
      
      <div className="absolute top-4 right-4 z-50">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleMute}
          className="text-white hover:bg-white/20"
        >
          {isMuted ? <VolumeX className="h-8 w-8" /> : <Volume2 className="h-8 w-8" />}
        </Button>
      </div>
      {/* Overlay para melhorar contraste se necessário */}
      <div className="absolute inset-0 bg-black/30 pointer-events-none z-0"></div>
      
      <div className="relative z-10 w-full max-w-6xl flex flex-col items-center">
        {title && (
          <h1 className="text-4xl md:text-6xl text-white mb-8 text-center drop-shadow-[4px_4px_0_rgba(0,0,0,1)] animate-pulse">
            {title}
          </h1>
        )}
        
        <div className="w-full">
          {children}
        </div>
      </div>
    </div>
  );
};
