import React, { useState } from 'react';
import { Activity, BedDouble, Dumbbell, HeartPulse, Utensils } from 'lucide-react';
import type { KpiMetrics } from '../../types';

interface Props {
  kpis: KpiMetrics;
  onUpdateKpi: (key: keyof KpiMetrics, value: number) => void;
}

const RUNNING_WEEKS = [
  { w: 'W1', km: 6 },
  { w: 'W2', km: 8 },
  { w: 'W3', km: 10 },
  { w: 'W4', km: 12 },
  { w: 'W5', km: 15 },
  { w: 'W6', km: 17 },
  { w: 'W7', km: 20 },
  { w: 'W8', km: 22 },
  { w: 'W9', km: 25 },
  { w: 'W10', km: 27 },
  { w: 'W11', km: 30 },
  { w: 'W12', km: 32 },
];

export const Chapter8Fitness: React.FC<Props> = ({ kpis, onUpdateKpi }) => {
  const [nutritionTab, setNutritionTab] = useState<'morning' | 'meals' | 'recovery'>('morning');

  return (
    <div className="flex h-full flex-col justify-between p-6 lg:p-8 animate-camera-enter overflow-y-auto cinema-scroll">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono-tech uppercase tracking-widest text-emerald-400">
            Physical Infrastructure • Energy & Stamina Engine
          </div>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-white">
            Physical Transformation
          </h2>
        </div>

        <div className="flex items-center gap-2.5 text-xs font-mono-tech">
          <span className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-200">
            <BedDouble className="h-4 w-4 text-emerald-400" />
            7.5–8h Sleep Standard
          </span>
        </div>
      </div>

      <div className="my-3 grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        {/* Left: Running Progression Chart + Interactive Fitness Telemetry */}
        <div className="lg:col-span-7 flex flex-col gap-3.5">
          {/* Running Distance Progression */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-slate-300">
                <Activity className="h-4 w-4 text-emerald-400" />
                Beginner Running & Cardio Endurance Ramp (km/week)
              </span>
              <span className="text-xs font-mono-tech text-emerald-300">
                Total Logged: {kpis.runningDistanceKm} km
              </span>
            </div>

            <div className="flex items-end justify-between gap-1.5 h-32 pt-3 border-b border-slate-800 pb-2">
              {RUNNING_WEEKS.map((item) => {
                const hPct = Math.round((item.km / 34) * 100);
                return (
                  <div key={item.w} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[9px] font-mono-tech text-slate-400">{item.km}</span>
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-emerald-600/80 via-emerald-400/85 to-sky-400 transition-all duration-500"
                      style={{ height: `${hPct}%` }}
                    />
                    <span className="text-[9px] font-mono-tech text-slate-500">{item.w}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Strength, Running & Sleep Controls */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Running (km)</span>
                <span className="font-mono-tech text-emerald-300">{kpis.runningDistanceKm}</span>
              </div>
              <input
                type="range"
                min={0}
                max={400}
                value={kpis.runningDistanceKm}
                onChange={(e) => onUpdateKpi('runningDistanceKm', Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Strength Sessions</span>
                <span className="font-mono-tech text-sky-300">{kpis.strengthSessions}</span>
              </div>
              <input
                type="range"
                min={0}
                max={150}
                value={kpis.strengthSessions}
                onChange={(e) => onUpdateKpi('strengthSessions', Number(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Sleep Consistency</span>
                <span className="font-mono-tech text-violet-300">{kpis.sleepConsistencyPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={kpis.sleepConsistencyPct}
                onChange={(e) => onUpdateKpi('sleepConsistencyPct', Number(e.target.value))}
                className="w-full accent-violet-400 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right: Training Split & Affordable PG Nutrition */}
        <div className="lg:col-span-5 flex flex-col gap-3.5">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
            <div className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-slate-300 mb-3">
              <Dumbbell className="h-4 w-4 text-sky-400" />
              Weekly Physical Protocol
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <div className="font-semibold text-white">Strength & Bodyweight</div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Push-ups, pull-ups, squats, planks, progressive overload 3–4x/wk.
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <div className="font-semibold text-white">Mobility & Recovery</div>
                <div className="mt-1 text-[11px] text-slate-400">
                  Hip flexors, thoracic spine stretch & active walk days after long coding.
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-slate-300">
                  <Utensils className="h-4 w-4 text-amber-400" />
                  Affordable PG Nutrition
                </span>
                <div className="flex gap-1 text-[10px] font-mono-tech">
                  {(['morning', 'meals', 'recovery'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setNutritionTab(t)}
                      className={`rounded-md px-2 py-0.5 uppercase cursor-pointer ${
                        nutritionTab === t
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {nutritionTab === 'morning' && (
                <p className="text-xs text-slate-300 leading-relaxed">
                  Hydration on wake-up, soaked sprouts / peanuts / eggs or paneer bhurji, oats or poha, seasonal fruit — high protein without breaking a student PG budget.
                </p>
              )}
              {nutritionTab === 'meals' && (
                <p className="text-xs text-slate-300 leading-relaxed">
                  Prioritize dal + curd/buttermilk + soya chunks / eggs / paneer alongside PG roti-rice; minimize deep-fried snacks and sugary sodas between lectures.
                </p>
              )}
              {nutritionTab === 'recovery' && (
                <p className="text-xs text-slate-300 leading-relaxed">
                  3L+ daily water, warm light dinner 90 min before bed, zero caffeine after 4 PM, protecting the 7.5–8 hour sleep window.
                </p>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2.5 text-[11px] font-mono-tech text-slate-400">
              <span className="flex items-center gap-1.5">
                <HeartPulse className="h-3.5 w-3.5 text-rose-400" />
                Overall Fitness Progress
              </span>
              <span className="text-emerald-300 font-semibold">{kpis.fitnessProgressPct}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
