import React, { useRef, useState } from 'react';
import { clamp, lerpHex, lerpHex3, lerpRgba } from '../utils/color';

const SolidPlayIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className,
  style,
}) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
    <path d="M6.75 4.82c0-1.18 1.28-1.92 2.3-1.33l11.2 6.5a1.54 1.54 0 0 1 0 2.66l-11.2 6.5c-1.02.59-2.3-.15-2.3-1.33V4.82Z" />
  </svg>
);

const SolidPauseIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className,
  style,
}) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
    <rect x="5.5" y="4" width="4.75" height="16" rx="1.6" />
    <rect x="13.75" y="4" width="4.75" height="16" rx="1.6" />
  </svg>
);

const SolidSunIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className,
  style,
}) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
    <circle cx="12" cy="12" r="5.2" />
    <path d="M12 1.75a1.1 1.1 0 0 1 1.1 1.1v1.8a1.1 1.1 0 1 1-2.2 0v-1.8A1.1 1.1 0 0 1 12 1.75Zm0 16.5a1.1 1.1 0 0 1 1.1 1.1v1.8a1.1 1.1 0 1 1-2.2 0v-1.8a1.1 1.1 0 0 1 1.1-1.1ZM4.75 4.75a1.1 1.1 0 0 1 1.56 0l1.27 1.27a1.1 1.1 0 1 1-1.56 1.56L4.75 6.31a1.1 1.1 0 0 1 0-1.56Zm11.67 11.67a1.1 1.1 0 0 1 1.56 0l1.27 1.27a1.1 1.1 0 1 1-1.56 1.56l-1.27-1.27a1.1 1.1 0 0 1 0-1.56ZM1.75 12a1.1 1.1 0 0 1 1.1-1.1h1.8a1.1 1.1 0 1 1 0 2.2h-1.8A1.1 1.1 0 0 1 1.75 12Zm16.5 0a1.1 1.1 0 0 1 1.1-1.1h1.8a1.1 1.1 0 1 1 0 2.2h-1.8a1.1 1.1 0 0 1-1.1-1.1ZM6.02 16.42a1.1 1.1 0 0 1 1.56 1.56l-1.27 1.27a1.1 1.1 0 0 1-1.56-1.56l1.27-1.27Zm11.67-11.67a1.1 1.1 0 0 1 1.56 1.56l-1.27 1.27a1.1 1.1 0 1 1-1.56-1.56l1.27-1.27Z" />
  </svg>
);

const SolidMoonIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className,
  style,
}) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
    <path d="M20.35 14.95a.9.9 0 0 0-1.08-.18 7.5 7.5 0 0 1-9.98-9.98.9.9 0 0 0-1.18-1.21A9.4 9.4 0 1 0 20.53 16.1a.9.9 0 0 0-.18-1.15Z" />
  </svg>
);

interface CycleControllerProps {
  hour: number;
  nightProgress: number;
  isPlaying: boolean;
  onJumpToHour: (targetHour: number) => void;
  onScrubHour: (nextHour: number) => void;
  onTogglePlay: () => void;
}

function formatClock(hourRaw: number): { time: string; period: string } {
  const totalMinutes = Math.round((((hourRaw % 24) + 24) % 24) * 60) % (24 * 60);
  const h24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    time: `${h12}:${mins.toString().padStart(2, '0')}`,
    period,
  };
}

function getPhaseLabel(hour: number): string {
  if (hour >= 5.5 && hour < 8.5) return 'Dawn';
  if (hour >= 8.5 && hour < 16.8) return 'Solar peak';
  if (hour >= 16.8 && hour < 20.2) return 'Twilight';
  return 'Night wind';
}

