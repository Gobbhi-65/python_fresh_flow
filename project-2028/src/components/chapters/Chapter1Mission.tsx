import React, { useEffect, useMemo, useState } from 'react';
import { Award, Cpu, Dumbbell, GraduationCap, Rocket, Sparkles, Target } from 'lucide-react';

interface Props {
  elapsed: number;
}

export const Chapter1Mission: React.FC<Props> = ({ elapsed }) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const countdown = useMemo(() => {
    const start = new Date('2026-12-01T00:00:00Z').getTime();
    const graduation = new Date('2028-05-31T00:00:00Z').getTime();
    const current = Math.max(start, Math.min(graduation, now.getTime()));
    const diff = Math.max(0, graduation - current);
    const total = graduation - start;
    const progressPct = ((current - start) / total) * 100;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    return { days, hours, minutes, seconds, progressPct };
  }, [now]);

  const cards = [
    {
      icon: Rocket,
      label: 'TARGET ROLE',
      value: 'SDE — Product-Based Company',
      sub: 'Production engineering ownership & high-bar problem solving',
      accent: 'from-sky-500/20 to-blue-600/5 border-sky-500/30 text-sky-300',
    },
    {
      icon: Sparkles,
      label: 'COMPENSATION AMBITION',
      value: '₹10–12 LPA+',
      sub: 'Earned milestone ambition (not assumed or guaranteed)',
      accent: 'from-violet-500/20 to-purple-600/5 border-violet-500/30 text-violet-300',
    },
    {
      icon: GraduationCap,
      label: 'ACADEMIC TARGET',
      value: '9.0+ CGPA',
      sub: 'MCA AI/ML excellence via daily low-friction consistency',
      accent: 'from-cyan-500/20 to-sky-600/5 border-cyan-500/30 text-cyan-300',
    },
    {
      icon: Dumbbell,
      label: 'LIFESTYLE & FITNESS',
      value: 'Strong • Healthy • Disciplined',
      sub: 'Endurance running, strength, PG nutrition & 7.5–8h sleep',
      accent: 'from-emerald-500/20 to-teal-600/5 border-emerald-500/30 text-emerald-300',
    },
  ];

  // Staggered reveal synced to chapter playback elapsed time (or instant if user scrubbed)
  const revealAll = elapsed > 4;

  return (
    <div className="relative flex h-full flex-col justify-between p-6 lg:p-8 animate-camera-enter">
      {/* Top Mission Banner */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-[11px] font-mono-tech uppercase tracking-widest text-sky-300">
            <Cpu className="h-3.5 w-3.5" />
            System Initialization • Dec 2026 → Graduation 2028
          </div>
          <h1 className="font-display text-3xl lg:text-5xl font-bold tracking-tight text-white">
            PROJECT <span className="bg-gradient-to-r from-sky-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">2028</span>
          </h1>
          <p className="font-mono-tech text-xs lg:text-sm tracking-[0.2em] uppercase text-slate-300">
            Build The Person. Become The Engineer.
          </p>
        </div>

        {/* Live Cinematic Countdown HUD */}
        <div className="rounded-2xl border border-slate-700/70 bg-slate-950/75 px-5 py-3.5 backdrop-blur-md shadow-[0_0_40px_rgba(56,189,248,0.12)]">
          <div className="flex items-center justify-between gap-6 mb-2">
            <span className="text-[10px] font-mono-tech uppercase tracking-widest text-slate-400">
              Graduation Countdown (May 2028)
            </span>
            <span className="flex items-center gap-1.5 text-[10px] font-mono-tech text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              LIVE CLOCK
            </span>
          </div>
          <div className="grid grid-cols-4 gap-3 text-center font-mono-tech">
            {[
              { v: countdown.days, u: 'DAYS' },
              { v: String(countdown.hours).padStart(2, '0'), u: 'HRS' },
              { v: String(countdown.minutes).padStart(2, '0'), u: 'MIN' },
              { v: String(countdown.seconds).padStart(2, '0'), u: 'SEC' },
            ].map((item) => (
              <div key={item.u} className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5">
                <div className="text-xl lg:text-2xl font-bold text-white leading-none">{item.v}</div>
                <div className="mt-1 text-[9px] tracking-widest text-sky-400">{item.u}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cinematic Horizon Timeline Beam */}
      <div className="my-4 rounded-xl border border-slate-800/80 bg-slate-950/60 p-4 backdrop-blur-sm">
        <div className="flex items-center justify-between text-[11px] font-mono-tech text-slate-400 mb-2">
          <span className="text-sky-300 font-semibold">START: DEC 2026 (BASELINE)</span>
          <span className="text-slate-300">18-MONTH EXECUTION WINDOW</span>
          <span className="text-violet-300 font-semibold">TARGET: GRADUATION 2028</span>
        </div>
        <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-900 border border-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 via-blue-500 to-violet-500 transition-all duration-1000"
            style={{ width: `${Math.max(4, Math.min(100, countdown.progressPct || 4))}%` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
        </div>
        <div className="mt-2.5 grid grid-cols-3 text-[11px] font-mono-tech text-slate-400">
          <div>Sem 2 (Jan–May 2027): Bedrock & Internship Prep</div>
          <div className="text-center">Sem 3 (2027): Architecture & Internship</div>
          <div className="text-right">Sem 4 (2028): Placement & SDE Offer</div>
        </div>
      </div>

      {/* 4 Core Mission Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {cards.map((c, i) => {
          const Icon = c.icon;
          const visible = revealAll || elapsed >= i * 0.7;
          return (
            <div
              key={c.label}
              className={`rounded-2xl border bg-gradient-to-br p-4 backdrop-blur-md transition-all duration-700 ${
                c.accent
              } ${visible ? 'opacity-100 translate-y-0' : 'opacity-40 translate-y-2'}`}
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[10px] font-mono-tech tracking-widest opacity-85">{c.label}</span>
                <Icon className="h-4 w-4 opacity-90" />
              </div>
              <div className="font-display text-lg font-bold text-white leading-snug">{c.value}</div>
              <p className="mt-1.5 text-xs text-slate-300/90 leading-relaxed">{c.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Bottom Telemetry Strip */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-[11px] font-mono-tech text-slate-400">
        <span className="flex items-center gap-1.5">
          <Target className="h-3.5 w-3.5 text-sky-400" />
          TWO YEARS. ONE MISSION. A COMPLETELY DIFFERENT FUTURE.
        </span>
        <span className="flex items-center gap-1.5 text-slate-300">
          <Award className="h-3.5 w-3.5 text-violet-400" />
          MODE: STRATEGIC DOCUMENTARY & PERSONAL OS
        </span>
      </div>
    </div>
  );
};
