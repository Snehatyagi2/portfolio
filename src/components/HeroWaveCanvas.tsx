import React, { useEffect, useRef } from 'react';

interface HeroWaveCanvasProps {
  intense?: boolean;
  className?: string;
}

export const HeroWaveCanvas: React.FC<HeroWaveCanvasProps> = ({ intense = false, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let animId = 0;
    let time = 0;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    const stars = Array.from({ length: 140 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.15 + 0.25,
      a: Math.random() * 0.55 + 0.15,
      speed: Math.random() * 0.00018 + 0.00004,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      mouse.tx = (e.clientX - rect.left) / rect.width;
      mouse.ty = (e.clientY - rect.top) / rect.height;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });

    const drawRibbon = (
      yBase: number,
      amp: number,
      freq: number,
      phase: number,
      lineWidth: number,
      opacity: number,
      blur: number
    ) => {
      ctx.save();
      ctx.beginPath();
      const step = Math.max(8, Math.floor(width / 110));
      for (let x = -20; x <= width + 20; x += step) {
        const nx = x / Math.max(1, width);
        const mxShift = (mouse.x - 0.5) * 40 * Math.sin(nx * Math.PI);
        const myShift = (mouse.y - 0.5) * 35 * Math.sin(nx * Math.PI);
        const y =
          height * yBase +
          Math.sin(nx * freq + phase) * amp +
          Math.cos(nx * freq * 0.58 - phase * 0.7) * (amp * 0.45) +
          Math.sin(nx * freq * 1.9 + phase * 1.3) * (amp * 0.12) +
          myShift * 0.4 +
          mxShift * 0.15;
        if (x === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      const grad = ctx.createLinearGradient(0, 0, width, 0);
      grad.addColorStop(0, `rgba(255,255,255,${opacity * 0.15})`);
      grad.addColorStop(0.28, `rgba(255,255,255,${opacity * 0.85})`);
      grad.addColorStop(0.55, `rgba(244,245,246,${opacity})`);
      grad.addColorStop(0.82, `rgba(255,255,255,${opacity * 0.7})`);
      grad.addColorStop(1, `rgba(255,255,255,${opacity * 0.12})`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      if (blur > 0) {
        ctx.shadowColor = `rgba(255, 255, 255, ${opacity * 0.9})`;
        ctx.shadowBlur = blur;
      }
      ctx.stroke();
      ctx.restore();
    };

    const render = () => {
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;

      ctx.fillStyle = '#08090A';
      ctx.fillRect(0, 0, width, height);

      // Soft ambient volumetric glow
      const radial = ctx.createRadialGradient(
        width * (0.48 + (mouse.x - 0.5) * 0.08),
        height * (0.52 + (mouse.y - 0.5) * 0.08),
        0,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.65
      );
      radial.addColorStop(0, intense ? 'rgba(59,130,246,0.08)' : 'rgba(255,255,255,0.05)');
      radial.addColorStop(0.45, 'rgba(255,255,255,0.015)');
      radial.addColorStop(1, 'rgba(8,9,10,0)');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);

      // Starfield particles
      for (const s of stars) {
        const y = ((s.y + time * s.speed * 18) % 1) * height;
        const x = s.x * width + (mouse.x - 0.5) * -14 * s.r;
        const twinkle = 0.72 + Math.sin(time * 2.2 + s.x * 40) * 0.28;
        ctx.fillStyle = `rgba(244,245,246,${s.a * twinkle})`;
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Upper subtle drift ribbon
      drawRibbon(0.08, 36, 4.4, time * 0.45, 22, intense ? 0.1 : 0.14, 28);
      drawRibbon(0.11, 28, 3.8, time * 0.35 + 1.2, 1.5, 0.22, 8);

      // Background atmospheric haze wave
      drawRibbon(0.42, 74, 3.2, -time * 0.22 + 0.6, 56, 0.035, 36);

      // Signature luminous foreground liquid ribbon
      drawRibbon(intense ? 0.62 : 0.68, intense ? 48 : 34, 5.1, time * 0.62, 16, intense ? 0.18 : 0.24, 34);
      drawRibbon(intense ? 0.62 : 0.68, intense ? 48 : 34, 5.1, time * 0.62, 4.2, intense ? 0.52 : 0.78, 18);
      drawRibbon(intense ? 0.62 : 0.68, intense ? 48 : 34, 5.1, time * 0.62, 1.2, intense ? 0.6 : 0.9, 6);

      // Secondary intersecting subtle arc
      drawRibbon(0.75, 24, 6.2, -time * 0.48 + 2.4, 2, 0.14, 12);

      if (!prefersReduced) {
        time += 0.012;
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, [intense]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none block h-full w-full ${className}`}
      aria-hidden="true"
    />
  );
};
