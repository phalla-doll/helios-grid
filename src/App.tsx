import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CycleController } from './components/CycleController';
import { EnergyCard } from './components/EnergyCard';
import { EnergyPlannerModal, PlannerKind } from './components/EnergyPlannerModal';
import { SolarHouseScene } from './components/scenes/SolarHouseScene';
import { WindHillScene } from './components/scenes/WindHillScene';
import { DepotTruckScene } from './components/scenes/DepotTruckScene';
import { clamp, lerpHex, lerpHex3, lerpRgba, smoothstep } from './utils/color';

function easeInOutCubic(x: number): number {
  const k = clamp(x, 0, 1);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}

function computeEnergyState(hourRaw: number) {
  const hour = ((hourRaw % 24) + 24) % 24;

  // 0 = crisp day, 1 = deep blue/purple night
  let nightProgress = 0;
  if (hour >= 17.0 && hour < 20.4) {
    nightProgress = smoothstep(17.0, 20.4, hour);
  } else if (hour >= 20.4 || hour < 4.8) {
    nightProgress = 1;
  } else if (hour >= 4.8 && hour < 8.0) {
    nightProgress = 1 - smoothstep(4.8, 8.0, hour);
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

interface HourTween {
  startHour: number;
  deltaHour: number;
  startTime: number;
  durationMs: number;
}

export default function App() {
  // Start in bright midday (12:30 PM -> 6.4kW / 1.8MW / 18%)
  const [simHour, setSimHour] = useState(12.5);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activePlanner, setActivePlanner] = useState<PlannerKind>(null);

  const simHourRef = useRef(simHour);
  simHourRef.current = simHour;

  // Cinematic ease-in-out tween when jumping to Day, Night, or clicking the horizon track
  const tweenRef = useRef<HourTween | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const activeTween = tweenRef.current;
      if (activeTween) {
        const elapsed = now - activeTween.startTime;
        const rawProgress = clamp(elapsed / activeTween.durationMs, 0, 1);
        const eased = easeInOutCubic(rawProgress);
        const next = (((activeTween.startHour + activeTween.deltaHour * eased) % 24) + 24) % 24;
        setSimHour(next);
        if (rawProgress >= 1) {
          tweenRef.current = null;
        }
      } else if (isPlaying && !prefersReduced) {
        // Gentle ~21.5-second full 24-hour cycle
        setSimHour((prev) => (prev + dt * 1.12) % 24);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const state = useMemo(() => computeEnergyState(simHour), [simHour]);
  const t = state.nightProgress;

  // Rich three-stop Day -> Twilight -> Deep Night stage atmosphere (never muddy gray at dusk!)
  const pageBg = lerpHex3('#EEF2F6', '#3A3E73', '#101229', t);
  // Subtle warm twilight horizon glow peaking right at mid-dusk (t = 0.5)
  const twilightStrength = Math.sin(t * Math.PI);
  const pageTopGlow = lerpRgba('#FFFFFF', 0.62, '#2B2666', 0.6, t);
  const twilightWarmGlow = `rgba(251, 146, 60, ${(twilightStrength * 0.16).toFixed(3)})`;
  const textMuted = lerpHex('#64748B', '#9CA8C7', t);

  const handleJumpToHour = (targetHour: number) => {
    setIsPlaying(false);
    const current = simHourRef.current;
    // Shortest smooth angular path across the 24-hour cycle
    let delta = targetHour - current;
    if (delta > 12) delta -= 24;
    if (delta < -12) delta += 24;

    if (Math.abs(delta) < 0.05) {
      tweenRef.current = null;
      setSimHour(targetHour);
      return;
    }

    const durationMs = Math.round(480 + (Math.abs(delta) / 12) * 820);
    tweenRef.current = {
      startHour: current,
      deltaHour: delta,
      startTime: performance.now(),
      durationMs,
    };
  };

  const handleScrubHour = (nextHour: number) => {
    tweenRef.current = null;
    setIsPlaying(false);
    setSimHour(nextHour);
  };

  const handleTogglePlay = () => {
    tweenRef.current = null;
    setIsPlaying((prev) => !prev);
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-center selection:bg-amber-300 selection:text-slate-950"
      style={{
        backgroundColor: pageBg,
        backgroundImage: `radial-gradient(ellipse 75% 48% at 50% 0%, ${pageTopGlow}, transparent 74%), radial-gradient(ellipse 90% 45% at 50% 100%, ${twilightWarmGlow}, transparent 70%)`,
      }}
    >
      <main className="w-full max-w-[1080px] mx-auto px-5 sm:px-8 py-8 sm:py-10">
        {/* Three Side-by-Side Portrait Energy Cards */}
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

        {/* Bespoke Celestial Horizon Controller & Subtle Interaction Hint */}
        <div className="mt-7 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs" style={{ color: textMuted }}>
            Move your cursor across any lawn to scatter and reform the particles.
          </p>

          <CycleController
            hour={state.hour}
            nightProgress={t}
            isPlaying={isPlaying}
            onJumpToHour={handleJumpToHour}
            onScrubHour={handleScrubHour}
            onTogglePlay={handleTogglePlay}
          />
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
