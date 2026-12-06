import React, { useState } from 'react';
import { Award, Database, RotateCcw, Sliders, Trophy } from 'lucide-react';
import type { AchievementBadge, DataMode, KpiMetrics } from '../../types';
import { cinemaAudio } from '../../audio/cinemaAudio';

interface Props {
  dataMode: DataMode;
  kpis: KpiMetrics;
  achievements: AchievementBadge[];
  onUpdateKpi: (key: keyof KpiMetrics, value: number) => void;
  onSwitchDataMode: (mode: DataMode) => void;
  onResetAll: () => void;
}

interface MetricSpec {
  key: keyof KpiMetrics;
  label: string;
  min: number;
  max: number;
  step: number;
  target: number;
  unit?: string;
  invert?: boolean; // e.g., screen time lower is better
}

const GROUPS: { title: string; accent: string; metrics: MetricSpec[] }[] = [
  {
    title: 'CAREER',
    accent: 'text-sky-300 border-sky-500/30',
    metrics: [
      { key: 'dsaSolved', label: 'DSA Problems Solved', min: 0, max: 500, step: 5, target: 400 },
      { key: 'topicsMastered', label: 'Topics Mastered', min: 0, max: 16, step: 1, target: 14 },
      { key: 'projectsCompleted', label: 'Projects Completed', min: 0, max: 6, step: 1, target: 3 },
      { key: 'internshipApplications', label: 'Internship Applications', min: 0, max: 120, step: 2, target: 60 },
      { key: 'mockInterviews', label: 'Mock Interviews', min: 0, max: 30, step: 1, target: 20 },
    ],
  },
  {
    title: 'ACADEMICS',
    accent: 'text-violet-300 border-violet-500/30',
    metrics: [
      { key: 'cgpa', label: 'CGPA', min: 6.0, max: 10.0, step: 0.05, target: 9.0 },
      { key: 'lectureRevisionPct', label: 'Lecture Revision', min: 0, max: 100, step: 1, target: 90, unit: '%' },
      { key: 'assignmentsCompleted', label: 'Assignments Completed', min: 0, max: 40, step: 1, target: 32 },
      { key: 'practiceTestScore', label: 'Practice Test Scores', min: 0, max: 100, step: 1, target: 85, unit: '%' },
    ],
  },
  {
    title: 'FITNESS',
    accent: 'text-emerald-300 border-emerald-500/30',
    metrics: [
      { key: 'runningDistanceKm', label: 'Running Distance', min: 0, max: 400, step: 4, target: 250, unit: 'km' },
      { key: 'strengthSessions', label: 'Strength Sessions', min: 0, max: 150, step: 2, target: 100 },
      { key: 'sleepConsistencyPct', label: 'Sleep Consistency', min: 0, max: 100, step: 1, target: 90, unit: '%' },
      { key: 'fitnessProgressPct', label: 'Fitness Progress', min: 0, max: 100, step: 1, target: 85, unit: '%' },
    ],
  },
  {
    title: 'PERSONAL',
    accent: 'text-amber-300 border-amber-500/30',
    metrics: [
      { key: 'booksRead', label: 'Books Read', min: 0, max: 24, step: 1, target: 12 },
      { key: 'pagesCompleted', label: 'Pages Completed', min: 0, max: 6000, step: 50, target: 3000 },
      { key: 'communicationPracticeHours', label: 'Communication Practice', min: 0, max: 120, step: 2, target: 60, unit: 'h' },
      { key: 'screenTimeHours', label: 'Daily Screen Time', min: 0.5, max: 8.0, step: 0.1, target: 2.5, unit: 'h', invert: true },
    ],
  },
];

