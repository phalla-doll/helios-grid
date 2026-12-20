import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Pause, Play, Sun } from 'lucide-react';
import { EnergyCard } from './components/EnergyCard';
import { EnergyPlannerModal, PlannerKind } from './components/EnergyPlannerModal';
import { SolarHouseScene } from './components/scenes/SolarHouseScene';
import { WindHillScene } from './components/scenes/WindHillScene';
import { DepotTruckScene } from './components/scenes/DepotTruckScene';
import { clamp, lerpHex, lerpRgba, smoothstep } from './utils/color';

function computeEnergyState(hourRaw: number) {
  const hour = ((hourRaw % 24) + 24) % 24;

  // 0 = crisp day, 1 = deep blue/purple night
  let nightProgress = 0;
  if (hour >= 17.2 && hour < 20.2) {
    nightProgress = smoothstep(17.2, 20.2, hour);
  } else if (hour >= 20.2 || hour < 5.0) {
    nightProgress = 1;
  } else if (hour >= 5.0 && hour < 7.8) {
    nightProgress = 1 - smoothstep(5.0, 7.8, hour);
  }

  // Solar output: peaks cleanly at 6.4kW midday -> drops to 0.0kW at night
  let solarContinuous = 0;
  if (hour >= 6.0 && hour <= 19.0) {
    const solarPhase = (hour - 6.0) / 13.0;
    solarContinuous = Math.pow(Math.sin(solarPhase * Math.PI), 1.35) * 6.4;
  }

  let solarDisplay: string;
  if (solarContinuous < 0.35) {
    solarDisplay = '0.0kW';
  } else if (solarContinuous < 2.2) {
    solarDisplay = '1.8kW';
  } else if (solarContinuous < 4.1) {
    solarDisplay = '3.6kW';
  } else if (solarContinuous < 5.4) {
    solarDisplay = '5.2kW';
  } else {
    solarDisplay = '6.4kW';
  }

  // Wind output: calm 1.8MW daytime -> rises to 8.2MW after dark
  const windContinuous = 1.8 + nightProgress * 6.4;
  let windDisplay: string;
  if (windContinuous < 2.5) {
    windDisplay = '1.8MW';
  } else if (windContinuous < 4.6) {
    windDisplay = '3.9MW';
  } else if (windContinuous < 6.8) {
    windDisplay = '6.1MW';
  } else {
    windDisplay = '8.2MW';
  }

  // Depot truck charge: starts at 18% during day, rises 46% -> 74% -> 100% overnight
  let chargeContinuous = 18;
  if (hour >= 16.5 && hour < 24) {
    chargeContinuous = 18 + ((hour - 16.5) / 7.5) * 60;
  } else if (hour >= 0 && hour < 3.5) {
    chargeContinuous = 78 + (hour / 3.5) * 22;
  } else if (hour >= 3.5 && hour < 7.5) {
    chargeContinuous = 100;
  } else if (hour >= 7.5 && hour < 9.0) {
    chargeContinuous = 100 - smoothstep(7.5, 9.0, hour) * 82;
  } else {
    chargeContinuous = 18;
  }

  let chargeDisplay: string;
  if (chargeContinuous < 30) {
    chargeDisplay = '18%';
  } else if (chargeContinuous < 60) {
    chargeDisplay = '46%';
  } else if (chargeContinuous < 88) {
    chargeDisplay = '74%';
  } else {
    chargeDisplay = '100%';
  }

  return {
    hour,
    nightProgress,
    solarContinuous,
    solarDisplay,
    windContinuous,
    windDisplay,
    chargeContinuous,
    chargeDisplay,
  };
}

