import React from 'react';
import { BookOpen, CheckCircle2, Circle, Coins, Mic, ShieldAlert, Sparkles, UserCheck } from 'lucide-react';
import { cinemaAudio } from '../../audio/cinemaAudio';

interface Props {
  personalHabits: Record<string, boolean>;
  onToggleHabit: (id: string) => void;
}

const HABIT_MODULES = [
  {
    id: 'reading',
    title: 'Reading Before Sleeping',
    icon: BookOpen,
    schedule: '22:00 – 22:30 Daily',
    impact: 'Replaces late-night doomscrolling with deep focus & vocabulary growth.',
  },
  {
    id: 'english',
    title: 'English Communication',
    icon: Sparkles,
    schedule: '15–20 min Daily',
    impact: 'Thinking out loud while explaining code & trade-offs clearly.',
  },
  {
    id: 'speaking',
    title: 'Public Speaking',
    icon: Mic,
    schedule: 'Weekly Seminar / Peer Demo',
    impact: 'Presenting project architectures calmly without stage anxiety.',
  },
  {
    id: 'confidence',
    title: 'Grounded Confidence',
    icon: UserCheck,
    schedule: 'Compounded Daily',
    impact: 'Quiet self-assurance earned through kept promises and preparation.',
  },
  {
    id: 'finance',
    title: 'Financial Discipline',
    icon: Coins,
    schedule: 'Weekly PG Budget Audit',
    impact: 'Tracking monthly expenses, eliminating impulse leaks, building savings habits.',
  },
  {
    id: 'socialControl',
    title: 'Social Media Control',
    icon: ShieldAlert,
    schedule: 'Strict < 2.5h Screen Cap',
    impact: 'App timers, zero reels/shorts during work blocks, intentional consumption.',
  },
  {
    id: 'independence',
    title: 'Personal Independence',
    icon: CheckCircle2,
    schedule: 'OS Ownership Mindset',
    impact: 'Managing health, studies, PG logistics & career pipeline autonomously.',
  },
];

export const Chapter9Personal: React.FC<Props> = ({ personalHabits, onToggleHabit }) => {
  const activeCount = HABIT_MODULES.filter((h) => personalHabits[h.id]).length;
  const integrationPct = Math.round((activeCount / HABIT_MODULES.length) * 100);

  return (
    <div className="flex h-full flex-col justify-between p-6 lg:p-8 animate-camera-enter overflow-y-auto cinema-scroll">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono-tech uppercase tracking-widest text-violet-400">
            Character & Cognitive Hygiene
          </div>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-white">
            Personal Development Daemons
          </h2>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-2 font-mono-tech text-xs">
          <span className="text-slate-300">OS Integration:</span>
          <span className="font-bold text-violet-300">
            {activeCount}/{HABIT_MODULES.length} Active ({integrationPct}%)
          </span>
        </div>
      </div>

      {/* Integration Progress Beam */}
      <div className="my-3 rounded-xl border border-slate-800 bg-slate-950/75 p-3">
        <div className="flex justify-between text-[11px] font-mono-tech text-slate-400 mb-1.5">
          <span>HABIT KERNEL INSTALLATION (CLICK CARDS TO TOGGLE ACTIVE HABITS)</span>
          <span className="text-sky-300">{integrationPct}% LOCKED IN</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-sky-400 to-emerald-400 transition-all duration-500"
            style={{ width: `${integrationPct}%` }}
          />
        </div>
      </div>

      {/* 7 Habit Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1">
        {HABIT_MODULES.map((habit) => {
          const Icon = habit.icon;
          const active = Boolean(personalHabits[habit.id]);
          return (
            <button
              key={habit.id}
              onClick={() => {
                cinemaAudio.playSfx(active ? 'click' : 'unlock');
                onToggleHabit(habit.id);
              }}
              className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                active
                  ? 'border-sky-400/50 bg-gradient-to-br from-sky-500/15 via-slate-950 to-violet-500/10 shadow-[0_0_24px_rgba(56,189,248,0.12)]'
                  : 'border-slate-800 bg-slate-950/75 hover:border-slate-600 opacity-80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <div
                    className={`rounded-lg p-2 ${
                      active ? 'bg-sky-500/20 text-sky-300' : 'bg-slate-900 text-slate-400'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  {active ? (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-mono-tech text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      ACTIVE
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full bg-slate-900 border border-slate-700 px-2 py-0.5 text-[10px] font-mono-tech text-slate-400">
                      <Circle className="h-3 w-3" />
                      QUEUED
                    </span>
                  )}
                </div>
                <h3 className="font-display text-sm font-bold text-white">{habit.title}</h3>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{habit.impact}</p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] font-mono-tech text-sky-300">
                {habit.schedule}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