export const Chapter10KpiDashboard: React.FC<Props> = ({
  dataMode,
  kpis,
  achievements,
  onUpdateKpi,
  onSwitchDataMode,
  onResetAll,
}) => {
  const [activeTab, setActiveTab] = useState<'metrics' | 'badges'>('metrics');

  const computePct = (m: MetricSpec, value: number) => {
    if (m.invert) {
      if (value <= m.target) return 100;
      return Math.max(0, Math.round(((m.max - value) / (m.max - m.target)) * 100));
    }
    return Math.min(100, Math.round((value / m.target) * 100));
  };

  const domainScores = GROUPS.map((g) => {
    const avg = Math.round(
      g.metrics.reduce((acc, m) => acc + computePct(m, kpis[m.key]), 0) / g.metrics.length
    );
    return { title: g.title, avg };
  });

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="flex h-full flex-col justify-between p-5 lg:p-7 animate-camera-enter overflow-y-auto cinema-scroll">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono-tech uppercase tracking-widest text-sky-400">
            Interactive Progress Telemetry • Real-Time Persistence
          </div>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-white">
            KPI Command Center
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech">
          {/* Simulated vs Live Mode Switch */}
          <div className="flex items-center rounded-xl border border-slate-700 bg-slate-950 p-1">
            <button
              onClick={() => {
                cinemaAudio.playSfx('click');
                onSwitchDataMode('simulated');
              }}
              className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                dataMode === 'simulated'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Simulated Sample
            </button>
            <button
              onClick={() => {
                cinemaAudio.playSfx('click');
                onSwitchDataMode('live');
              }}
              className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                dataMode === 'live'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Your Live Data
            </button>
          </div>

          <button
            onClick={() => {
              cinemaAudio.playSfx('click');
              setActiveTab((t) => (t === 'metrics' ? 'badges' : 'metrics'));
            }}
            className="flex items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-violet-200 hover:bg-violet-500/25 cursor-pointer"
          >
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            Badges ({unlockedCount}/{achievements.length})
          </button>

          <button
            onClick={() => {
              cinemaAudio.playSfx('click');
              onResetAll();
            }}
            title="Reset saved telemetry to defaults"
            className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Domain Summary Strip */}
      <div className="my-2.5 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {domainScores.map((d) => (
          <div key={d.title} className="rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2">
            <div className="flex items-center justify-between text-[11px] font-mono-tech">
              <span className="text-slate-400">{d.title}</span>
              <span className="text-white font-bold">{d.avg}%</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-violet-400 transition-all duration-300"
                style={{ width: `${d.avg}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {activeTab === 'metrics' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 flex-1 min-h-0">
          {GROUPS.map((group) => (
            <div
              key={group.title}
              className="rounded-2xl border border-slate-800 bg-slate-950/80 p-3.5 flex flex-col gap-2.5 overflow-y-auto cinema-scroll"
            >
              <div className={`text-xs font-mono-tech font-bold pb-1.5 border-b ${group.accent}`}>
                {group.title}
              </div>

              {group.metrics.map((m) => {
                const val = kpis[m.key];
                const pct = computePct(m, val);
                return (
                  <div key={m.key} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-slate-200 truncate">{m.label}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <input
                          type="number"
                          min={m.min}
                          max={m.max}
                          step={m.step}
                          value={val}
                          onChange={(e) => {
                            const num = Number(e.target.value);
                            if (!Number.isNaN(num)) {
                              onUpdateKpi(m.key, Math.min(m.max, Math.max(m.min, num)));
                            }
                          }}
                          className="w-14 rounded bg-slate-900 border border-slate-700 px-1.5 py-0.5 text-right font-mono-tech text-[11px] text-sky-300 focus:outline-none focus:border-sky-400"
                        />
                        {m.unit && <span className="font-mono-tech text-[10px] text-slate-400">{m.unit}</span>}
                      </div>
                    </div>
                    <input
                      type="range"
                      min={m.min}
                      max={m.max}
                      step={m.step}
                      value={val}
                      onChange={(e) => onUpdateKpi(m.key, Number(e.target.value))}
                      className="w-full h-1 accent-sky-400 cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] font-mono-tech text-slate-500">
                      <span>{m.invert ? `Cap ≤ ${m.target}${m.unit ?? ''}` : `Goal: ${m.target}${m.unit ?? ''}`}</span>
                      <span className={pct >= 90 ? 'text-emerald-400' : 'text-slate-400'}>{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1">
          {achievements.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between transition ${
                badge.unlocked
                  ? 'border-amber-400/50 bg-gradient-to-br from-amber-500/15 via-slate-950 to-violet-500/10'
                  : 'border-slate-800 bg-slate-950/70 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Award
                    className={`h-5 w-5 ${badge.unlocked ? 'text-amber-300' : 'text-slate-600'}`}
                  />
                  <span className="text-[10px] font-mono-tech uppercase text-slate-400">
                    {badge.unlocked ? 'UNLOCKED' : 'LOCKED'}
                  </span>
                </div>
                <div className="font-display text-sm font-bold text-white">{badge.title}</div>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">{badge.description}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] font-mono-tech text-sky-300">
                {badge.metricLabel}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Clear Disclaimer Footer */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-tech text-slate-400 border-t border-slate-800/80 pt-2">
        <span className="flex items-center gap-1.5">
          <Database className="h-3.5 w-3.5 text-sky-400" />
          {dataMode === 'simulated'
            ? 'DISPLAYING SIMULATED SAMPLE PROGRESS — Edit any value or switch to "Your Live Data" to track personal metrics.'
            : 'DISPLAYING YOUR LIVE PERSONAL OS DATA — Saved automatically in browser storage.'}
        </span>
        <span className="flex items-center gap-1 text-slate-300">
          <Sliders className="h-3 w-3 text-violet-400" />
          Sliders & numeric fields sync immediately
        </span>
      </div>
    </div>
  );
};
