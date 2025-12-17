import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGame } from '@/contexts/GameContext';

interface GameLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export const GameLayout = ({ children, title }: GameLayoutProps) => {
  const { isMuted, toggleMute } = useGame();

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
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
