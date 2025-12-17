import React from 'react';

interface GameLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export const GameLayout = ({ children, title }: GameLayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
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
