import React, { useState } from 'react';
import { ArrowRight, Briefcase, Building2, Info, Sparkles } from 'lucide-react';
import { PLACEMENT_FUNNEL, TARGET_COMPANIES } from '../../data/projectData';
import { cinemaAudio } from '../../audio/cinemaAudio';

export const Chapter11Placement: React.FC = () => {
  const [selectedStageIdx, setSelectedStageIdx] = useState<number>(0);
  const [tierFilter, setTierFilter] = useState<'ALL' | 'Global Product' | 'Product Leader' | 'Product Startups'>('ALL');

  const filteredCompanies =
    tierFilter === 'ALL'
      ? TARGET_COMPANIES
      : TARGET_COMPANIES.filter((c) => c.tier === tierFilter);

  const selectedStage = PLACEMENT_FUNNEL[selectedStageIdx];

  return (
    <div className="flex h-full flex-col justify-between p-6 lg:p-8 animate-camera-enter overflow-y-auto cinema-scroll">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono-tech uppercase tracking-widest text-sky-400">
            Recruitment & Placement Architecture
          </div>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-white">
            Internship & Placement Strategy
          </h2>
        </div>

        {/* Compensation Ambition Badge */}
        <div className="rounded-xl border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-right">
          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-violet-300">
            Compensation Ambition (Not Guaranteed)
          </div>
          <div className="font-display text-base lg:text-lg font-bold text-white">
            ₹10–12 LPA+ Product SDE Target
          </div>
        </div>
      </div>

      {/* 8-Stage Pipeline Flow */}
      <div className="my-3 rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-slate-300">
            <Briefcase className="h-4 w-4 text-sky-400" />
            8-Stage Conversion Pipeline (Click Any Stage)
          </span>
          <span className="text-[11px] font-mono-tech text-sky-300">
            Stage {selectedStageIdx + 1} / {PLACEMENT_FUNNEL.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PLACEMENT_FUNNEL.map((item, idx) => {
            const active = idx === selectedStageIdx;
            return (
              <React.Fragment key={item.stage}>
                <button
                  onClick={() => {
                    cinemaAudio.playSfx('click');
                    setSelectedStageIdx(idx);
                  }}
                  className={`rounded-xl border px-3 py-2 text-xs font-mono-tech transition cursor-pointer ${
                    active
                      ? 'border-sky-400 bg-gradient-to-r from-sky-500/25 to-violet-500/25 text-white shadow-[0_0_16px_rgba(56,189,248,0.25)]'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span className="text-[10px] text-sky-400 mr-1">0{idx + 1}</span>
                  {item.stage}
                </button>
                {idx < PLACEMENT_FUNNEL.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="mt-3 rounded-xl border border-slate-800/90 bg-slate-900/65 px-4 py-2.5 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-200">
            <span className="font-mono-tech font-semibold text-sky-300 mr-2">
              [{selectedStage.stage}]
            </span>
            {selectedStage.detail}
          </div>
          <span className="shrink-0 rounded-md bg-sky-500/15 border border-sky-500/30 px-2.5 py-0.5 text-[11px] font-mono-tech text-sky-200">
            Funnel Focus: {selectedStage.rate}
          </span>
        </div>
      </div>

      {/* Target Companies Matrix */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4 flex-1 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-slate-300">
            <Building2 className="h-4 w-4 text-violet-400" />
            Target Product-Based Engineering Teams
          </span>

          <div className="flex flex-wrap gap-1.5 text-[11px] font-mono-tech">
            {(['ALL', 'Global Product', 'Product Leader', 'Product Startups'] as const).map((tier) => (
              <button
                key={tier}
                onClick={() => {
                  cinemaAudio.playSfx('click');
                  setTierFilter(tier);
                }}
                className={`rounded-lg px-2.5 py-1 border transition cursor-pointer ${
                  tierFilter === tier
                    ? 'border-violet-400 bg-violet-500/20 text-white'
                    : 'border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {filteredCompanies.map((c) => (
            <div
              key={c.name}
              className="rounded-xl border border-slate-800 bg-slate-900/65 p-3 hover:border-sky-500/40 transition"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold text-white">{c.name}</span>
                <Sparkles className="h-3 w-3 text-sky-400 shrink-0" />
              </div>
              <div className="mt-1 text-[10px] font-mono-tech text-violet-300">{c.tier}</div>
              <div className="mt-1.5 text-[11px] text-slate-400 leading-snug">{c.focus}</div>
            </div>
          ))}
        </div>

        <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center gap-2 text-[11px] font-mono-tech text-slate-400">
          <Info className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          Note: ₹10–12 LPA+ represents a strategic compensation ambition tied to consistent skill execution—not a guaranteed result.
        </div>
      </div>
    </div>
  );
};
