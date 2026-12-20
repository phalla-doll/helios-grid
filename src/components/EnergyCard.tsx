import React from 'react';
import { ArrowRight } from 'lucide-react';
import { lerpHex, lerpHex3, lerpRgba } from '../utils/color';
import {
  ParticleMetricCanvas,
  ParticleSceneVariant,
} from './ParticleMetricCanvas';

interface EnergyCardProps {
  title: string;
  description: string;
  ctaLabel: string;
  metricText: string;
  nightProgress: number;
  variant: ParticleSceneVariant;
  intensity: number;
  scene: React.ReactNode;
  onCtaClick: () => void;
}

export const EnergyCard: React.FC<EnergyCardProps> = ({
  title,
  description,
  ctaLabel,
  metricText,
  nightProgress,
  variant,
  intensity,
  scene,
  onCtaClick,
}) => {
  const t = nightProgress;

  const cardBg = lerpHex3('#FFFFFF', '#262B54', '#191D3B', t);
  const cardBorder = lerpRgba('#0F172A', 0.06, '#94A3B8', 0.16, t);
  const cardShadow =
    t < 0.5
      ? `0 8px 26px -12px rgba(15, 23, 42, ${(0.07 * (1 - t * 0.4)).toFixed(3)})`
      : `0 18px 42px -14px rgba(5, 7, 20, ${(0.58 * t).toFixed(3)})`;

  const titleColor = lerpHex('#111827', '#F8FAFC', t);
  const descColor = lerpHex('#6B7280', '#A3AEC8', t);
  const ctaColor = lerpHex('#111827', '#FDE047', t);

  return (
    <article
      className="group flex flex-col rounded-[22px] overflow-hidden"
      style={{
        backgroundColor: cardBg,
        border: `1px solid ${cardBorder}`,
        boxShadow: cardShadow,
      }}
    >
      {/* Full-bleed Tall Isometric Scene + Isometric Ground Particle Overlay + Seamless Bottom Fade */}
      <div className="relative w-full aspect-[400/430] overflow-hidden">
        {scene}

        {/* Soft seamless melt from painterly grass into card body matching reference */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[21%]"
          style={{
            background: `linear-gradient(to bottom, transparent 0%, ${lerpRgba('#FFFFFF', 0.42, '#191D3B', 0.45, t)} 52%, ${cardBg} 97%)`,
          }}
        />

        <ParticleMetricCanvas
          metricText={metricText}
          nightProgress={nightProgress}
          variant={variant}
          intensity={intensity}
        />
      </div>

      {/* Crisp Compact Card Typography & Call-to-Action */}
      <div className="flex flex-col flex-1 justify-between px-6 pt-3 pb-6">
        <div>
          <h2
            className="text-[20px] font-bold tracking-[-0.02em] leading-snug"
            style={{ color: titleColor }}
          >
            {title}
          </h2>
          <p
            className="mt-2 text-[13.5px] leading-[1.55]"
            style={{ color: descColor }}
          >
            {description}
          </p>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={onCtaClick}
            className="inline-flex items-center gap-1.5 text-[13px] font-bold tracking-[-0.01em] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 rounded-md whitespace-nowrap"
            style={{ color: ctaColor }}
          >
            <span>{ctaLabel}</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </article>
  );
};