function formatClock(hourRaw: number): string {
  const totalMinutes = Math.round((((hourRaw % 24) + 24) % 24) * 60) % (24 * 60);
  const h24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins.toString().padStart(2, '0')} ${suffix}`;
}

export default function App() {
  // Start in bright midday (12:30 PM -> 6.4kW / 1.8MW / 18%) matching the reference opening frame
  const [simHour, setSimHour] = useState(12.5);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activePlanner, setActivePlanner] = useState<PlannerKind>(null);

  const targetHourRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (targetHourRef.current !== null) {
        const goal = targetHourRef.current;
        setSimHour((prev) => {
          let diff = goal - prev;
          if (diff > 12) diff -= 24;
          if (diff < -12) diff += 24;
          if (Math.abs(diff) < 0.04) {
            targetHourRef.current = null;
            return goal;
          }
          const step = diff * Math.min(1, dt * 4.2);
          return (((prev + step) % 24) + 24) % 24;
        });
      } else if (isPlaying && !prefersReduced) {
        // Smooth ~21-second full 24h cycle
        setSimHour((prev) => (prev + dt * 1.12) % 24);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const state = useMemo(() => computeEnergyState(simHour), [simHour]);
  const t = state.nightProgress;

  // Clean cool-ice daylight stage smoothly shifting to deep blue/purple twilight
  const pageBg = lerpHex('#EEF2F6', '#101229', t);
  const pageRadial = lerpRgba('#FFFFFF', 0.6, '#28235C', 0.55, t);
  const textPrimary = lerpHex('#111827', '#F8FAFC', t);
  const textMuted = lerpHex('#64748B', '#9CA8C7', t);
  const controlBg = lerpHex('#FFFFFF', '#1A1E3E', t);
  const controlBorder = lerpRgba('#0F172A', 0.07, '#94A3B8', 0.16, t);
  const activeSegBg = lerpHex('#111827', '#FBBF24', t);
  const activeSegText = lerpHex('#FFFFFF', '#11132A', t);

  const isNightDominant = t >= 0.5;

  const jumpToDay = () => {
    setIsPlaying(false);
    targetHourRef.current = 12.8;
  };

  const jumpToNight = () => {
    setIsPlaying(false);
    targetHourRef.current = 23.5;
  };

  const handleScrub = (nextVal: number) => {
    targetHourRef.current = null;
    setIsPlaying(false);
    setSimHour(nextVal);
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-center selection:bg-amber-300 selection:text-slate-950"
      style={{
        backgroundColor: pageBg,
        backgroundImage: `radial-gradient(ellipse 75% 50% at 50% 0%, ${pageRadial}, transparent 75%)`,
      }}
    >
      <main className="w-full max-w-[1080px] mx-auto px-5 sm:px-8 py-8 sm:py-10">
        {/* Three Side-by-Side Portrait Energy Cards (Clean Reference Focal Composition) */}
        <section
          aria-label="Renewable energy concepts"
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          <EnergyCard
            title="Sun on the roof"
            description="Runs the house from breakfast and has the battery full by three."
            ctaLabel="Size your roof"
            metricText={state.solarDisplay}
            nightProgress={t}
            variant="solar"
            intensity={clamp(state.solarContinuous / 6.4)}
            scene={
              <SolarHouseScene
                nightProgress={t}
                solarKw={state.solarContinuous}
              />
            }
            onCtaClick={() => setActivePlanner('solar')}
          />

          <EnergyCard
            title="Wind after dark"
            description="When the sun goes down, the turbines on the hill take over."
            ctaLabel="Meet the turbines"
            metricText={state.windDisplay}
            nightProgress={t}
            variant="wind"
            intensity={clamp(state.windContinuous / 8.2)}
            scene={
              <WindHillScene
                nightProgress={t}
                windMw={state.windContinuous}
              />
            }
            onCtaClick={() => setActivePlanner('wind')}
          />

          <EnergyCard
            title="Charged by morning"
            description="Trucks plug in any time and fill up while power is cheapest."
            ctaLabel="Plan a depot"
            metricText={state.chargeDisplay}
            nightProgress={t}
            variant="depot"
            intensity={clamp(state.chargeContinuous / 100)}
            scene={
              <DepotTruckScene
                nightProgress={t}
                chargePercent={state.chargeContinuous}
              />
            }
            onCtaClick={() => setActivePlanner('depot')}
          />
        </section>

        {/* Quiet, Discreet Day / Night & 24-Hour Timeline Bar Below the Cards */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs" style={{ color: textMuted }}>
            Move your cursor across any lawn to scatter and reform the particles.
          </p>

          <div
            className="flex items-center gap-2.5 p-1.5 rounded-2xl"
            style={{
              backgroundColor: controlBg,
              border: `1px solid ${controlBorder}`,
            }}
          >
            <div
              className="flex items-center gap-0.5 p-0.5 rounded-xl"
              style={{ backgroundColor: lerpHex('#F1F5F9', '#11142B', t) }}
              role="group"
              aria-label="Time of day mode"
            >
              <button
                type="button"
                onClick={jumpToDay}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: !isNightDominant ? activeSegBg : 'transparent',
                  color: !isNightDominant ? activeSegText : textMuted,
                }}
              >
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Day</span>
              </button>
              <button
                type="button"
                onClick={jumpToNight}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: isNightDominant ? activeSegBg : 'transparent',
                  color: isNightDominant ? activeSegText : textMuted,
                }}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Night</span>
              </button>
            </div>

            <div className="flex items-center gap-2 px-1.5">
              <input
                type="range"
                min={0}
                max={23.95}
                step={0.05}
                value={state.hour}
                onChange={(e) => handleScrub(Number(e.target.value))}
                aria-label="Scrub time of day"
                className="time-scrubber w-24 sm:w-28 h-1.5 rounded-full"
                style={{
                  color: lerpHex('#F59E0B', '#FDE047', t),
                  backgroundColor: lerpRgba('#0F172A', 0.12, '#94A3B8', 0.25, t),
                }}
              />
              <span
                className="text-xs font-mono tabular-nums font-semibold w-[62px] text-right whitespace-nowrap shrink-0"
                style={{ color: textPrimary }}
              >
                {formatClock(state.hour)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                targetHourRef.current = null;
                setIsPlaying((prev) => !prev);
              }}
              aria-label={isPlaying ? 'Pause day-to-night cycle' : 'Play day-to-night cycle'}
              className="inline-flex items-center justify-center w-8 h-8 rounded-xl transition-colors cursor-pointer shrink-0"
              style={{
                backgroundColor: lerpHex('#F1F5F9', '#252A54', t),
                color: textPrimary,
              }}
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Play className="w-3.5 h-3.5 translate-x-[0.5px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </main>

      <EnergyPlannerModal
        activePlanner={activePlanner}
        nightProgress={t}
        onClose={() => setActivePlanner(null)}
      />
    </div>
  );
}
