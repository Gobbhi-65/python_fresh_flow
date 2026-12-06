import React from 'react';
import { Award, CheckCircle2, LayoutDashboard, RotateCcw } from 'lucide-react';
import { cinemaAudio } from '../../audio/cinemaAudio';

interface Props {
  onReplayAll: () => void;
  onOpenKpis: () => void;
}

const GRADUATION_OUTCOMES = [
  'MCA Graduate (AI & ML Specialization)',
  'Strong Software Engineering Skills',
  'Verified Internship Experience',
  'Production-Quality Deployed Projects',
  '9.0+ CGPA Academic Ambition',
  'Strong DSA & Core CS Fundamentals',
  'Physically Healthy & Energetic',
  'Disciplined & Financially Responsible',
  'Ready for a Professional SDE Career',
];

export const Chapter12Graduation: React.FC<Props> = ({ onReplayAll, onOpenKpis }) => {
  return (
    <div className="relative flex h-full flex-col justify-between p-6 lg:p-8 animate-camera-enter overflow-y-auto cinema-scroll">
      {/* Outcome Synthesis Grid */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <div className="text-[11px] font-mono-tech uppercase tracking-widest text-emerald-400">
              2028 Target State Realized
            </div>
            <h2 className="font-display text-2xl lg:text-3xl font-bold text-white">
              Graduation 2028 — Complete Transformation
            </h2>
          </div>
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-mono-tech text-emerald-300">
            <Award className="h-4 w-4" />
            MISSION COMPLETE SPEC
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {GRADUATION_OUTCOMES.map((item, idx) => (
            <div
              key={item}
              className="flex items-center gap-2.5 rounded-xl border border-slate-800/90 bg-slate-950/80 px-3.5 py-2.5 backdrop-blur-sm"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
              <div className="text-xs font-medium text-slate-100">
                <span className="font-mono-tech text-[10px] text-sky-400 mr-1.5">
                  0{idx + 1}
                </span>
                {item}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cinematic End Screen */}
      <div className="my-4 rounded-3xl border border-sky-500/30 bg-gradient-to-br from-slate-950 via-[#0a1024] to-slate-950 p-6 lg:p-8 text-center shadow-[0_0_60px_rgba(56,189,248,0.14)]">
        <div className="text-xs font-mono-tech tracking-[0.35em] text-sky-400 uppercase mb-2">
          PROJECT 2028
        </div>
        <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight">
          BUILD CONSISTENCY.{' '}
          <span className="text-sky-400">BUILD SKILLS.</span>{' '}
          <span className="bg-gradient-to-r from-violet-400 to-emerald-300 bg-clip-text text-transparent">
            BUILD YOUR FUTURE.
          </span>
        </h3>
        <p className="mt-3 font-mono-tech text-xs tracking-[0.2em] uppercase text-slate-300">
          Two Years. One Mission. A Completely Different Future.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => {
              cinemaAudio.playSfx('transition');
              onReplayAll();
            }}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 px-5 py-2.5 text-xs font-mono-tech font-semibold text-white hover:opacity-95 shadow-[0_0_24px_rgba(56,189,248,0.3)] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Replay Full Documentary
          </button>
          <button
            onClick={() => {
              cinemaAudio.playSfx('click');
              onOpenKpis();
            }}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-5 py-2.5 text-xs font-mono-tech text-slate-200 hover:border-sky-400 hover:text-white cursor-pointer"
          >
            <LayoutDashboard className="h-4 w-4 text-sky-400" />
            Open Live KPI Command Center
          </button>
        </div>
      </div>
    </div>
  );
};
