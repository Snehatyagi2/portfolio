import React, { useEffect, useRef } from 'react';

export type CloneStatus = 'WAKING' | 'SPEAKING' | 'LISTENING' | 'THINKING' | 'IDLE';

interface CloneWebGLSceneProps {
  status: CloneStatus;
  className?: string;
}

/**
 * Clean, calm deep-obsidian starfield backdrop with a minimal drifting lower wave.
 * No cursor trails or distracting fluid animations.
 */
export const CloneWebGLScene: React.FC<CloneWebGLSceneProps> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 1;
    let height = 1;
    let animId = 0;
    let time = 0;

    const stars = Array.from({ length: 180 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.15 + 0.25,
      alpha: Math.random() * 0.48 + 0.12,
      speedY: Math.random() * 0.00018 + 0.00004,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(1, parent.clientWidth);
      height = Math.max(1, parent.clientHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      // Pure deep matte obsidian canvas so the transparent clone floats seamlessly
      ctx.fillStyle = '#030305';
      ctx.fillRect(0, 0, width, height);

      // Subtle drifting starfield
      for (const s of stars) {
        s.y = (s.y + s.speedY) % 1;
        const twinkle = 0.65 + 0.35 * Math.sin(time * 2.0 + s.phase);
        ctx.fillStyle = `rgba(244, 245, 248, ${s.alpha * twinkle})`;
        ctx.fillRect(s.x * width, s.y * height, s.r, s.r);
      }

      // Minimal soft ambient lower horizon wave
      ctx.save();
      ctx.beginPath();
      const step = Math.max(12, Math.floor(width / 90));
      for (let x = -20; x <= width + 20; x += step) {
        const nx = x / Math.max(1, width);
        const y =
          height * 0.82 +
          Math.sin(nx * 5.0 + time * 0.5) * 18 +
          Math.cos(nx * 2.8 - time * 0.32) * 10;
        if (x === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.35)';
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.restore();

      time += 0.016;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-full w-full ${className}`}
      aria-hidden="true"
    />
  );
};
