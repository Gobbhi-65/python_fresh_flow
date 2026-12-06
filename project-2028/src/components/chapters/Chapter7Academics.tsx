import React, { useState } from 'react';
import { BookOpenCheck, Flame, GraduationCap } from 'lucide-react';
import type { AcademicTrackProgress, DataMode } from '../../types';
import { cinemaAudio } from '../../audio/cinemaAudio';

interface Props {
  cgpa: number;
  dataMode: DataMode;
  tracks: AcademicTrackProgress;
  onUpdateTrack: (key: keyof AcademicTrackProgress, value: number) => void;
}

const TRACK_LABELS: { key: keyof AcademicTrackProgress; label: string }[] = [
  { key: 'dailyLectureRevision', label: 'Daily Lecture Revision' },
  { key: 'weeklyRevision', label: 'Weekly Revision' },
  { key: 'assignmentCompletion', label: 'Assignment Completion' },
  { key: 'practicalPrep', label: 'Practical Preparation' },
  { key: 'midtermPrep', label: 'Midterm Preparation' },
  { key: 'endSemPrep', label: 'End-Semester Preparation' },
];

export const Chapter7Academics: React.FC<Props> = ({
  cgpa,
  dataMode,
  tracks,
  onUpdateTrack,
}) => {
  // 12 weeks x 7 days interactive study consistency grid
  const [studyCells, setStudyCells] = useState<number[]>(() =>
    Array.from({ length: 84 }, (_, i) => ((i * 7 + 3) % 5 === 0 ? 1 : (i * 3) % 4 === 0 ? 2 : 3))
  );

  const avgTrack = Math.round(
    Object.values(tracks).reduce((a, b) => a + b, 0) / Object.values(tracks).length
  );

  // Simulated CGPA trajectory Sem 1 -> Sem 4
  const semPoints = [
    { label: 'Sem 1 (Base)', val: 8.55 },
    { label: 'Sem 2 (2027)', val: Math.min(9.8, Number((8.7 + (avgTrack / 100) * 0.45).toFixed(2))) },
    { label: 'Sem 3 (2027)', val: Math.min(9.85, Number((8.85 + (avgTrack / 100) * 0.4).toFixed(2))) },
    { label: 'Sem 4 (2028)', val: cgpa },
  ];

  const toggleCell = (idx: number) => {
    cinemaAudio.playSfx('tick');
    setStudyCells((prev) => prev.map((v, i) => (i === idx ? (v + 1) % 4 : v)));
  };

  // Map CGPA (7.5 .. 10.0) to SVG Y (150 .. 20)
  const yForCgpa = (v: number) => 150 - ((Math.max(7.5, Math.min(10, v)) - 7.5) / 2.5) * 130;

  const polylinePts = semPoints
    .map((p, i) => `${55 + i * 110},${yForCgpa(p.val).toFixed(1)}`)
    .join(' ');

  return (
    <div className="flex h-full flex-col justify-between p-6 lg:p-8 animate-camera-enter overflow-y-auto cinema-scroll">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono-tech uppercase tracking-widest text-sky-400">
            Academic Performance Engine • MCA AI/ML
          </div>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-white">
            Academic Excellence (9.0+ CGPA Target)
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1 text-[10px] font-mono-tech text-slate-300">
            {dataMode === 'simulated' ? 'SIMULATED GRAPH' : 'LIVE USER TRACKING'}
          </span>
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-1.5 font-mono-tech">
            <GraduationCap className="h-4 w-4 text-emerald-300" />
            <span className="text-sm font-bold text-white">{cgpa.toFixed(2)}</span>
            <span className="text-[10px] text-emerald-300">/ 10.0 TARGET ≥ 9.0</span>
          </div>
        </div>
      </div>

      <div className="my-3 grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-0">
        {/* Left: 6 Operational Academic Sliders */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono-tech text-slate-300 pb-2 border-b border-slate-800">
            <span className="flex items-center gap-1.5">
              <BookOpenCheck className="h-4 w-4 text-sky-400" />
              Six Academic Pillars (Interactive)
            </span>
            <span className="text-sky-300">Avg {avgTrack}%</span>
          </div>

          <div className="space-y-2.5">
            {TRACK_LABELS.map((item) => {
              const val = tracks[item.key];
              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-200">{item.label}</span>
                    <span className="font-mono-tech text-sky-300">{val}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={val}
                    onChange={(e) => onUpdateTrack(item.key, Number(e.target.value))}
                    className="w-full h-1.5 accent-sky-400 cursor-pointer"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Simulated CGPA Trajectory + Weekly Study Tracker */}
        <div className="lg:col-span-6 flex flex-col gap-3.5">
          {/* CGPA Graph */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
            <div className="flex items-center justify-between text-xs font-mono-tech text-slate-300 mb-2">
              <span>CGPA Trajectory (Simulated Projection)</span>
              <span className="text-emerald-300">9.00 Benchmark Line</span>
            </div>
            <svg viewBox="0 0 430 175" className="w-full h-[145px]">
              {/* 9.0 Threshold dashed line */}
              <line
                x1="30"
                y1={yForCgpa(9.0)}
                x2="410"
                y2={yForCgpa(9.0)}
                stroke="#34d399"
                strokeDasharray="5 4"
                strokeWidth="1.2"
              />
              <text x="32" y={yForCgpa(9.0) - 5} className="fill-emerald-400 text-[10px] font-mono-tech">
                9.0 CGPA TARGET
              </text>

              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePts}
              />

              {semPoints.map((pt, idx) => {
                const x = 55 + idx * 110;
                const y = yForCgpa(pt.val);
                return (
                  <g key={pt.label}>
                    <circle cx={x} cy={y} r="5" fill="#a78bfa" stroke="#05060a" strokeWidth="1.5" />
                    <text
                      x={x}
                      y={y - 10}
                      textAnchor="middle"
                      className="fill-white text-[10px] font-mono-tech font-semibold"
                    >
                      {pt.val.toFixed(2)}
                    </text>
                    <text
                      x={x}
                      y={168}
                      textAnchor="middle"
                      className="fill-slate-400 text-[10px] font-mono-tech"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Weekly Study Consistency Heatmap */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 flex-1">
            <div className="flex items-center justify-between text-xs font-mono-tech text-slate-300 mb-2.5">
              <span className="flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                12-Week Study Consistency Tracker (Click Cells)
              </span>
              <span className="text-[10px] text-slate-400">
                {studyCells.filter((c) => c > 0).length}/84 Active Days
              </span>
            </div>
            <div className="grid grid-cols-12 gap-1.5">
              {studyCells.map((lvl, i) => {
                const cls =
                  lvl === 0
                    ? 'bg-slate-900 border-slate-800'
                    : lvl === 1
                      ? 'bg-sky-900/60 border-sky-700/40'
                      : lvl === 2
                        ? 'bg-sky-600/75 border-sky-400/50'
                        : 'bg-violet-500 border-violet-300/60 shadow-[0_0_8px_rgba(139,92,246,0.4)]';
                return (
                  <button
                    key={i}
                    onClick={() => toggleCell(i)}
                    title={`Day ${i + 1}: Level ${lvl}/3`}
                    className={`h-4 rounded-[3px] border transition cursor-pointer ${cls}`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
