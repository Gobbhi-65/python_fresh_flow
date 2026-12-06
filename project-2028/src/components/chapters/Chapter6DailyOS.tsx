import React, { useMemo, useState } from 'react';
import { Clock, Moon, Sun } from 'lucide-react';
import { DAYS_OF_WEEK, WEEKDAY_SCHEDULE, WEEKEND_SCHEDULE } from '../../data/projectData';
import type { DailyBlock } from '../../types';
import { cinemaAudio } from '../../audio/cinemaAudio';

const CAT_COLORS: Record<DailyBlock['category'], string> = {
  health: '#34d399',
  college: '#60a5fa',
  dsa: '#a78bfa',
  dev: '#38bdf8',
  academics: '#f59e0b',
  personal: '#f472b6',
  rest: '#475569',
};

function formatHour(h: number) {
  const whole = Math.floor(h) % 24;
  const mins = Math.round((h - Math.floor(h)) * 60);
  const period = whole >= 12 ? 'PM' : 'AM';
  const hr12 = whole % 12 === 0 ? 12 : whole % 12;
  return `${hr12}:${String(mins).padStart(2, '0')} ${period}`;
}

export const Chapter6DailyOS: React.FC = () => {
  const [selectedDayId, setSelectedDayId] = useState<string>('mon');
  const [scrubHour, setScrubHour] = useState<number>(17.5);

  const selectedDay = DAYS_OF_WEEK.find((d) => d.id === selectedDayId) ?? DAYS_OF_WEEK[0];
  const schedule = selectedDay.isWeekend ? WEEKEND_SCHEDULE : WEEKDAY_SCHEDULE;

  const activeBlock = useMemo(() => {
    const found = schedule.find((b) => scrubHour >= b.startHour && scrubHour < b.endHour);
    if (found) return found;
    return {
      startHour: 0,
      endHour: 5.5,
      title: 'Deep Sleep Recovery',
      category: 'rest' as const,
      detail: '7.5–8 hours uninterrupted sleep window for memory & physical repair.',
    };
  }, [schedule, scrubHour]);

  // Helper to build SVG arc for 24-hour ring (0h at top)
  const describeArc = (startH: number, endH: number, r: number) => {
    const startAngle = (startH / 24) * Math.PI * 2 - Math.PI / 2;
    const endAngle = (endH / 24) * Math.PI * 2 - Math.PI / 2;
    const cx = 160;
    const cy = 160;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = endH - startH > 12 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
  };

  const handAngle = (scrubHour / 24) * Math.PI * 2 - Math.PI / 2;
  const handX = 160 + 115 * Math.cos(handAngle);
  const handY = 160 + 115 * Math.sin(handAngle);

  return (
    <div className="flex h-full flex-col justify-between p-6 lg:p-8 animate-camera-enter overflow-y-auto cinema-scroll">
      {/* Header + Day Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono-tech uppercase tracking-widest text-sky-400">
            24-Hour Deterministic Kernel Schedule
          </div>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-white">
            The Daily Operating System
          </h2>
        </div>

        {/* Interactive Day Picker */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/80 p-1.5">
          {DAYS_OF_WEEK.map((day) => {
            const active = day.id === selectedDayId;
            return (
              <button
                key={day.id}
                onClick={() => {
                  cinemaAudio.playSfx('click');
                  setSelectedDayId(day.id);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-mono-tech transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-sky-500 to-violet-500 text-white font-semibold shadow'
                    : day.isWeekend
                      ? 'text-violet-300 hover:bg-slate-800/80'
                      : 'text-slate-300 hover:bg-slate-800/80'
                }`}
              >
                {day.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="my-3 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center flex-1 min-h-0">
        {/* Left: Animated 24-Hour Orbital Clock */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 flex flex-col items-center">
          <div className="flex w-full items-center justify-between text-xs font-mono-tech mb-2">
            <span className="flex items-center gap-1.5 text-slate-300">
              {selectedDay.isWeekend ? (
                <Sun className="h-3.5 w-3.5 text-violet-400" />
              ) : (
                <Clock className="h-3.5 w-3.5 text-sky-400" />
              )}
              {selectedDay.full} • {selectedDay.isWeekend ? 'Weekend Mode' : 'Weekday Mode'}
            </span>
            <span className="text-sky-300">{formatHour(scrubHour)}</span>
          </div>

          <svg viewBox="0 0 320 320" className="w-full max-w-[270px]">
            {/* Sleep base ring 0..5.5 */}
            <path
              d={describeArc(0, 5.5, 118)}
              fill="none"
              stroke={CAT_COLORS.rest}
              strokeWidth="16"
              strokeOpacity="0.45"
            />
            {schedule.map((block) => {
              const isCurrent = activeBlock.title === block.title;
              return (
                <path
                  key={`${block.startHour}-${block.title}`}
                  d={describeArc(block.startHour, block.endHour, 118)}
                  fill="none"
                  stroke={CAT_COLORS[block.category]}
                  strokeWidth={isCurrent ? 22 : 16}
                  strokeOpacity={isCurrent ? 1 : 0.72}
                  className="transition-all duration-200 cursor-pointer"
                  onClick={() => {
                    cinemaAudio.playSfx('tick');
                    setScrubHour(block.startHour + 0.1);
                  }}
                />
              );
            })}

            {/* Hour markers */}
            {[0, 6, 12, 18].map((h) => {
              const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
              const tx = 160 + 88 * Math.cos(a);
              const ty = 160 + 88 * Math.sin(a);
              return (
                <text
                  key={h}
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-slate-400 text-[10px] font-mono-tech"
                >
                  {String(h).padStart(2, '0')}:00
                </text>
              );
            })}

            {/* Clock Sweep Hand */}
            <line
              x1="160"
              y1="160"
              x2={handX}
              y2={handY}
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="160" cy="160" r="5" fill="#38bdf8" />
          </svg>

          {/* Time Scrubber */}
          <div className="w-full mt-2 space-y-1.5">
            <input
              type="range"
              min={0}
              max={23.9}
              step={0.25}
              value={scrubHour}
              onChange={(e) => setScrubHour(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
              aria-label="24-hour clock scrubber"
            />
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs">
              <div className="font-semibold text-white">{activeBlock.title}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{activeBlock.detail}</div>
            </div>
          </div>
        </div>

        {/* Right: Full Day Schedule Breakdown */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 h-full flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-800">
            <span className="text-xs font-mono-tech text-slate-300">
              DAILY FOCUS: <span className="text-sky-300">{selectedDay.focus}</span>
            </span>
            <span className="flex items-center gap-1 text-[11px] font-mono-tech text-slate-400">
              <Moon className="h-3.5 w-3.5 text-violet-400" />
              7.5–8h Sleep Enforced
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[300px] overflow-y-auto cinema-scroll pr-1">
            {schedule.map((block) => {
              const isSelected = activeBlock.title === block.title;
              return (
                <button
                  key={`${block.startHour}-${block.title}`}
                  onClick={() => {
                    cinemaAudio.playSfx('tick');
                    setScrubHour(block.startHour + 0.1);
                  }}
                  className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-sky-400 bg-sky-500/15'
                      : 'border-slate-800/90 bg-slate-900/50 hover:border-slate-700'
                  }`}
                >
                  <span
                    className="mt-1 h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: CAT_COLORS[block.category] }}
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono-tech text-slate-400">
                      {formatHour(block.startHour)} – {formatHour(block.endHour)}
                    </div>
                    <div className="text-xs font-semibold text-white truncate">{block.title}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
