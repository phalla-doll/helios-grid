import React, { useEffect, useRef } from 'react';
import { clamp, lerp } from '../utils/color';

export type ParticleSceneVariant = 'solar' | 'wind' | 'depot';

interface ParticleMetricCanvasProps {
  metricText: string;
  nightProgress: number;
  variant: ParticleSceneVariant;
  intensity: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  isAmbient: boolean;
  size: number;
  aspect: number;
  angle: number;
  spin: number;
  phase: number;
  spring: number;
  colorSeed: number;
  alpha: number;
}

const LOGICAL_W = 400;
const LOGICAL_H = 430;
const MAX_PARTICLES = 900;
const AMBIENT_COUNT = 44;

const COS30 = 0.8660254;
const SIN30 = 0.5;

// Warm golden-yellow to tangerine-orange night palette
const NIGHT_PALETTE: [number, number, number][] = [
  [254, 240, 138], // #FEF08A
  [253, 224, 71],  // #FDE047
  [251, 191, 36],  // #FBBF24
  [251, 146, 60],  // #FB923C
  [249, 115, 22],  // #F97316
];

// Fluffy crisp white / ivory / soft-mint day palette (matching reference white petal clusters)
const DAY_PALETTE: [number, number, number][] = [
  [255, 255, 255],
  [255, 255, 255],
  [249, 252, 249],
  [242, 249, 243],
  [255, 254, 246],
];

/**
 * Samples bold text in flat 2D space and projects every point onto the exact
 * 30-degree isometric ground plane so numerals lie flat on the grass parallel
 * to the house wall, meadow diagonal, and depot roadway.
 */
