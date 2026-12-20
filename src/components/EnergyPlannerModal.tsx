import React, { useEffect, useState } from 'react';
import { X, Check } from 'lucide-react';
import { lerpHex, lerpHex3, lerpRgba } from '../utils/color';

export type PlannerKind = 'solar' | 'wind' | 'depot' | null;

interface EnergyPlannerModalProps {
  activePlanner: PlannerKind;
  nightProgress: number;
  onClose: () => void;
}

export const EnergyPlannerModal: React.FC<EnergyPlannerModalProps> = ({
  activePlanner,
  nightProgress,
  onClose,
}) => {
  // Solar planner state
  const [panelCount, setPanelCount] = useState(16);
  const [batteryKwh, setBatteryKwh] = useState(13.5);

  // Wind planner state
  const [windSpeedMs, setWindSpeedMs] = useState(11.5);
  const [turbineCount, setTurbineCount] = useState(3);

  // Depot planner state
  const [truckCount, setTruckCount] = useState(8);
  const [chargerKw, setChargerKw] = useState(350);

  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setSavedNotice(false);
  }, [activePlanner]);

  useEffect(() => {
    if (!activePlanner) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePlanner, onClose]);

  if (!activePlanner) return null;

  const t = nightProgress;
  const surfaceBg = lerpHex3('#FFFFFF', '#262B54', '#181C3A', t);
  const subtleBg = lerpHex3('#F4F6FA', '#1D2245', '#11142B', t);
  const borderColor = lerpRgba('#0F172A', 0.1, '#94A3B8', 0.18, t);
  const titleColor = lerpHex('#0F172A', '#F8FAFC', t);
  const mutedColor = lerpHex('#525B6B', '#A3AEC8', t);
  const accentColor = lerpHex('#111827', '#FBBF24', t);
  const accentText = lerpHex('#FFFFFF', '#11132A', t);

  // Derived real calculations
  const solarPeakKw = Number((panelCount * 0.4).toFixed(1));
  const dailySolarKwh = Math.round(solarPeakKw * 4.7);
  const fullHour = Math.max(11, Math.min(16, Math.round(10.5 + (batteryKwh / solarPeakKw) * 1.9)));
  const fullTimeLabel = fullHour === 12 ? '12:00 PM' : `${fullHour > 12 ? fullHour - 12 : fullHour}:00 PM`;
  const annualSavings = Math.round(dailySolarKwh * 365 * 0.21);

  // Wind calculations (cubic power curve clamped between cut-in 3m/s and rated 13m/s)
  const effectiveRatio =
    windSpeedMs < 3
      ? 0
      : windSpeedMs >= 13
      ? 1
      : Math.pow((windSpeedMs - 3) / 10, 2.2);
  const windOutputMw = Number((turbineCount * 3.0 * effectiveRatio).toFixed(1));
  const homesPowered = Math.round(windOutputMw * 780);
  const rotorRpm = windSpeedMs < 3 ? 0 : Math.round(6 + effectiveRatio * 11);

  // Depot calculations (each semi-truck ~500 kWh usable overnight refill)
  const fleetEnergyKwh = truckCount * 420;
  const chargeHours = Number((420 / chargerKw).toFixed(1));
  const overnightSavings = Math.round(fleetEnergyKwh * 0.14);

  const headings: Record<Exclude<PlannerKind, null>, { title: string; subtitle: string; cta: string }> = {
    solar: {
      title: 'Size your roof',
      subtitle: 'Estimate peak daytime generation and home battery fill time for your roof.',
      cta: 'Save roof estimate',
    },
    wind: {
      title: 'Meet the turbines',
      subtitle: 'Inspect nocturnal ridge output across changing hillside wind speeds.',
      cta: 'Save site profile',
    },
    depot: {
      title: 'Plan a depot',
      subtitle: 'Schedule overnight fleet charging windows while off-peak grid rates are lowest.',
      cta: 'Save depot plan',
    },
  };

  const current = headings[activePlanner];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/55 backdrop-blur-[3px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="planner-modal-title"
    >
      <div
        className="w-full max-w-lg rounded-[24px] p-7 sm:p-8 shadow-2xl"
        style={{
          backgroundColor: surfaceBg,
          border: `1px solid ${borderColor}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3
              id="planner-modal-title"
              className="text-2xl font-bold tracking-[-0.02em]"
              style={{ color: titleColor }}
            >
              {current.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed" style={{ color: mutedColor }}>
              {current.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close planner"
            className="p-2 rounded-full transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
            style={{ color: mutedColor, backgroundColor: subtleBg }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Controls */}
        <div className="mt-6 space-y-5">
          {activePlanner === 'solar' && (
            <>
              <div>
                <div className="flex items-center justify-between text-sm font-medium">
                  <label htmlFor="solar-panels-range" style={{ color: titleColor }}>
                    Rooftop solar panels
                  </label>
                  <span className="font-mono tabular-nums" style={{ color: mutedColor }}>
                    {panelCount} panels
                  </span>
                </div>
                <input
                  id="solar-panels-range"
                  type="range"
                  min={8}
                  max={28}
                  step={2}
                  value={panelCount}
                  onChange={(e) => {
                    setPanelCount(Number(e.target.value));
                    setSavedNotice(false);
                  }}
                  className="time-scrubber mt-2.5 w-full h-2 rounded-full"
                  style={{
                    color: '#F97316',
                    background: `linear-gradient(90deg, #F97316 ${((panelCount - 8) / 20) * 100}%, ${borderColor} ${((panelCount - 8) / 20) * 100}%)`,
                  }}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-sm font-medium">
                  <span style={{ color: titleColor }}>Home battery capacity</span>
                  <span className="font-mono tabular-nums" style={{ color: mutedColor }}>
                    {batteryKwh} kWh
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {[10, 13.5, 27].map((cap) => {
                    const selected = batteryKwh === cap;
                    return (
                      <button
                        key={cap}
                        type="button"
                        onClick={() => {
                          setBatteryKwh(cap);
                          setSavedNotice(false);
                        }}
                        className="py-2 px-3 rounded-xl text-xs font-semibold font-mono tabular-nums transition-colors cursor-pointer"
                        style={{
                          backgroundColor: selected ? accentColor : subtleBg,
                          color: selected ? accentText : titleColor,
                          border: `1px solid ${selected ? accentColor : borderColor}`,
                        }}
                      >
                        {cap} kWh
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className="grid grid-cols-3 gap-4 rounded-2xl p-4"
                style={{ backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}
              >
                <div>
                  <div className="text-xs" style={{ color: mutedColor }}>Peak output</div>
                  <div className="mt-1 text-lg font-bold font-mono tabular-nums" style={{ color: titleColor }}>
                    {solarPeakKw}kW
                  </div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: mutedColor }}>Battery full</div>
                  <div className="mt-1 text-lg font-bold font-mono tabular-nums" style={{ color: titleColor }}>
                    {fullTimeLabel}
                  </div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: mutedColor }}>Est. savings</div>
                  <div className="mt-1 text-lg font-bold font-mono tabular-nums" style={{ color: titleColor }}>
                    ${annualSavings.toLocaleString()}/yr
                  </div>
                </div>
              </div>
            </>
          )}

          {activePlanner === 'wind' && (
            <>
              <div>
                <div className="flex items-center justify-between text-sm font-medium">
                  <label htmlFor="wind-speed-range" style={{ color: titleColor }}>
                    Ridge wind speed
                  </label>
                  <span className="font-mono tabular-nums" style={{ color: mutedColor }}>
                    {windSpeedMs.toFixed(1)} m/s
                  </span>
                </div>
                <input
                  id="wind-speed-range"
                  type="range"
                  min={3}
                  max={16}
                  step={0.5}
                  value={windSpeedMs}
                  onChange={(e) => {
                    setWindSpeedMs(Number(e.target.value));
                    setSavedNotice(false);
                  }}
                  className="time-scrubber mt-2.5 w-full h-2 rounded-full"
                  style={{
                    color: '#38BDF8',
                    background: `linear-gradient(90deg, #38BDF8 ${((windSpeedMs - 3) / 13) * 100}%, ${borderColor} ${((windSpeedMs - 3) / 13) * 100}%)`,
                  }}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-sm font-medium">
                  <span style={{ color: titleColor }}>Hillside turbines</span>
                  <span className="font-mono tabular-nums" style={{ color: mutedColor }}>
                    {turbineCount} units
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-4 gap-2">
                  {[1, 2, 3, 5].map((cnt) => {
                    const selected = turbineCount === cnt;
                    return (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => {
                          setTurbineCount(cnt);
                          setSavedNotice(false);
                        }}
                        className="py-2 px-3 rounded-xl text-xs font-semibold font-mono tabular-nums transition-colors cursor-pointer"
                        style={{
                          backgroundColor: selected ? accentColor : subtleBg,
                          color: selected ? accentText : titleColor,
                          border: `1px solid ${selected ? accentColor : borderColor}`,
                        }}
                      >
                        {cnt}× 3MW
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className="grid grid-cols-3 gap-4 rounded-2xl p-4"
                style={{ backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}
              >
                <div>
                  <div className="text-xs" style={{ color: mutedColor }}>Live output</div>
                  <div className="mt-1 text-lg font-bold font-mono tabular-nums" style={{ color: titleColor }}>
                    {windOutputMw}MW
                  </div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: mutedColor }}>Homes powered</div>
                  <div className="mt-1 text-lg font-bold font-mono tabular-nums" style={{ color: titleColor }}>
                    {homesPowered.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: mutedColor }}>Rotor speed</div>
                  <div className="mt-1 text-lg font-bold font-mono tabular-nums" style={{ color: titleColor }}>
                    {rotorRpm} RPM
                  </div>
                </div>
              </div>
            </>
          )}

          {activePlanner === 'depot' && (
            <>
              <div>
                <div className="flex items-center justify-between text-sm font-medium">
                  <label htmlFor="depot-trucks-range" style={{ color: titleColor }}>
                    Electric semi-trucks
                  </label>
                  <span className="font-mono tabular-nums" style={{ color: mutedColor }}>
                    {truckCount} trucks
                  </span>
                </div>
                <input
                  id="depot-trucks-range"
                  type="range"
                  min={2}
                  max={20}
                  step={1}
                  value={truckCount}
                  onChange={(e) => {
                    setTruckCount(Number(e.target.value));
                    setSavedNotice(false);
                  }}
                  className="time-scrubber mt-2.5 w-full h-2 rounded-full"
                  style={{
                    color: '#3B82F6',
                    background: `linear-gradient(90deg, #3B82F6 ${((truckCount - 2) / 18) * 100}%, ${borderColor} ${((truckCount - 2) / 18) * 100}%)`,
                  }}
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-sm font-medium">
                  <span style={{ color: titleColor }}>Charger bay power</span>
                  <span className="font-mono tabular-nums" style={{ color: mutedColor }}>
                    {chargerKw} kW DC
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {[150, 350, 750].map((kw) => {
                    const selected = chargerKw === kw;
                    return (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => {
                          setChargerKw(kw);
                          setSavedNotice(false);
                        }}
                        className="py-2 px-3 rounded-xl text-xs font-semibold font-mono tabular-nums transition-colors cursor-pointer"
                        style={{
                          backgroundColor: selected ? accentColor : subtleBg,
                          color: selected ? accentText : titleColor,
                          border: `1px solid ${selected ? accentColor : borderColor}`,
                        }}
                      >
                        {kw} kW
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className="grid grid-cols-3 gap-4 rounded-2xl p-4"
                style={{ backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}
              >
                <div>
                  <div className="text-xs" style={{ color: mutedColor }}>18% → 100%</div>
                  <div className="mt-1 text-lg font-bold font-mono tabular-nums" style={{ color: titleColor }}>
                    {chargeHours} hrs
                  </div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: mutedColor }}>Night load</div>
                  <div className="mt-1 text-lg font-bold font-mono tabular-nums" style={{ color: titleColor }}>
                    {(fleetEnergyKwh / 1000).toFixed(1)} MWh
                  </div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: mutedColor }}>Off-peak saved</div>
                  <div className="mt-1 text-lg font-bold font-mono tabular-nums" style={{ color: titleColor }}>
                    ${overnightSavings}/night
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="mt-7 flex items-center justify-between gap-3">
          {savedNotice ? (
            <span
              className="inline-flex items-center gap-1.5 text-sm font-medium"
              style={{ color: lerpHex('#059669', '#FDE047', t) }}
            >
              <Check className="w-4 h-4" />
              Estimate saved to session
            </span>
          ) : (
            <span className="text-xs" style={{ color: mutedColor }}>
              Calculations update in real time
            </span>
          )}
          <button
            type="button"
            onClick={() => setSavedNotice(true)}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: accentColor,
              color: accentText,
            }}
          >
            {current.cta}
          </button>
        </div>
      </div>
    </div>
  );
};
