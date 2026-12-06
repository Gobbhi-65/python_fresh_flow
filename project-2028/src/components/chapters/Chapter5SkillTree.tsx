import React, { useState } from 'react';
import { Check, Lock, RotateCcw, Sparkles, Unlock } from 'lucide-react';
import { SKILL_TREE_NODES } from '../../data/projectData';
import type { SkillNode } from '../../types';
import { cinemaAudio } from '../../audio/cinemaAudio';

interface Props {
  unlockedSkills: Record<string, boolean>;
  onToggleSkill: (id: string) => void;
  onUnlockAll: () => void;
  onResetSkills: () => void;
}

const CATEGORY_COLORS: Record<SkillNode['category'], string> = {
  language: '#38bdf8',
  core: '#818cf8',
  backend: '#34d399',
  architecture: '#c084fc',
  infra: '#f59e0b',
};

export const Chapter5SkillTree: React.FC<Props> = ({
  unlockedSkills,
  onToggleSkill,
  onUnlockAll,
  onResetSkills,
}) => {
  const [selectedId, setSelectedId] = useState<string>('dsa');

  const nodeMap = new Map(SKILL_TREE_NODES.map((n) => [n.id, n]));
  const selectedNode = nodeMap.get(selectedId) ?? SKILL_TREE_NODES[0];
  const unlockedCount = SKILL_TREE_NODES.filter((n) => unlockedSkills[n.id]).length;

  const isAvailable = (node: SkillNode) =>
    node.deps.length === 0 || node.deps.every((d) => Boolean(unlockedSkills[d]));

  return (
    <div className="flex h-full flex-col justify-between p-6 lg:p-7 animate-camera-enter overflow-y-auto cinema-scroll">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono-tech uppercase tracking-widest text-sky-400">
            Interactive Engineering Dependency Graph
          </div>
          <h2 className="font-display text-2xl lg:text-3xl font-bold text-white">
            Technical Skill Tree
          </h2>
        </div>

        <div className="flex items-center gap-2.5 text-xs font-mono-tech">
          <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-sky-200">
            {unlockedCount} / {SKILL_TREE_NODES.length} Nodes Mastered
          </span>
          <button
            onClick={() => {
              cinemaAudio.playSfx('unlock');
              onUnlockAll();
            }}
            className="flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-violet-200 hover:bg-violet-500/25 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Simulate Full Mastery
          </button>
          <button
            onClick={() => {
              cinemaAudio.playSfx('click');
              onResetSkills();
            }}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Main Skill Graph + Node Inspector */}
      <div className="my-3 grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        {/* SVG Skill Tree */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-slate-950/85 p-3 relative overflow-hidden flex items-center justify-center">
          <svg viewBox="0 0 1020 515" className="w-full h-full max-h-[380px]">
            <defs>
              <filter id="nodeGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Dependency Edges */}
            {SKILL_TREE_NODES.map((node) =>
              node.deps.map((depId) => {
                const parent = nodeMap.get(depId);
                if (!parent) return null;
                const bothUnlocked = Boolean(unlockedSkills[node.id] && unlockedSkills[parent.id]);
                const readyPath = Boolean(unlockedSkills[parent.id]);
                const mx = (parent.x + node.x) / 2;
                const pathD = `M ${parent.x} ${parent.y} C ${mx} ${parent.y}, ${mx} ${node.y}, ${node.x} ${node.y}`;
                return (
                  <path
                    key={`${parent.id}->${node.id}`}
                    d={pathD}
                    fill="none"
                    stroke={
                      bothUnlocked
                        ? '#38bdf8'
                        : readyPath
                          ? 'rgba(139, 92, 246, 0.55)'
                          : 'rgba(71, 85, 105, 0.35)'
                    }
                    strokeWidth={bothUnlocked ? 2.6 : 1.6}
                    className={bothUnlocked ? 'animate-dash-flow' : ''}
                  />
                );
              })
            )}

            {/* Skill Nodes */}
            {SKILL_TREE_NODES.map((node) => {
              const unlocked = Boolean(unlockedSkills[node.id]);
              const available = isAvailable(node);
              const selected = selectedId === node.id;
              const accent = CATEGORY_COLORS[node.category];

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => {
                    cinemaAudio.playSfx('click');
                    setSelectedId(node.id);
                  }}
                  className="cursor-pointer group"
                >
                  {selected && (
                    <circle
                      r="34"
                      fill="none"
                      stroke="#ffffff"
                      strokeOpacity="0.55"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                  )}
                  <circle
                    r="26"
                    fill={unlocked ? 'rgba(15, 23, 42, 0.96)' : 'rgba(9, 12, 20, 0.92)'}
                    stroke={unlocked ? accent : available ? '#94a3b8' : '#334155'}
                    strokeWidth={unlocked ? 2.8 : 1.5}
                    filter={unlocked ? 'url(#nodeGlow)' : undefined}
                  />
                  {/* Inner status dot */}
                  <circle
                    r="7"
                    cy="-6"
                    fill={unlocked ? accent : available ? '#cbd5e1' : '#475569'}
                  />
                  {/* Label */}
                  <text
                    y="41"
                    textAnchor="middle"
                    className={`text-[11px] font-mono-tech font-semibold ${
                      unlocked ? 'fill-white' : available ? 'fill-slate-300' : 'fill-slate-500'
                    }`}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right Node Inspector */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-950/85 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono-tech uppercase tracking-widest text-sky-400">
                {selectedNode.level}
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-mono-tech ${
                  unlockedSkills[selectedNode.id]
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : isAvailable(selectedNode)
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                {unlockedSkills[selectedNode.id]
                  ? 'MASTERED'
                  : isAvailable(selectedNode)
                    ? 'READY TO UNLOCK'
                    : 'PREREQS PENDING'}
              </span>
            </div>

            <h3 className="font-display text-xl font-bold text-white">{selectedNode.label}</h3>
            <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{selectedNode.summary}</p>

            {/* Dependencies */}
            <div className="mt-4">
              <div className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400 mb-1.5">
                Prerequisites
              </div>
              {selectedNode.deps.length === 0 ? (
                <span className="text-xs text-slate-400">Root Foundation Node</span>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.deps.map((depId) => {
                    const dep = nodeMap.get(depId);
                    const met = Boolean(unlockedSkills[depId]);
                    return (
                      <button
                        key={depId}
                        onClick={() => setSelectedId(depId)}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-mono-tech cursor-pointer ${
                          met
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                            : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                        }`}
                      >
                        {met ? '✓ ' : '○ '}
                        {dep?.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Milestones */}
            <div className="mt-4">
              <div className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400 mb-1.5">
                Mastery Benchmarks
              </div>
              <ul className="space-y-1.5">
                {selectedNode.milestones.map((m) => (
                  <li key={m} className="flex items-start gap-2 text-xs text-slate-300">
                    <Check className="h-3.5 w-3.5 text-sky-400 shrink-0 mt-0.5" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <button
            onClick={() => {
              const next = !unlockedSkills[selectedNode.id];
              cinemaAudio.playSfx(next ? 'unlock' : 'click');
              onToggleSkill(selectedNode.id);
            }}
            className={`mt-4 w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-mono-tech font-semibold transition cursor-pointer ${
              unlockedSkills[selectedNode.id]
                ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                : 'bg-gradient-to-r from-sky-500 to-violet-500 text-white hover:opacity-95 shadow-[0_0_20px_rgba(56,189,248,0.3)]'
            }`}
          >
            {unlockedSkills[selectedNode.id] ? (
              <>
                <Unlock className="h-4 w-4" />
                Node Mastered (Click to Toggle)
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Unlock Skill Milestone
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
