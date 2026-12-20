import React, { useEffect, useRef } from 'react';

export type GroundVariant = 'solar' | 'wind' | 'depot';

interface PainterlyGroundProps {
  variant: GroundVariant;
  nightProgress: number;
}

// Deterministic seeded PRNG so each card's grass texture is rich and consistent across renders
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function paintMeadowTexture(
  canvas: HTMLCanvasElement,
  variant: GroundVariant,
  isNight: boolean
) {
  const W = 400;
  const H = 430;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const seedMap: Record<GroundVariant, number> = {
    solar: 104729,
    wind: 224737,
    depot: 350377,
  };
  const rand = createRng(seedMap[variant]);

  // Base gradient fill
  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  if (!isNight) {
    baseGrad.addColorStop(0, '#44A349');
    baseGrad.addColorStop(0.45, '#59B752');
    baseGrad.addColorStop(1, '#79CC5B');
  } else {
    baseGrad.addColorStop(0, '#1B3847');
    baseGrad.addColorStop(0.45, '#1F4150');
    baseGrad.addColorStop(1, '#274E5B');
  }
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // Soft sunlit / moonlit mottled organic patches across the meadow
  for (let i = 0; i < 42; i++) {
    const px = rand() * W;
    const py = rand() * H;
    const rad = 36 + rand() * 78;
    const g = ctx.createRadialGradient(px, py, 2, px, py, rad);
    if (!isNight) {
      const bright = rand() > 0.42;
      g.addColorStop(0, bright ? 'rgba(164, 224, 102, 0.28)' : 'rgba(38, 128, 56, 0.22)');
      g.addColorStop(1, 'rgba(90, 180, 82, 0)');
    } else {
      const bright = rand() > 0.48;
      g.addColorStop(0, bright ? 'rgba(62, 118, 128, 0.25)' : 'rgba(16, 30, 56, 0.34)');
      g.addColorStop(1, 'rgba(24, 48, 66, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // For Card 2 ("Wind after dark"): paint the upper-right golden sunlit wheat field along a crisp 30° isometric seam
  const windSeamY = (x: number) => 62 + x * 0.577;

  if (variant === 'wind') {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, windSeamY(0));
    ctx.lineTo(W, windSeamY(W));
    ctx.lineTo(W, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.clip();

    const wheatGrad = ctx.createLinearGradient(0, 0, W, 240);
    if (!isNight) {
      wheatGrad.addColorStop(0, '#E3BC54');
      wheatGrad.addColorStop(0.55, '#EED06E');
      wheatGrad.addColorStop(1, '#DFB64C');
    } else {
      wheatGrad.addColorStop(0, '#3C475E');
      wheatGrad.addColorStop(0.55, '#4A5269');
      wheatGrad.addColorStop(1, '#333D58');
    }
    ctx.fillStyle = wheatGrad;
    ctx.fillRect(0, 0, W, H);

    // Sunlit patches inside golden field
    for (let i = 0; i < 24; i++) {
      const px = rand() * W;
      const py = rand() * 250;
      const rad = 28 + rand() * 64;
      const g = ctx.createRadialGradient(px, py, 2, px, py, rad);
      if (!isNight) {
        g.addColorStop(0, rand() > 0.45 ? 'rgba(255, 241, 166, 0.36)' : 'rgba(196, 148, 42, 0.22)');
        g.addColorStop(1, 'rgba(235, 200, 95, 0)');
      } else {
        g.addColorStop(0, rand() > 0.45 ? 'rgba(130, 114, 90, 0.26)' : 'rgba(30, 34, 62, 0.3)');
        g.addColorStop(1, 'rgba(60, 70, 95, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine directional golden grass/wheat brushstrokes
    const wheatPalette = isNight
      ? ['#575D73', '#6A697A', '#3D4461', '#7A6B62']
      : ['#F7E596', '#D4A83C', '#E8C55B', '#C99B32', '#FBF0B2'];

    ctx.lineCap = 'round';
    for (let i = 0; i < 1600; i++) {
      const x = rand() * W;
      const y = rand() * (windSeamY(x) + 10);
      const h = 5 + rand() * 11;
      const lean = (rand() - 0.45) * 3.5;
      ctx.strokeStyle = wheatPalette[Math.floor(rand() * wheatPalette.length)];
      ctx.globalAlpha = 0.24 + rand() * 0.34;
      ctx.lineWidth = 0.9 + rand() * 1.1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + lean, y - h);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Dense painterly vertical grass-blade strokes over all green grass regions
  const grassPalette = isNight
    ? ['#285662', '#1C3F4D', '#326670', '#142F3F', '#3C757A']
    : ['#349641', '#4EB24C', '#6CC957', '#94DB6A', '#2B833B', '#B0E67E'];

  ctx.lineCap = 'round';
  const bladeCount = variant === 'wind' ? 2300 : 3100;
  for (let i = 0; i < bladeCount; i++) {
    const x = rand() * W;
    const y = rand() * H;
    if (variant === 'wind' && y < windSeamY(x) - 3) continue;

    const h = 6 + rand() * 12;
    const lean = (rand() - 0.5) * 3.2;
    ctx.strokeStyle = grassPalette[Math.floor(rand() * grassPalette.length)];
    ctx.globalAlpha = 0.22 + rand() * 0.36;
    ctx.lineWidth = 0.9 + rand() * 1.25;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + lean, y - h);
    ctx.stroke();
  }

  // Soft feathery grass tufts along the diagonal seam in Card 2 so the transition feels organic
  if (variant === 'wind') {
    for (let i = 0; i < 180; i++) {
      const x = rand() * W;
      const y = windSeamY(x) + (rand() - 0.5) * 10;
      const h = 5 + rand() * 9;
      ctx.strokeStyle = grassPalette[Math.floor(rand() * grassPalette.length)];
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 2.5, y - h);
      ctx.stroke();
    }
  }

  ctx.globalAlpha = 1;
}

export const PainterlyGround: React.FC<PainterlyGroundProps> = ({
  variant,
  nightProgress,
}) => {
  const dayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const nightCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (dayCanvasRef.current) {
      paintMeadowTexture(dayCanvasRef.current, variant, false);
    }
    if (nightCanvasRef.current) {
      paintMeadowTexture(nightCanvasRef.current, variant, true);
    }
  }, [variant]);

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none">
      <canvas
        ref={dayCanvasRef}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <canvas
        ref={nightCanvasRef}
        className="absolute inset-0 w-full h-full object-cover"
        style={{ opacity: nightProgress }}
      />
    </div>
  );
};