function sampleIsometricTargets(
  text: string,
  variant: ParticleSceneVariant
): Array<{ x: number; y: number }> {
  const offW = 360;
  const offH = 120;
  const off = document.createElement('canvas');
  off.width = offW;
  off.height = offH;
  const ctx = off.getContext('2d');
  if (!ctx) return [];

  ctx.clearRect(0, 0, offW, offH);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const fontSize = text.length >= 5 ? 76 : 84;
  ctx.font = `800 ${fontSize}px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.fillText(text, offW * 0.5, offH * 0.52);

  const imgData = ctx.getImageData(0, 0, offW, offH).data;
  const rawPoints: Array<{ x: number; y: number }> = [];

  // Variant-tuned anchors so each metric sits cleanly on the foreground green grass
  const anchor =
    variant === 'solar'
      ? { x: 162, y: 334, scaleU: 0.98, scaleV: 0.94 }
      : variant === 'wind'
      ? { x: 168, y: 342, scaleU: 0.98, scaleV: 0.94 }
      : { x: 138, y: 336, scaleU: 0.95, scaleV: 0.92 };

  const step = 3;
  for (let py = 6; py < offH - 6; py += step) {
    for (let px = 6; px < offW - 6; px += step) {
      const alpha = imgData[(py * offW + px) * 4 + 3];
      if (alpha > 115) {
        const u = (px - offW * 0.5) * anchor.scaleU;
        const v = (py - offH * 0.52) * anchor.scaleV;

        // Canonical 30° isometric horizontal ground projection:
        // +u travels down-right (+cos30, +sin30), +v travels down-left (-cos30, +sin30)
        const gx = anchor.x + u * COS30 - v * COS30;
        const gy = anchor.y + u * SIN30 + v * SIN30;

        rawPoints.push({
          x: gx + (Math.random() - 0.5) * 1.9,
          y: gy + (Math.random() - 0.5) * 1.9,
        });
      }
    }
  }

  const maxTextParticles = MAX_PARTICLES - AMBIENT_COUNT;
  if (rawPoints.length > maxTextParticles) {
    const stride = rawPoints.length / maxTextParticles;
    const trimmed: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < maxTextParticles; i++) {
      trimmed.push(rawPoints[Math.floor(i * stride)]);
    }
    return trimmed;
  }

  return rawPoints;
}

export const ParticleMetricCanvas: React.FC<ParticleMetricCanvasProps> = ({
  metricText,
  nightProgress,
  variant,
  intensity,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const pointerRef = useRef({
    active: false,
    x: -999,
    y: -999,
    vx: 0,
    vy: 0,
  });

  const nightRef = useRef(nightProgress);
  nightRef.current = nightProgress;

  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;

  const variantRef = useRef(variant);
  variantRef.current = variant;

  const lastMetricRef = useRef<string>('');

  const applyTargets = (text: string, isInitial: boolean) => {
    const targets = sampleIsometricTargets(text, variantRef.current);
    const pool = particlesRef.current;

    if (pool.length === 0) {
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const isAmbient = i >= MAX_PARTICLES - AMBIENT_COUNT;
        const startX = Math.random() * LOGICAL_W;
        const startY = isAmbient
          ? 40 + Math.random() * 340
          : 230 + Math.random() * 175;
        pool.push({
          x: startX,
          y: startY,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4,
          tx: startX,
          ty: startY,
          isAmbient,
          size: isAmbient ? 2.0 + Math.random() * 1.6 : 2.5 + Math.random() * 1.75,
          aspect: 0.5 + Math.random() * 0.25,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.035,
          phase: Math.random() * Math.PI * 2,
          spring: 0.058 + Math.random() * 0.036,
          colorSeed: Math.floor(Math.random() * 5),
          alpha: 0.8 + Math.random() * 0.2,
        });
      }
    }

    const shuffled = [...targets];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }

    const activeCount = shuffled.length;
    const textSlotLimit = MAX_PARTICLES - AMBIENT_COUNT;

    for (let i = 0; i < textSlotLimit; i++) {
      const p = pool[i];
      if (i < activeCount) {
        const target = shuffled[i];
        p.isAmbient = false;
        p.tx = target.x;
        p.ty = target.y;
        if (isInitial) {
          p.x = target.x + (Math.random() - 0.5) * 30;
          p.y = target.y + (Math.random() - 0.5) * 24;
        } else {
          const ang = Math.random() * Math.PI * 2;
          const kick = 1.0 + Math.random() * 2.4;
          p.vx += Math.cos(ang) * kick;
          p.vy += Math.sin(ang) * kick - 0.4;
        }
      } else {
        p.isAmbient = true;
      }
    }
  };

  useEffect(() => {
    const isInitial = lastMetricRef.current === '';
    lastMetricRef.current = metricText;
    applyTargets(metricText, isInitial);

    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(() => {
        if (lastMetricRef.current === metricText) {
          applyTargets(metricText, false);
        }
      });
    }
  }, [metricText, variant]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let rafId = 0;
    let time = 0;

    const render = () => {
      time += 0.016;
      const w = canvas.width;
      const h = canvas.height;
      const scaleX = w / LOGICAL_W;
      const scaleY = h / LOGICAL_H;

      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.scale(scaleX, scaleY);

      const n = clamp(nightRef.current);
      const liveIntensity = intensityRef.current;
      const ptr = pointerRef.current;
      const sceneVariant = variantRef.current;
      const pool = particlesRef.current;

      ptr.vx *= 0.85;
      ptr.vy *= 0.85;

      // Soft botanical grass shadow under white day petals -> warm amber halo at night
      const shadowColor =
        n < 0.5
          ? `rgba(22, 84, 34, ${lerp(0.28, 0.18, n * 2).toFixed(2)})`
          : `rgba(251, 146, 60, ${lerp(0.18, 0.42, (n - 0.5) * 2).toFixed(2)})`;

      for (let i = 0; i < pool.length; i++) {
        const p = pool[i];

        if (p.isAmbient) {
          const driftBoost =
            sceneVariant === 'wind' ? 0.65 + liveIntensity * 1.7 : 0.45 + liveIntensity * 0.45;
          if (!prefersReduced) {
            if (sceneVariant === 'wind') {
              p.vx += (0.55 * driftBoost - p.vx) * 0.04;
              p.vy += (0.3 * driftBoost + Math.sin(time * 1.5 + p.phase) * 0.35 - p.vy) * 0.04;
            } else if (sceneVariant === 'solar') {
              p.vx += (Math.cos(time * 0.9 + p.phase) * 0.28 - p.vx) * 0.03;
              p.vy += (-0.16 * driftBoost + Math.sin(time + p.phase) * 0.16 - p.vy) * 0.03;
            } else {
              p.vx += (0.32 * driftBoost - p.vx) * 0.035;
              p.vy += (0.18 * driftBoost + Math.sin(time * 1.1 + p.phase) * 0.2 - p.vy) * 0.035;
            }
          }
          p.x += p.vx;
          p.y += p.vy;

          if (p.x > LOGICAL_W + 14) p.x = -14;
          if (p.x < -14) p.x = LOGICAL_W + 14;
          if (p.y < 14) p.y = LOGICAL_H - 36;
          if (p.y > LOGICAL_H - 22) p.y = 20;
        } else {
          const breezeX = prefersReduced
            ? 0
            : Math.sin(time * 1.7 + p.phase) * (sceneVariant === 'wind' ? 1.2 : 0.55);
          const breezeY = prefersReduced ? 0 : Math.cos(time * 1.45 + p.phase) * 0.55;

          const dx = p.tx + breezeX - p.x;
          const dy = p.ty + breezeY - p.y;

          p.vx += dx * p.spring;
          p.vy += dy * p.spring;
        }

        // Physical cursor scatter & swirl wake
        if (ptr.active) {
          const mdx = p.x - ptr.x;
          const mdy = p.y - ptr.y;
          const distSq = mdx * mdx + mdy * mdy;
          const radius = 66;
          if (distSq < radius * radius && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / radius) * (1 - dist / radius);
            const nx = mdx / dist;
            const ny = mdy / dist;
            p.vx += nx * force * 4.8 - ny * force * 1.85 + ptr.vx * force * 0.28;
            p.vy += ny * force * 4.8 + nx * force * 1.85 + ptr.vy * force * 0.28;
          }
        }

        if (!p.isAmbient) {
          p.vx *= 0.81;
          p.vy *= 0.81;
          p.x += p.vx;
          p.y += p.vy;
        }

        const speed = Math.hypot(p.vx, p.vy);
        if (speed > 0.35) {
          const targetAngle = Math.atan2(p.vy, p.vx);
          p.angle += (targetAngle - p.angle) * 0.2;
        } else {
          p.angle += p.spin;
        }

        const dCol = DAY_PALETTE[p.colorSeed];
        const nCol = NIGHT_PALETTE[p.colorSeed];
        const r = Math.round(lerp(dCol[0], nCol[0], n));
        const g = Math.round(lerp(dCol[1], nCol[1], n));
        const b = Math.round(lerp(dCol[2], nCol[2], n));

        const baseAlpha = p.isAmbient
          ? p.alpha * lerp(0.45, 0.75, n)
          : p.alpha * lerp(0.96, 1.0, n);

        const rx = p.size;
        const ry = p.size * p.aspect;

        // Ground shadow directly beneath numeral particles
        if (!p.isAmbient) {
          ctx.fillStyle = shadowColor;
          ctx.beginPath();
          ctx.ellipse(p.x + 0.5, p.y + 2.2, rx * 1.02, ry * 0.95, p.angle, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${baseAlpha.toFixed(3)})`;
        ctx.beginPath();
        // Lush botanical petal / leaf silhouette
        ctx.moveTo(-rx, 0);
        ctx.quadraticCurveTo(0, -ry * 1.55, rx, 0);
        ctx.quadraticCurveTo(0, ry * 1.55, -rx, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const updatePointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const lx = ((clientX - rect.left) / rect.width) * LOGICAL_W;
    const ly = ((clientY - rect.top) / rect.height) * LOGICAL_H;

    if (pointerRef.current.active) {
      pointerRef.current.vx = clamp(lx - pointerRef.current.x, -22, 22);
      pointerRef.current.vy = clamp(ly - pointerRef.current.y, -22, 22);
    }
    pointerRef.current.x = lx;
    pointerRef.current.y = ly;
    pointerRef.current.active = true;
  };

  const triggerBurst = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const bx = ((clientX - rect.left) / rect.width) * LOGICAL_W;
    const by = ((clientY - rect.top) / rect.height) * LOGICAL_H;

    const pool = particlesRef.current;
    for (let i = 0; i < pool.length; i++) {
      const p = pool[i];
      const dx = p.x - bx;
      const dy = p.y - by;
      const dist = Math.hypot(dx, dy);
      if (dist < 115 && dist > 0.1) {
        const power = (1 - dist / 115) * 10;
        p.vx += (dx / dist) * power;
        p.vy += (dy / dist) * power - 1.2;
      }
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerDown={(e) => {
        updatePointer(e.clientX, e.clientY);
        triggerBurst(e.clientX, e.clientY);
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      onPointerCancel={() => {
        pointerRef.current.active = false;
      }}
      className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
      aria-label={`Interactive isometric particle metric showing ${metricText}`}
    />
  );
};
