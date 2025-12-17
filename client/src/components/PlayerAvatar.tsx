import React from 'react';
import { cn } from '@/lib/utils';

interface PlayerAvatarProps {
  name: string;
  image: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isEliminated?: boolean;
  className?: string;
}

export const PlayerAvatar = ({ name, image, size = 'md', isEliminated = false, className }: PlayerAvatarProps) => {
  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
    xl: 'w-48 h-48'
  };

  return (
    <div className={cn("flex flex-col items-center gap-2 transition-all duration-300", className)}>
      <div className={cn(
        "relative border-4 border-white bg-card overflow-hidden shadow-[4px_4px_0_rgba(0,0,0,0.5)]",
        sizeClasses[size],
        isEliminated ? "grayscale opacity-50" : "hover:scale-105"
      )}>
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover pixelated"
        />
        {isEliminated && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <span className="text-red-500 text-4xl font-bold drop-shadow-[2px_2px_0_black]">X</span>
          </div>
        )}
      </div>
      <span className={cn(
        "font-bold text-white bg-black/50 px-2 py-1 rounded-none backdrop-blur-sm",
        size === 'sm' ? 'text-xs' : 'text-sm',
        isEliminated && "line-through text-gray-400"
      )}>
        {name}
      </span>
    </div>
  );
};
