"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rotation: number;
  vRot: number;
  type: "heart" | "sparkle";
  life: number;
  maxLife: number;
}

const COLORS = [
  "#FF5CA8", // vibrant pink
  "#FF85C0", // rose
  "#C084FC", // soft purple
  "#FFD166", // warm gold
  "#FFF0F5", // lavender blush
];

export const MagicHeartSparkles = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const isHoldingH = useRef(false);
  const mousePos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const drawHeart = (
      context: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      color: string,
      alpha: number,
      rotation: number
    ) => {
      context.save();
      context.translate(x, y);
      context.rotate(rotation);
      context.globalAlpha = Math.max(0, Math.min(1, alpha));
      context.fillStyle = color;
      context.shadowColor = color;
      context.shadowBlur = 8;

      context.beginPath();
      const topCurveHeight = size * 0.3;
      context.moveTo(0, topCurveHeight);
      context.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
      context.bezierCurveTo(
        -size / 2,
        (size + topCurveHeight) / 2,
        0,
        size,
        0,
        size * 1.15
      );
      context.bezierCurveTo(
        0,
        size,
        size / 2,
        (size + topCurveHeight) / 2,
        size / 2,
        topCurveHeight
      );
      context.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
      context.closePath();
      context.fill();
      context.restore();
    };

    const drawSparkle = (
      context: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      color: string,
      alpha: number,
      rotation: number
    ) => {
      context.save();
      context.translate(x, y);
      context.rotate(rotation);
      context.globalAlpha = Math.max(0, Math.min(1, alpha));
      context.fillStyle = color;
      context.shadowColor = color;
      context.shadowBlur = 6;

      context.beginPath();
      for (let i = 0; i < 4; i++) {
        context.lineTo(0, size);
        context.lineTo(size * 0.25, size * 0.25);
        context.rotate(Math.PI / 2);
      }
      context.closePath();
      context.fill();
      context.restore();
    };

    const spawnParticles = (originX: number, originY: number, count = 5) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 2.2 + 0.8;
        const maxLife = Math.floor(Math.random() * 35) + 35;
        particlesRef.current.push({
          x: originX + (Math.random() - 0.5) * 12,
          y: originY + (Math.random() - 0.5) * 12,
          vx: Math.cos(angle) * speed * 0.7,
          vy: -Math.abs(Math.sin(angle) * speed) - 1.2, // always drift upwards
          size: Math.random() * 7 + 6,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alpha: 1,
          rotation: (Math.random() - 0.5) * 0.5,
          vRot: (Math.random() - 0.5) * 0.08,
          type: Math.random() > 0.35 ? "heart" : "sparkle",
          life: maxLife,
          maxLife,
        });
      }

      if (!animFrameRef.current) {
        loop();
      }
    };

    const loop = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // If holding 'H', continuously spawn at mouse position
      if (isHoldingH.current) {
        spawnParticles(mousePos.current.x, mousePos.current.y, 2);
      }

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.life -= 1;
        p.alpha = p.life / p.maxLife;

        // Gentle floating deceleration
        p.vy *= 0.98;
        p.vx *= 0.98;

        if (p.type === "heart") {
          drawHeart(ctx, p.x, p.y, p.size, p.color, p.alpha, p.rotation);
        } else {
          drawSparkle(ctx, p.x, p.y, p.size, p.color, p.alpha, p.rotation);
        }

        if (p.life <= 0) {
          list.splice(i, 1);
        }
      }

      if (list.length > 0 || isHoldingH.current) {
        animFrameRef.current = requestAnimationFrame(loop);
      } else {
        animFrameRef.current = null;
      }
    };

    // Tap or click listener
    const handlePointerDown = (e: PointerEvent) => {
      // Don't intercept inputs or forms
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      mousePos.current = { x: e.clientX, y: e.clientY };
      spawnParticles(e.clientX, e.clientY, 6);
    };

    const handlePointerMove = (e: PointerEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };

    // Holding H listener
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "h" || e.key === "H") && !isHoldingH.current) {
        isHoldingH.current = true;
        if (!animFrameRef.current) {
          loop();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "h" || e.key === "H") {
        isHoldingH.current = false;
      }
    };

    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[70]"
      aria-hidden="true"
    />
  );
};
