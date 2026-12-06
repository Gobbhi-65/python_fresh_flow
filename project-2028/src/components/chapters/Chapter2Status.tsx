import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Code2, Layers, Sparkles } from 'lucide-react';
import { RADAR_AXES } from '../../data/projectData';
import { RadarChart } from '../RadarChart';
import { cinemaAudio } from '../../audio/cinemaAudio';

const STACK_SKILLS = [
  { name: 'JavaScript', level: 'Proficient', note: 'ES6+, async patterns, DOM & Node runtime fluency.' },
  { name: 'TypeScript', level: 'Proficient', note: 'Strict typing across frontend & backend APIs.' },
  { name: 'React', level: 'Strong', note: 'Hooks, state management, component architecture.' },
  { name: 'Next.js', level: 'Strong', note: 'SSR/App Router, full-stack web apps & routing.' },
  { name: 'Node.js', level: 'Intermediate+', note: 'REST APIs, middleware, auth & async I/O.' },
  { name: 'Express', level: 'Intermediate+', note: 'Service routing, validation & backend structuring.' },
];

export const Chapter2Status: React.FC = () => {
  const [selectedSkill, setSelectedSkill] = useState(STACK_SKILLS[0]);
  const [showCurrent, setShowCurrent] = useState(true);
  const [showTarget, setShowTarget] = useState(true);

  return (
    <div className="flex h-full flex-col justify-between p-6 lg:p-8 animate-camera-enter overflow-y-auto cinema-scroll">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono-tech uppercase tracking-widest text-sky-400">
            Personal Telemetry Profile • Baseline Audit
          </div>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-white">
            Current Status & Skill Gap Radar
          </h2>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-3.5 py-2 text-xs font-mono-tech text-violet-200">
          <Sparkles className="h-4 w-4 text-violet-400" />
          MCA — AI & ML Specialization • Full-Stack Experience
        </div>
      </div>

      {/* Main 2-column Dashboard */}
      <div className="my-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left: Profile & Strengths vs Gaps */}
        <div className="lg:col-span-7 space-y-4">
          {/* Interactive Existing Tech Stack */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/75 p-4 backdrop-blur-md">
            <div className="flex items-center justify-between mb-3">
              <span className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-slate-300">
                <Code2 className="h-4 w-4 text-sky-400" />
                Active Full-Stack Capabilities (Click to Inspect)
              </span>
              <span className="text-[11px] font-mono-tech text-emerald-400">VERIFIED BASELINE</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {STACK_SKILLS.map((skill) => {
                const active = selectedSkill.name === skill.name;
                return (
                  <button
                    key={skill.name}
                    onClick={() => {
                      cinemaAudio.playSfx('click');
                      setSelectedSkill(skill);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-mono-tech transition-all cursor-pointer ${
                      active
                        ? 'border-sky-400 bg-sky-500/20 text-white shadow-[0_0_15px_rgba(56,189,248,0.25)]'
                        : 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {skill.name}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 rounded-xl border border-slate-800/90 bg-slate-900/60 px-3.5 py-2.5 text-xs flex items-center justify-between gap-4">
              <div>
                <span className="font-mono-tech font-semibold text-sky-300">{selectedSkill.name}: </span>
                <span className="text-slate-300">{selectedSkill.note}</span>
              </div>
              <span className="shrink-0 rounded-md bg-sky-500/15 px-2 py-0.5 font-mono-tech text-[10px] text-sky-300">
                {selectedSkill.level}
              </span>
            </div>
          </div>

          {/* Strengths vs Technical Gaps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/15 p-4">
              <div className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-emerald-300 mb-2.5">
                <CheckCircle2 className="h-4 w-4" />
                Current Strengths
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex gap-2">
                  <span className="text-emerald-400">▸</span>
                  Full-stack product building with React, Next.js & Node
                </li>
                <li className="flex gap-2">
                  <span className="text-emerald-400">▸</span>
                  Strong TypeScript & modern web workflow fluency
                </li>
                <li className="flex gap-2">
                  <span className="text-emerald-400">▸</span>
                  MCA AI/ML academic track & technical curiosity
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-500/25 bg-amber-950/15 p-4">
              <div className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-amber-300 mb-2.5">
                <AlertTriangle className="h-4 w-4" />
                Technical Gaps to Close
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex gap-2">
                  <span className="text-amber-400">▸</span>
                  Systematic DSA problem-solving speed (Graphs, DP, Trees)
                </li>
                <li className="flex gap-2">
                  <span className="text-amber-400">▸</span>
                  Core CS depth: OS concurrency, DBMS indexing, Networks
                </li>
                <li className="flex gap-2">
                  <span className="text-amber-400">▸</span>
                  LLD/HLD patterns, PostgreSQL/Redis, Docker & AWS CI/CD
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right: Radar Chart */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-1.5 text-xs font-mono-tech uppercase tracking-wider text-slate-300">
              <Layers className="h-4 w-4 text-violet-400" />
              Current vs. SDE Target
            </span>
            <div className="flex items-center gap-2 text-[11px] font-mono-tech">
              <button
                onClick={() => {
                  cinemaAudio.playSfx('click');
                  setShowCurrent((v) => !v);
                }}
                className={`rounded-md px-2 py-0.5 border transition cursor-pointer ${
                  showCurrent
                    ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                    : 'border-slate-700 text-slate-500'
                }`}
              >
                Current
              </button>
              <button
                onClick={() => {
                  cinemaAudio.playSfx('click');
                  setShowTarget((v) => !v);
                }}
                className={`rounded-md px-2 py-0.5 border transition cursor-pointer ${
                  showTarget
                    ? 'border-violet-400/60 bg-violet-500/20 text-violet-200'
                    : 'border-slate-700 text-slate-500'
                }`}
              >
                SDE Target
              </button>
            </div>
          </div>
          <RadarChart axes={RADAR_AXES} showCurrent={showCurrent} showTarget={showTarget} />
        </div>
      </div>
    </div>
  );
};