export const CycleController: React.FC<CycleControllerProps> = ({
  hour,
  nightProgress,
  isPlaying,
  onJumpToHour,
  onScrubHour,
  onTogglePlay,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const startXRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverPercent, setHoverPercent] = useState<number | null>(null);

  const t = nightProgress;
  const isNight = t >= 0.5;
  const progressPct = clamp(hour / 24, 0, 1) * 100;
  const { time, period } = formatClock(hour);
  const phaseLabel = getPhaseLabel(hour);

  // Sculptural ceramic-glass dock palette smoothly shifting Day -> Dusk -> Night
  const dockBg = lerpHex3('#FFFFFF', '#262B54', '#171B38', t);
  const dockBorder = lerpRgba('#0F172A', 0.08, '#94A3B8', 0.2, t);
  const dockShadow =
    t < 0.5
      ? `0 10px 28px -10px rgba(15, 23, 42, ${(0.1 * (1 - t * 0.4)).toFixed(3)}), 0 1px 2px rgba(15, 23, 42, 0.04)`
      : `0 16px 38px -10px rgba(4, 6, 18, ${(0.62 * t).toFixed(3)}), inset 0 1px 0 rgba(255, 255, 255, 0.08)`;

  const wellBg = lerpHex3('#F1F5F9', '#1D2245', '#10132B', t);
  const textPrimary = lerpHex('#0F172A', '#F8FAFC', t);
  const textMuted = lerpHex('#64748B', '#98A4C4', t);
  const dividerColor = lerpRgba('#0F172A', 0.08, '#94A3B8', 0.16, t);

  // Celestial orb thumb colors
  const orbBg = lerpHex3('#FFFBEB', '#FDBA74', '#1E244D', t);
  const orbBorder = lerpHex3('#F59E0B', '#FB923C', '#FDE047', t);
  const orbGlow =
    t < 0.5
      ? `0 0 0 3px rgba(251, 191, 36, 0.22), 0 4px 12px rgba(245, 158, 11, 0.34)`
      : `0 0 0 3px rgba(253, 224, 71, 0.2), 0 4px 14px rgba(251, 191, 36, 0.38)`;

  const clientXToHour = (clientX: number): number => {
    const el = trackRef.current;
    if (!el) return hour;
    const rect = el.getBoundingClientRect();
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    return Number((ratio * 23.95).toFixed(2));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    movedRef.current = false;
    startXRef.current = e.clientX;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      setHoverPercent(clamp((e.clientX - rect.left) / rect.width, 0, 1) * 100);
    }

    if (!draggingRef.current) return;
    if (Math.abs(e.clientX - startXRef.current) > 3) {
      movedRef.current = true;
    }
    onScrubHour(clientXToHour(e.clientX));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);

    // If it was a clean click (not a drag), smoothly glide to that hour!
    if (!movedRef.current) {
      onJumpToHour(clientXToHour(e.clientX));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onScrubHour((hour + 0.75) % 24);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onScrubHour((hour - 0.75 + 24) % 24);
    } else if (e.key === ' ') {
      e.preventDefault();
      onTogglePlay();
    }
  };

  // Circular SVG progress ring around play/pause button
  const ringCircumference = 2 * Math.PI * 15;
  const ringOffset = ringCircumference * (1 - clamp(hour / 24, 0, 1));

  return (
    <div
      className="inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-3 px-2.5 py-2 rounded-[26px] sm:rounded-full select-none"
      style={{
        backgroundColor: dockBg,
        border: `1px solid ${dockBorder}`,
        boxShadow: dockShadow,
      }}
    >
      {/* 1. Tactile Play / Pause Button with Live 24h Ring */}
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Pause 24-hour cycle' : 'Play 24-hour cycle'}
        className="relative flex items-center justify-center w-9 h-9 rounded-full cursor-pointer shrink-0 transition-transform duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
        style={{
          backgroundColor: wellBg,
          color: textPrimary,
        }}
      >
        <svg
          className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
          viewBox="0 0 36 36"
          aria-hidden="true"
        >
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            stroke={dividerColor}
            strokeWidth="1.75"
          />
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            stroke={lerpHex('#F59E0B', '#FDE047', t)}
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeDasharray={ringCircumference}
            strokeDashoffset={ringOffset}
            opacity={isPlaying ? 0.95 : 0.45}
          />
        </svg>

        <span className="relative flex items-center justify-center w-3.5 h-3.5">
          <SolidPauseIcon
            className="absolute w-3.5 h-3.5 transition-all duration-200 ease-out"
            style={{
              opacity: isPlaying ? 1 : 0,
              transform: isPlaying ? 'scale(1)' : 'scale(0.65)',
            }}
          />
          <SolidPlayIcon
            className="absolute w-3.5 h-3.5 translate-x-[0.5px] transition-all duration-200 ease-out"
            style={{
              opacity: isPlaying ? 0 : 1,
              transform: isPlaying ? 'scale(0.65)' : 'scale(1)',
            }}
          />
        </span>
      </button>

      {/* 2. Bespoke 24-Hour Celestial Horizon Scrubber */}
      <div className="flex flex-col gap-0.5">
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label="Time of day scrubber"
          aria-valuemin={0}
          aria-valuemax={24}
          aria-valuenow={Number(hour.toFixed(1))}
          aria-valuetext={`${time} ${period}, ${phaseLabel}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => setHoverPercent(null)}
          onKeyDown={handleKeyDown}
          className="relative w-[196px] sm:w-[238px] h-9 rounded-full cursor-pointer touch-none flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          style={{
            // Continuous 24h atmospheric sky spectrum: Midnight -> Dawn -> Noon -> Dusk -> Midnight
            background:
              'linear-gradient(90deg, #171B42 0%, #24295E 17%, #F59E6C 27%, #8ED0F9 40%, #74C4F8 52%, #9DD7FA 63%, #F59E56 76%, #2C2E66 86%, #171B42 100%)',
            boxShadow:
              'inset 0 1px 3px rgba(15, 23, 42, 0.28), inset 0 -1px 0 rgba(255, 255, 255, 0.22)',
          }}
        >
          {/* Subtle calibrated tick marks + solar/wind waveform inside track */}
          <svg
            viewBox="0 0 240 36"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full rounded-full pointer-events-none"
            aria-hidden="true"
          >
            {/* Soft solar elevation curve */}
            <path
              d="M 55 31 Q 120 4 185 31"
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.2"
              strokeDasharray="2.5 2.5"
            />
            {/* Tiny twilight stars in midnight ends */}
            <circle cx="16" cy="11" r="1" fill="#FEF08A" opacity="0.7" />
            <circle cx="32" cy="22" r="0.85" fill="#FFFFFF" opacity="0.6" />
            <circle cx="212" cy="12" r="1" fill="#FEF08A" opacity="0.7" />
            <circle cx="226" cy="21" r="0.85" fill="#FFFFFF" opacity="0.6" />

            {/* Precision 6h tick marks */}
            {[60, 120, 180].map((tx) => (
              <line
                key={tx}
                x1={tx}
                y1={29}
                x2={tx}
                y2={34}
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            ))}
          </svg>

          {/* Subtle ghost hover guide line + floating time preview */}
          {hoverPercent !== null && !isDragging && (
            <>
              <div
                className="pointer-events-none absolute top-1.5 bottom-1.5 w-[1.5px] rounded-full bg-white/60"
                style={{ left: `${hoverPercent}%` }}
              />
              <div
                className="pointer-events-none absolute -top-7 -translate-x-1/2 px-2 py-0.5 rounded-md text-[10px] font-mono tabular-nums font-semibold whitespace-nowrap shadow-sm"
                style={{
                  left: `clamp(26px, ${hoverPercent}%, calc(100% - 26px))`,
                  backgroundColor: textPrimary,
                  color: lerpHex('#FFFFFF', '#10132B', t),
                }}
              >
                {(() => {
                  const preview = formatClock((hoverPercent / 100) * 23.95);
                  return `${preview.time} ${preview.period}`;
                })()}
              </div>
            </>
          )}

          {/* Sliding Celestial Sun / Moon Orb Thumb */}
          <div
            className="pointer-events-none absolute top-1/2 flex items-center justify-center w-7 h-7 rounded-full"
            style={{
              left: `clamp(15px, ${progressPct}%, calc(100% - 15px))`,
              backgroundColor: orbBg,
              border: `1.75px solid ${orbBorder}`,
              boxShadow: orbGlow,
              transform: `translate(-50%, -50%) scale(${isDragging ? 1.12 : 1})`,
              transition: isDragging
                ? 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)'
                : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Morphing Solid Sun <-> Moon icon inside the celestial orb */}
            <SolidSunIcon
              className="absolute w-4 h-4 text-amber-500"
              style={{
                opacity: clamp(1 - t * 1.4, 0, 1),
                transform: `rotate(${(hour * 15).toFixed(0)}deg) scale(${(1 - t * 0.35).toFixed(2)})`,
              }}
            />
            <SolidMoonIcon
              className="absolute w-3.5 h-3.5 text-amber-300"
              style={{
                opacity: clamp((t - 0.3) * 1.45, 0, 1),
                transform: `rotate(${(-24 + t * 24).toFixed(0)}deg) scale(${(0.7 + t * 0.3).toFixed(2)})`,
              }}
            />
          </div>
        </div>
      </div>

      {/* 3. Live Clock & Energy Phase Readout */}
      <div className="flex flex-col items-end justify-center min-w-[68px] pr-0.5 leading-none">
        <div
          className="text-[13px] font-mono tabular-nums font-semibold tracking-tight whitespace-nowrap"
          style={{ color: textPrimary }}
        >
          {time}{' '}
          <span className="text-[10.5px] font-medium opacity-75">{period}</span>
        </div>
        <div
          className="mt-1 text-[10.5px] font-medium whitespace-nowrap"
          style={{ color: textMuted }}
        >
          {phaseLabel}
        </div>
      </div>

      {/* Hairline vertical divider */}
      <div
        className="hidden sm:block w-px h-6 shrink-0"
        style={{ backgroundColor: dividerColor }}
        aria-hidden="true"
      />

      {/* 4. Spring-Gliding Day / Night Quick Switch */}
      <div
        className="relative grid grid-cols-2 p-0.5 rounded-full shrink-0"
        style={{
          backgroundColor: wellBg,
          border: `1px solid ${dividerColor}`,
        }}
        role="group"
        aria-label="Jump to Day or Night"
      >
        {/* Sliding active capsule */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full"
          style={{
            backgroundColor: isNight ? '#FBBF24' : '#0F172A',
            transform: isNight ? 'translateX(100%)' : 'translateX(0%)',
            transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), background-color 360ms ease',
            boxShadow: isNight
              ? '0 2px 10px rgba(251, 191, 36, 0.35)'
              : '0 2px 8px rgba(15, 23, 42, 0.22)',
          }}
        />

        <button
          type="button"
          onClick={() => onJumpToHour(12.8)}
          className="relative z-10 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-full text-[11.5px] font-semibold cursor-pointer whitespace-nowrap transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-amber-400"
          style={{
            color: !isNight ? '#FFFFFF' : textMuted,
          }}
        >
          <SolidSunIcon className="w-3.5 h-3.5" />
          <span>Day</span>
        </button>

        <button
          type="button"
          onClick={() => onJumpToHour(23.5)}
          className="relative z-10 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-full text-[11.5px] font-semibold cursor-pointer whitespace-nowrap transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-amber-400"
          style={{
            color: isNight ? '#10132B' : textMuted,
          }}
        >
          <SolidMoonIcon className="w-3 h-3" />
          <span>Night</span>
        </button>
      </div>
    </div>
  );
};
