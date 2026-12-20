import React, { useEffect, useRef, useState } from 'react';
import { lerpHex, lerpRgba } from '../../utils/color';
import { PainterlyGround } from './PainterlyGround';

interface WindHillSceneProps {
  nightProgress: number;
  windMw: number;
}

export const WindHillScene: React.FC<WindHillSceneProps> = ({
  nightProgress,
  windMw,
}) => {
  const t = nightProgress;
  const [angle, setAngle] = useState(28);
  const speedRef = useRef(windMw);
  speedRef.current = windMw;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      // Smoothly accelerates from gentle daytime breeze (1.8MW) to strong nighttime ridge wind (8.2MW)
      const degPerSec = 14 + speedRef.current * 9.8;
      setAngle((prev) => (prev + degPerSec * dt) % 360);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const ink = lerpHex('#1C3144', '#0C1226', t);
  const towerWhite = lerpHex('#F7FAFD', '#DDE6F2', t);
  const towerShade = lerpHex('#C8DAEC', '#8EA4C4', t);
  // Blue-and-white blades by day -> gain warm golden-amber accents at night
  const bladeBlue = lerpHex('#2563EB', '#F59E0B', t);
  const bladeHighlight = lerpHex('#93C5FD', '#FEF08A', t);
  const hubWhite = lerpHex('#FFFFFF', '#F1F5F9', t);
  const groundShadow = lerpRgba('#1A5E28', 0.34, '#080D1F', 0.56, t);

  const treeLight = lerpHex('#58B957', '#225158', t);
  const treeMid = lerpHex('#3E9E46', '#183D45', t);
  const treeTrunk = lerpHex('#F8FAFC', '#CBD5E1', t);

  const renderTurbine = (
    baseX: number,
    baseY: number,
    height: number,
    bladeLen: number,
    phase: number,
    key: string
  ) => {
    const hubX = baseX;
    const hubY = baseY - height;
    const baseR = Math.max(8, height * 0.072);
    const topR = baseR * 0.48;
    const rot = angle + phase;

    return (
      <g key={key}>
        {/* Ground shadow */}
        <ellipse
          cx={baseX + 12}
          cy={baseY + 4}
          rx={baseR * 2.9}
          ry={baseR * 0.92}
          fill={groundShadow}
        />

        {/* Circular footing collar */}
        <ellipse
          cx={baseX}
          cy={baseY}
          rx={baseR * 1.38}
          ry={baseR * 0.65}
          fill={towerWhite}
          stroke={ink}
          strokeWidth="1.9"
        />

        {/* Tapered white cylindrical tower */}
        <path
          d={`M ${baseX - baseR} ${baseY} L ${hubX - topR} ${hubY} L ${hubX + topR} ${hubY} L ${baseX + baseR} ${baseY} Q ${baseX} ${baseY + baseR * 0.45} ${baseX - baseR} ${baseY} Z`}
          fill={towerWhite}
          stroke={ink}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        {/* Cool architectural shading on right third of tower */}
        <path
          d={`M ${baseX + baseR * 0.15} ${baseY + 2} L ${hubX + topR * 0.15} ${hubY} L ${hubX + topR} ${hubY} L ${baseX + baseR} ${baseY} Z`}
          fill={towerShade}
          opacity={0.7}
        />

        {/* Nacelle capsule */}
        <ellipse
          cx={hubX + 4}
          cy={hubY - 2}
          rx={topR * 2.15}
          ry={topR * 1.45}
          fill={towerWhite}
          stroke={ink}
          strokeWidth="1.9"
        />

        {/* Subtle warm navigation beacon at night */}
        {t > 0.25 && (
          <g opacity={Math.min(1, (t - 0.25) / 0.55)}>
            <circle cx={hubX + 6} cy={hubY - topR * 1.9} r={7.5} fill="#FBBF24" opacity={0.35} />
            <circle cx={hubX + 6} cy={hubY - topR * 1.9} r={2.4} fill="#FEF08A" />
          </g>
        )}

        {/* Spinning 3-Blade Rotor (crisp blue & white isometric blades) */}
        <g transform={`translate(${hubX}, ${hubY}) rotate(${rot.toFixed(1)})`}>
          {[0, 120, 240].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              {/* Full tapered blade silhouette */}
              <path
                d={`M -3.2 0 L -5.4 ${-bladeLen * 0.34} L -1.2 ${-bladeLen} L 1.6 ${-bladeLen} L 4.0 ${-bladeLen * 0.28} L 2.8 0 Z`}
                fill={bladeBlue}
                stroke={ink}
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
              {/* Crisp leading-edge white/bright highlight facet */}
              <path
                d={`M -2.2 -3 L -3.8 ${-bladeLen * 0.34} L -0.7 ${-bladeLen * 0.94} L 0.2 ${-bladeLen * 0.94} L -0.4 ${-bladeLen * 0.3} L 0 -3 Z`}
                fill={bladeHighlight}
                opacity={0.85}
              />
            </g>
          ))}
          {/* Center spinner cone */}
          <circle
            cx={0}
            cy={0}
            r={Math.max(7.5, topR * 1.48)}
            fill={hubWhite}
            stroke={ink}
            strokeWidth="1.9"
          />
          <circle
            cx={-1.2}
            cy={-1.2}
            r={Math.max(2.6, topR * 0.55)}
            fill={towerShade}
          />
        </g>
      </g>
    );
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      <PainterlyGround variant="wind" nightProgress={t} />

      <svg
        viewBox="0 0 400 430"
        className="relative w-full h-full block select-none"
        role="img"
        aria-label="Isometric green and golden hillside with spinning blue-and-white wind turbines and trees"
      >
        {/* Left-mid rounded green tree with white Y-trunk */}
        <g>
          <ellipse cx={96} cy={176} rx={22} ry={10} fill={groundShadow} />
          <path
            d="M 92 175 L 92 152 L 83 139 M 92 154 L 101 141"
            fill="none"
            stroke={ink}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 92 175 L 92 152 L 83 139 M 92 154 L 101 141"
            fill="none"
            stroke={treeTrunk}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 74 142 C 62 138 58 122 66 111 C 70 98 84 92 96 96 C 106 88 122 92 126 108 C 134 118 128 136 114 142 C 104 146 86 147 74 142 Z"
            fill={treeMid}
            stroke={ink}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M 76 130 C 70 122 72 108 82 102 C 92 96 108 98 115 108 C 120 116 116 128 106 132 C 94 136 82 135 76 130 Z"
            fill={treeLight}
            opacity={0.75}
          />
        </g>

        {/* Secondary Wind Turbine (Upper-Right Golden Meadow, partially cropped like reference) */}
        {renderTurbine(356, 170, 128, 84, 54, 'turbine-upper-right')}

        {/* Mid-right edge tree peeking in */}
        <g>
          <ellipse cx={392} cy={276} rx={24} ry={11} fill={groundShadow} />
          <path
            d="M 382 248 C 368 242 364 224 374 210 C 382 198 398 196 410 204 L 410 250 Z"
            fill={treeMid}
            stroke={ink}
            strokeWidth="1.9"
          />
          <path
            d="M 384 236 C 376 228 378 214 390 208 L 408 212 L 408 238 Z"
            fill={treeLight}
            opacity={0.7}
          />
        </g>

        {/* Main Center Hero Wind Turbine */}
        {renderTurbine(204, 282, 146, 94, 0, 'turbine-hero')}
      </svg>
    </div>
  );
};
