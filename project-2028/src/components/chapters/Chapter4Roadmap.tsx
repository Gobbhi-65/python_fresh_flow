import React, { useState } from 'react';
import { CalendarRange, CheckCircle2, Circle, Flag } from 'lucide-react';
import { SEMESTER_PLANS } from '../../data/projectData';
import { cinemaAudio } from '../../audio/cinemaAudio';

interface Props {
  completedMilestones: Record<string, boolean>;
  onToggleMilestone: (id: string) => void;
}

export const Chapter4Roadmap: React.FC<Props> = ({
  completedMilestones,
  onToggleMilestone,
}) => {
  const [selectedSemId, setSelectedSemId] = useState<'sem2' | 'sem3' | 'sem4'>('sem2');

  const activePlan = SEMESTER_PLANS.find((s) => s.id === selectedSemId) ?? SEMESTER_PLANS[0];

  const getSemProgress = (id: 'sem2' | 'sem3' | 'sem4') => {
    const sem = SEMESTER_PLANS.find((s) => s.id === id);
    if (!sem) return { done: 0, total: 0, pct: 0 };
    const done = sem.milestones.filter((m) => completedMilestones[m.id]).length;
    const total = sem.milestones.length;
    return { done, total, pct: Math.round((done / total) * 100) };
  };

  return (
    <div className="flex h-full flex-col justify-between p-6 lg:p-8 animate-camera-enter overflow-y-auto cinema-scroll">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono-tech uppercase tracking-widest text-sky-400">
            Interactive Two-Year Execution Architecture
          </div>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-white">
            Semester-by-Semester Roadmap
          </h2>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/75 px-3.5 py-2 text-xs font-mono-tech text-slate-300">
          <CalendarRange className="h-4 w-4 text-violet-400" />
          Click a Semester & Check Off Milestones
        </div>
      </div>

      {/* Interactive Semester Timeline Selector */}
      <div className="my-4 relative">
        <div className="hidden md:block absolute top-1/2 left-10 right-10 h-0.5 -translate-y-1/2 bg-gradient-to-r from-sky-500/40 via-violet-500/40 to-emerald-500/40" />
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {SEMESTER_PLANS.map((sem) => {
            const active = sem.id === selectedSemId;
            const prog = getSemProgress(sem.id);
            return (
              <button
                key={sem.id}
                onClick={() => {
                  cinemaAudio.playSfx('transition');
                  setSelectedSemId(sem.id);
                }}
                className={`relative text-left rounded-2xl border p-4 transition-all cursor-pointer backdrop-blur-md ${
                  active
                    ? 'border-sky-400 bg-slate-900/95 shadow-[0_0_28px_rgba(56,189,248,0.22)] scale-[1.01]'
                    : 'border-slate-800 bg-slate-950/75 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono-tech">
                  <span className={active ? 'text-sky-300 font-semibold' : 'text-slate-400'}>
                    {sem.code}
                  </span>
                  <span className="text-slate-400">{sem.window}</span>
                </div>
                <div className="mt-1 font-display text-base font-bold text-white">{sem.title}</div>
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 to-violet-400 transition-all duration-300"
                      style={{ width: `${prog.pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-mono-tech text-slate-300">
                    {prog.done}/{prog.total}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Expanded Active Semester Panel */}
      <div className="flex-1 rounded-2xl border border-slate-800/90 bg-slate-950/80 p-5 backdrop-blur-md flex flex-col justify-between">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4 pb-3 border-b border-slate-800/80">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="rounded-md bg-violet-500/20 border border-violet-400/30 px-2.5 py-0.5 text-[10px] font-mono-tech text-violet-200">
                {activePlan.targetBadge}
              </span>
              <span className="text-xs font-mono-tech text-sky-300">{activePlan.window}</span>
            </div>
            <p className="mt-2 text-xs lg:text-sm text-slate-300 leading-relaxed">
              {activePlan.objective}
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-mono-tech text-emerald-300">
            <Flag className="h-4 w-4" />
            {getSemProgress(activePlan.id).pct}% Complete
          </div>
        </div>

        {/* Milestones Checklist Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {activePlan.milestones.map((m) => {
            const done = Boolean(completedMilestones[m.id]);
            return (
              <button
                key={m.id}
                onClick={() => {
                  cinemaAudio.playSfx(done ? 'click' : 'unlock');
                  onToggleMilestone(m.id);
                }}
                className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  done
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-slate-800 bg-slate-900/55 hover:border-sky-500/40'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <div
                    className={`text-xs font-semibold ${
                      done ? 'text-emerald-200' : 'text-slate-100'
                    }`}
                  >
                    {m.label}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400 leading-snug">{m.detail}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
