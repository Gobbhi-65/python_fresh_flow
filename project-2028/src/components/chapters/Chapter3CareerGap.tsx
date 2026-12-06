import React, { useState } from 'react';
import { ArrowUpRight, Gauge, SlidersHorizontal } from 'lucide-react';
import { CAREER_PILLARS } from '../../data/projectData';
import { cinemaAudio } from '../../audio/cinemaAudio';

interface Props {
  elapsed: number;
}

export const Chapter3CareerGap: React.FC<Props> = ({ elapsed }) => {
  // Interactive horizon scrubber: 0 = Dec 2026 Baseline, 50 = Mid-2027 Internship-Ready, 100 = 2028 Job-Ready
  const [horizon, setHorizon] = useState<number>(68);
  const [useManual, setUseManual] = useState(false);

  const effectiveProgress = useManual
    ? horizon
    : Math.min(100, Math.round((elapsed / 26) * 100));

  const interpolate = (base: number, intern: number, job: number, tPct: number) => {
    if (tPct <= 50) {
      const k = tPct / 50;
      return Math.round(base + (intern - base) * k);
    }
    const k = (tPct - 50) / 50;
    return Math.round(intern + (job - intern) * k);
  };

  const phaseLabel =
    effectiveProgress < 30
      ? 'DEC 2026 BASELINE'
      : effectiveProgress < 75
        ? 'SEM 2–3: INTERNSHIP-READY TRAJECTORY'
        : '2028: FULL-TIME SDE JOB-READY';

  return (
    <div className="flex h-full flex-col justify-between p-6 lg:p-8 animate-camera-enter overflow-y-auto cinema-scroll">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono-tech uppercase tracking-widest text-sky-400">
            Six Pillars of Engineering Readiness
          </div>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-white">
            Closing the Career Gap
          </h2>
        </div>

        {/* Interactive Progression Scrubber */}
        <div className="flex items-center gap-4 rounded-2xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs font-mono-tech text-slate-300">
            <SlidersHorizontal className="h-3.5 w-3.5 text-sky-400" />
            <span>Simulation:</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={effectiveProgress}
            onChange={(e) => {
              setUseManual(true);
              setHorizon(Number(e.target.value));
            }}
            className="w-36 accent-sky-400 cursor-pointer"
            aria-label="Career progression simulation slider"
          />
          <span className="rounded-md bg-sky-500/15 border border-sky-500/30 px-2.5 py-0.5 text-[11px] font-mono-tech text-sky-300">
            {phaseLabel}
          </span>
          {useManual && (
            <button
              onClick={() => {
                cinemaAudio.playSfx('click');
                setUseManual(false);
              }}
              className="text-[10px] font-mono-tech text-slate-400 hover:text-white underline cursor-pointer"
            >
              Sync Playback
            </button>
          )}
        </div>
      </div>

      {/* 6 Pillars Grid */}
      <div className="my-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CAREER_PILLARS.map((pillar, idx) => {
          const val = interpolate(pillar.baseline, pillar.internshipReady, pillar.jobReady, effectiveProgress);
          const status =
            val >= 85 ? 'JOB-READY' : val >= 72 ? 'INTERNSHIP-READY' : 'BUILDING';
          const statusColor =
            val >= 85
              ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30'
              : val >= 72
                ? 'text-sky-300 bg-sky-500/15 border-sky-500/30'
                : 'text-amber-300 bg-amber-500/15 border-amber-500/30';

          return (
            <div
              key={pillar.id}
              className="group rounded-2xl border border-slate-800/90 bg-slate-950/75 p-4 backdrop-blur-md hover:border-sky-500/40 transition-all"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="text-[10px] font-mono-tech text-slate-500">PILLAR 0{idx + 1}</div>
                  <h3 className="font-display text-base font-semibold text-white">{pillar.title}</h3>
                </div>
                <span className={`rounded-md border px-2 py-0.5 text-[10px] font-mono-tech ${statusColor}`}>
                  {status}
                </span>
              </div>

              {/* Animated Progress Bar */}
              <div className="mt-2 mb-3">
                <div className="flex justify-between text-[11px] font-mono-tech mb-1">
                  <span className="text-slate-400">Baseline {pillar.baseline}%</span>
                  <span className="text-white font-semibold">{val}%</span>
                  <span className="text-violet-300">Target {pillar.jobReady}%</span>
                </div>
                <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-900 border border-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 transition-all duration-300"
                    style={{ width: `${val}%` }}
                  />
                  {/* Internship threshold marker */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-emerald-400/80"
                    style={{ left: `${pillar.internshipReady}%` }}
                    title={`Internship-Ready Gate: ${pillar.internshipReady}%`}
                  />
                </div>
              </div>

              <ul className="space-y-1.5 text-xs text-slate-300">
                {pillar.items.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <ArrowUpRight className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Footer note */}
      <div className="flex items-center justify-between text-[11px] font-mono-tech text-slate-400 border-t border-slate-800/80 pt-3">
        <span className="flex items-center gap-1.5">
          <Gauge className="h-3.5 w-3.5 text-emerald-400" />
          Green vertical marker indicates Internship-Ready threshold per pillar.
        </span>
        <span className="text-slate-500">SIMULATED TRAJECTORY MODEL</span>
      </div>
    </div>
  );
};
