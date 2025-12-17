import React, { useRef, useEffect } from 'react';
import { Player } from '@/contexts/GameContext';

interface GameCanvasProps {
  players: Player[];
  stage: 'PHASE_1' | 'PHASE_2' | 'PHASE_3' | 'PHASE_4';
  backgroundSrc: string;
  overlaySrc?: string; // Para efeitos como lava ou neblina
  count?: number; // Contador regressivo
  message?: string; // Mensagem de eliminação ou aviso
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ 
  players, 
  stage, 
  backgroundSrc, 
  overlaySrc,
  count,
  message 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0); // Inicializado com 0
  const frameCountRef = useRef(0);
  
  // Cache de imagens
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});

  // Carregar imagem auxiliar
  const loadImage = (src: string) => {
    if (imagesRef.current[src]) return imagesRef.current[src];
    const img = new Image();
    img.src = src;
    imagesRef.current[src] = img;
    return img;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Ajustar tamanho do canvas para tela cheia
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const render = () => {
      frameCountRef.current++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Renderizar Background
      const bgImg = loadImage(backgroundSrc);
      if (bgImg.complete) {
        // Draw cover
        const scale = Math.max(canvas.width / bgImg.width, canvas.height / bgImg.height);
        const x = (canvas.width / 2) - (bgImg.width / 2) * scale;
        const y = (canvas.height / 2) - (bgImg.height / 2) * scale;
        ctx.drawImage(bgImg, x, y, bgImg.width * scale, bgImg.height * scale);
      }

      // 2. Renderizar Jogadores
      const totalPlayers = players.length;
      const spacing = canvas.width / (totalPlayers + 1);

      players.forEach((player, index) => {
        const spriteImg = loadImage(player.sprite);
        
        if (spriteImg.complete) {
          // Posição X baseada no índice
          const x = spacing * (index + 1);
          // Posição Y fixa no chão (ajustável por fase)
          const groundY = canvas.height - 150;
          
          // Animação de "bounce" (Idle) ou "Panic" (Ação)
          const isPanic = count === 0;
          
          // Pulo: Mais rápido e alto no pânico
          const bounceSpeed = isPanic ? 0.5 : 0.1;
          const bounceHeight = isPanic ? 15 : 5;
          const bounce = Math.sin(frameCountRef.current * bounceSpeed) * bounceHeight;
          
          // Tremor lateral (Jitter) no pânico, em vez de correr para fora da tela
          const jitter = isPanic ? (Math.sin(frameCountRef.current * 0.8) * 5) : 0;
          
          const playerX = x + jitter;
          const playerY = groundY - bounce; // Subtrair para pular para cima (Y cresce para baixo)

          // Desenhar Sombra
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.beginPath();
          ctx.ellipse(playerX, groundY + 60, 30, 10, 0, 0, Math.PI * 2);
          ctx.fill();

          // Desenhar Sprite (Centralizado)
          const size = 128; // Tamanho base do sprite
          ctx.drawImage(spriteImg, playerX - size/2, playerY - size, size, size);

          // Desenhar Nome
          ctx.font = '16px "Press Start 2P"';
          ctx.fillStyle = 'white';
          ctx.textAlign = 'center';
          ctx.strokeStyle = 'black';
          ctx.lineWidth = 3;
          ctx.strokeText(player.name, playerX, playerY - size - 10);
          ctx.fillText(player.name, playerX, playerY - size - 10);
        }
      });

      // 3. Renderizar Overlay (Lava, Neblina)
      if (overlaySrc) {
        const overlayImg = loadImage(overlaySrc);
        if (overlayImg.complete) {
           ctx.drawImage(overlayImg, 0, canvas.height - 200, canvas.width, 200);
        }
      }

      // 4. Renderizar UI (Contador / Mensagem)
      if (count !== undefined && count > 0) {
        ctx.save();
        ctx.font = '150px "Press Start 2P"';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'black';
        ctx.shadowBlur = 20;
        ctx.lineWidth = 8;
        ctx.strokeText(count.toString(), canvas.width / 2, canvas.height / 2);
        ctx.fillText(count.toString(), canvas.width / 2, canvas.height / 2);
        ctx.restore();
      }

      if (message) {
        ctx.save();
        ctx.font = '40px "Press Start 2P"';
        ctx.fillStyle = '#ff4444';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'black';
        ctx.shadowBlur = 10;
        ctx.strokeText(message, canvas.width / 2, 150);
        ctx.fillText(message, canvas.width / 2, 150);
        ctx.restore();
      }

      requestRef.current = requestAnimationFrame(render);
    };

    requestRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [players, stage, backgroundSrc, overlaySrc, count, message]);

  return <canvas ref={canvasRef} className="absolute inset-0 z-10" />;
};
