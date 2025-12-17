import React, { useRef, useEffect } from 'react';
import { Player } from '@/contexts/GameContext';

interface GameCanvasProps {
  players: Player[];
  stage: 'PHASE_1' | 'PHASE_2' | 'PHASE_3' | 'PHASE_4';
  backgroundSrc: string;
  overlaySrc?: string; // Para efeitos como lava ou neblina
  count?: number; // Contador regressivo
  message?: string; // Mensagem de eliminação ou aviso
  duration?: number; // Duração total da fase em ms
}

// Tipos de Partículas
type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
};

export const GameCanvas: React.FC<GameCanvasProps> = ({ 
  players, 
  stage, 
  backgroundSrc, 
  overlaySrc,
  count,
  message,
  duration
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const frameCountRef = useRef(0);
  const particlesRef = useRef<Particle[]>([]);
  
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

  // Gerar Partículas
  const spawnParticles = (x: number, y: number, type: 'fire' | 'slime' | 'ice' | 'sweat') => {
    const count = 2; // Partículas por frame
    for (let i = 0; i < count; i++) {
      let color = 'white';
      let vy = -2;
      
      if (type === 'fire') {
        color = Math.random() > 0.5 ? '#ff4400' : '#ffcc00';
        vy = -Math.random() * 3 - 1;
      } else if (type === 'slime') {
        color = '#00ff00';
        vy = Math.random() * 2; // Cai pra baixo
      } else if (type === 'ice') {
        color = '#aaddff';
        vy = Math.random() * 1 - 0.5; // Flutua
      } else if (type === 'sweat') {
        color = '#00ccff';
        vy = Math.random() * 2;
      }

      particlesRef.current.push({
        x: x + (Math.random() * 40 - 20),
        y: y,
        vx: (Math.random() * 2 - 1),
        vy: vy,
        life: 1.0,
        color: color,
        size: Math.random() * 4 + 2
      });
    }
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
          const x = spacing * (index + 1);
          const groundY = canvas.height - 150;
          
          const isPanic = count === 0;
          let playerX = x;
          let playerY = groundY;
          let rotation = 0;
          let scaleY = 1;
          let filterColor = '';

          // Lógica de Animação Específica por Fase
          if (isPanic) {
            if (stage === 'PHASE_1') { // LAVA: Pulos frenéticos e vermelhidão
              const jumpSpeed = 0.8;
              const jumpHeight = 40;
              const jump = Math.abs(Math.sin(frameCountRef.current * jumpSpeed)) * jumpHeight;
              playerY = groundY - jump;
              filterColor = 'rgba(255, 50, 0, 0.5)'; // Tint vermelho
              spawnParticles(playerX, playerY + 100, 'fire');
              
              // Alternar pernas (simulado com rotação rápida)
              rotation = Math.sin(frameCountRef.current * 1.5) * 0.1;

            } else if (stage === 'PHASE_2') { // SLIME: Afundando e lento
              const sinkAmount = Math.sin(frameCountRef.current * 0.1) * 10 + 10;
              playerY = groundY + sinkAmount; // Afunda no chão
              scaleY = 0.8 + Math.sin(frameCountRef.current * 0.2) * 0.05; // Esmagado
              filterColor = 'rgba(0, 255, 0, 0.4)'; // Tint verde
              spawnParticles(playerX, playerY + 50, 'slime');

            } else if (stage === 'PHASE_3') { // GELO: Congelado e tremendo
              const shiver = Math.sin(frameCountRef.current * 2.0) * 3;
              playerX = x + shiver;
              filterColor = 'rgba(100, 200, 255, 0.6)'; // Tint azul gelo
              spawnParticles(playerX, playerY, 'ice');
              
            } else if (stage === 'PHASE_4') { // FINAL: Tensão / Suor
              const breathe = Math.sin(frameCountRef.current * 0.1) * 5;
              playerY = groundY - breathe;
              spawnParticles(playerX, playerY, 'sweat');
            }
          } else {
            // Idle Animation (Bounce suave)
            const bounce = Math.sin(frameCountRef.current * 0.1) * 5;
            playerY = groundY - bounce;
          }

          // Desenhar Sombra
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.beginPath();
          ctx.ellipse(playerX, groundY + 60, 30 * scaleY, 10, 0, 0, Math.PI * 2);
          ctx.fill();

          // Desenhar Sprite com Transformações
          const size = 128;
          ctx.save();
          ctx.translate(playerX, playerY);
          ctx.rotate(rotation);
          ctx.scale(1, scaleY);
          
          // Aplicar Tint (se houver)
          if (filterColor) {
            // Desenhar sprite normal primeiro
            ctx.drawImage(spriteImg, -size/2, -size, size, size);
            // Desenhar retângulo colorido por cima com composite 'source-atop' para tingir apenas o sprite
            ctx.globalCompositeOperation = 'source-atop';
            ctx.fillStyle = filterColor;
            ctx.fillRect(-size/2, -size, size, size);
          } else {
            ctx.drawImage(spriteImg, -size/2, -size, size, size);
          }
          
          ctx.restore();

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

      // 3. Renderizar Partículas
      particlesRef.current.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
        
        if (p.life > 0) {
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1.0;
        } else {
          particlesRef.current.splice(i, 1);
        }
      });

      // 4. Renderizar Overlay (Lava, Neblina)
      if (overlaySrc) {
        const overlayImg = loadImage(overlaySrc);
        if (overlayImg.complete) {
           ctx.drawImage(overlayImg, 0, canvas.height - 200, canvas.width, 200);
        }
      }

      // 5. Renderizar UI (Contador / Mensagem)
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

      // 6. Renderizar Barra de Progresso (Se houver duração e contador)
      if (duration && count !== undefined && count > 0) {
        const barWidth = canvas.width * 0.6;
        const barHeight = 20;
        const barX = (canvas.width - barWidth) / 2;
        const barY = 50;
        
        // Fundo da barra
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barWidth, barHeight);

        // Progresso
        // count é em segundos, duration é em ms
        // Assumindo que count é atualizado a cada segundo, mas para suavidade ideal precisaríamos do tempo real
        // Como count é inteiro, a barra vai pular. Para suavizar, precisaríamos passar o tempo decorrido exato.
        // Por enquanto, vamos usar o count relativo à duração total aproximada (duration / 1000)
        
        const totalSeconds = duration / 1000;
        const progress = count / totalSeconds;
        
        // Cor da barra muda com o tempo (Verde -> Amarelo -> Vermelho)
        let barColor = '#00ff00';
        if (progress < 0.3) barColor = '#ff0000';
        else if (progress < 0.6) barColor = '#ffff00';

        ctx.fillStyle = barColor;
        ctx.fillRect(barX + 2, barY + 2, (barWidth - 4) * progress, barHeight - 4);
      }

      requestRef.current = requestAnimationFrame(render);
    };

    requestRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [players, stage, backgroundSrc, overlaySrc, count, message, duration]);

  return <canvas ref={canvasRef} className="absolute inset-0 z-10" />;
};
