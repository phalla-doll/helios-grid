export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function lerpHex(dayHex: string, nightHex: string, t: number): string {
  const k = clamp(t);
  const [r1, g1, b1] = hexToRgb(dayHex);
  const [r2, g2, b2] = hexToRgb(nightHex);
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const b = Math.round(b1 + (b2 - b1) * k);
  return `rgb(${r}, ${g}, ${b})`;
}

export function lerpRgba(
  dayHex: string,
  dayAlpha: number,
  nightHex: string,
  nightAlpha: number,
  t: number
): string {
  const k = clamp(t);
  const [r1, g1, b1] = hexToRgb(dayHex);
  const [r2, g2, b2] = hexToRgb(nightHex);
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const b = Math.round(b1 + (b2 - b1) * k);
  const a = dayAlpha + (nightAlpha - dayAlpha) * k;
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}

export function lerpHex3(
  dayHex: string,
  duskHex: string,
  nightHex: string,
  t: number
): string {
  const k = clamp(t);
  if (k <= 0.5) {
    return lerpHex(dayHex, duskHex, k * 2);
  }
  return lerpHex(duskHex, nightHex, (k - 0.5) * 2);
}
