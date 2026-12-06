import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Captions,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Video,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { CHAPTERS } from './data/chapters';
import {
  BASELINE_LIVE_KPIS,
  INITIAL_UNLOCKED_SKILLS,
  INITIAL_USER_STATE,
  SIMULATED_KPIS,
  SKILL_TREE_NODES,
  computeAchievements,
} from './data/projectData';
import type { AcademicTrackProgress, ChapterId, DataMode, KpiMetrics, UserState } from './types';
import { cinemaAudio } from './audio/cinemaAudio';
import { Chapter1Mission } from './components/chapters/Chapter1Mission';
import { Chapter2Status } from './components/chapters/Chapter2Status';
import { Chapter3CareerGap } from './components/chapters/Chapter3CareerGap';
import { Chapter4Roadmap } from './components/chapters/Chapter4Roadmap';
import { Chapter5SkillTree } from './components/chapters/Chapter5SkillTree';
import { Chapter6DailyOS } from './components/chapters/Chapter6DailyOS';
import { Chapter7Academics } from './components/chapters/Chapter7Academics';
import { Chapter8Fitness } from './components/chapters/Chapter8Fitness';
import { Chapter9Personal } from './components/chapters/Chapter9Personal';
import { Chapter10KpiDashboard } from './components/chapters/Chapter10KpiDashboard';
import { Chapter11Placement } from './components/chapters/Chapter11Placement';
import { Chapter12Graduation } from './components/chapters/Chapter12Graduation';

const STORAGE_KEY = 'project_2028_os_state_v1';

function loadInitialState(): UserState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_USER_STATE;
    const parsed = JSON.parse(raw) as Partial<UserState>;
    return {
      ...INITIAL_USER_STATE,
      ...parsed,
      kpis: { ...INITIAL_USER_STATE.kpis, ...(parsed.kpis ?? {}) },
      academicTracks: {
        ...INITIAL_USER_STATE.academicTracks,
        ...(parsed.academicTracks ?? {}),
      },
      unlockedSkills: {
        ...INITIAL_USER_STATE.unlockedSkills,
        ...(parsed.unlockedSkills ?? {}),
      },
      completedMilestones: {
        ...INITIAL_USER_STATE.completedMilestones,
        ...(parsed.completedMilestones ?? {}),
      },
      personalHabits: {
        ...INITIAL_USER_STATE.personalHabits,
        ...(parsed.personalHabits ?? {}),
      },
    };
  } catch {
    return INITIAL_USER_STATE;
  }
}

function formatClock(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function App() {
  const [userState, setUserState] = useState<UserState>(loadInitialState);
  const [currentChapter, setCurrentChapter] = useState<ChapterId>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [elapsed, setElapsed] = useState<number>(0);
  const [speed, setSpeed] = useState<1 | 1.25 | 1.5>(1);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(true);

  const [musicOn, setMusicOn] = useState<boolean>(false);
  const [narrationOn, setNarrationOn] = useState<boolean>(false);
  const [sfxOn, setSfxOn] = useState<boolean>(true);
  const [captionsOn, setCaptionsOn] = useState<boolean>(true);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const lastSpokenCueRef = useRef<string>('');
  const prevUnlockedRef = useRef<Set<string>>(new Set());
  const recorderRef = useRef<MediaRecorder | null>(null);

  const chapterMeta = CHAPTERS[currentChapter - 1];

  // Persist userState
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userState));
    } catch {
      // ignore storage quota errors
    }
  }, [userState]);

  // Achievements & Toast Notification when a new achievement unlocks
  const achievements = useMemo(() => computeAchievements(userState), [userState]);

  useEffect(() => {
    const currentlyUnlocked = new Set(achievements.filter((a) => a.unlocked).map((a) => a.id));
    if (prevUnlockedRef.current.size === 0) {
      prevUnlockedRef.current = currentlyUnlocked;
      return;
    }
    for (const a of achievements) {
      if (a.unlocked && !prevUnlockedRef.current.has(a.id)) {
        cinemaAudio.playSfx('achievement');
        setToastMsg(`Achievement Unlocked: ${a.title}`);
        window.setTimeout(() => setToastMsg(null), 3600);
        break;
      }
    }
    prevUnlockedRef.current = currentlyUnlocked;
  }, [achievements]);

  // Audio mood sync per chapter
  useEffect(() => {
    cinemaAudio.setMood(chapterMeta.mood);
  }, [chapterMeta.mood]);

  // Playback timer loop
  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = 200;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + (intervalMs / 1000) * speed;
        if (next >= chapterMeta.durationSec) {
          if (autoAdvance && currentChapter < 12) {
            const nextChap = (currentChapter + 1) as ChapterId;
            cinemaAudio.playSfx('transition');
            setCurrentChapter(nextChap);
            lastSpokenCueRef.current = '';
            return 0;
          }
          setIsPlaying(false);
          return chapterMeta.durationSec;
        }
        return next;
      });
    }, intervalMs);
    return () => clearInterval(id);
  }, [isPlaying, speed, autoAdvance, currentChapter, chapterMeta.durationSec]);

  // Active narration cue + SpeechSynthesis trigger
  const activeCue = useMemo(() => {
    return (
      chapterMeta.cues.find((c) => elapsed >= c.startSec && elapsed < c.endSec) ??
      chapterMeta.cues[chapterMeta.cues.length - 1]
    );
  }, [chapterMeta, elapsed]);

  useEffect(() => {
    if (!isPlaying || !narrationOn || !activeCue) return;
    const cueKey = `${currentChapter}:${activeCue.startSec}`;
    if (lastSpokenCueRef.current !== cueKey) {
      lastSpokenCueRef.current = cueKey;
      cinemaAudio.speakCue(activeCue.text, speed);
    }
  }, [isPlaying, narrationOn, activeCue, currentChapter, speed]);

  const jumpToChapter = useCallback((id: ChapterId) => {
    cinemaAudio.playSfx('transition');
    cinemaAudio.stopNarration();
    lastSpokenCueRef.current = '';
    setCurrentChapter(id);
    setElapsed(0);
    setDrawerOpen(false);
  }, []);

  const replayChapter = useCallback(() => {
    cinemaAudio.playSfx('transition');
    cinemaAudio.stopNarration();
    lastSpokenCueRef.current = '';
    setElapsed(0);
    setIsPlaying(true);
  }, []);

  const togglePlay = useCallback(() => {
    cinemaAudio.playSfx('click');
    setIsPlaying((prev) => {
      const next = !prev;
      if (!next) cinemaAudio.stopNarration();
      return next;
    });
  }, []);

  const toggleFullscreen = useCallback(async () => {
    cinemaAudio.playSfx('click');
    if (!document.fullscreenElement && stageContainerRef.current) {
      await stageContainerRef.current.requestFullscreen().catch(() => undefined);
    } else if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight' && currentChapter < 12) {
        jumpToChapter((currentChapter + 1) as ChapterId);
      } else if (e.code === 'ArrowLeft' && currentChapter > 1) {
        jumpToChapter((currentChapter - 1) as ChapterId);
      } else if (e.key === 'r' || e.key === 'R') {
        replayChapter();
      } else if (e.key === 'f' || e.key === 'F') {
        void toggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentChapter, jumpToChapter, replayChapter, toggleFullscreen, togglePlay]);

  // Built-in 16:9 WebM Video Recording via browser display capture
  const handleToggleRecording = async () => {
    if (isRecording && recorderRef.current) {
      recorderRef.current.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } },
        audio: true,
      });
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'project-2028-documentary.webm';
        a.click();
        URL.revokeObjectURL(url);
        setIsRecording(false);
        setToastMsg('Exported project-2028-documentary.webm');
        window.setTimeout(() => setToastMsg(null), 3500);
      };
      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setToastMsg('Screen capture cancelled or unavailable in this browser');
      window.setTimeout(() => setToastMsg(null), 3000);
    }
  };

  // State updaters (automatically switch to 'live' when user edits personal metrics)
  const updateKpi = (key: keyof KpiMetrics, value: number) => {
    setUserState((prev) => ({
      ...prev,
      dataMode: 'live',
      kpis: { ...prev.kpis, [key]: value },
    }));
  };

  const updateAcademicTrack = (key: keyof AcademicTrackProgress, value: number) => {
    setUserState((prev) => ({
      ...prev,
      dataMode: 'live',
      academicTracks: { ...prev.academicTracks, [key]: value },
    }));
  };

  const toggleMilestone = (id: string) => {
    setUserState((prev) => ({
      ...prev,
      completedMilestones: {
        ...prev.completedMilestones,
        [id]: !prev.completedMilestones[id],
      },
    }));
  };

  const toggleSkill = (id: string) => {
    setUserState((prev) => ({
      ...prev,
      unlockedSkills: { ...prev.unlockedSkills, [id]: !prev.unlockedSkills[id] },
    }));
  };

  const unlockAllSkills = () => {
    const all: Record<string, boolean> = {};
    SKILL_TREE_NODES.forEach((n) => {
      all[n.id] = true;
    });
    setUserState((prev) => ({ ...prev, unlockedSkills: all }));
  };

  const resetSkills = () => {
    setUserState((prev) => ({ ...prev, unlockedSkills: INITIAL_UNLOCKED_SKILLS }));
  };

  const toggleHabit = (id: string) => {
    setUserState((prev) => ({
      ...prev,
      personalHabits: { ...prev.personalHabits, [id]: !prev.personalHabits[id] },
    }));
  };

  const switchDataMode = (mode: DataMode) => {
    setUserState((prev) => ({
      ...prev,
      dataMode: mode,
      kpis: mode === 'simulated' ? SIMULATED_KPIS : BASELINE_LIVE_KPIS,
    }));
  };

  const resetAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUserState(INITIAL_USER_STATE);
  };

  const totalDuration = CHAPTERS.reduce((s, c) => s + c.durationSec, 0);
  const overallElapsed =
    CHAPTERS.slice(0, currentChapter - 1).reduce((s, c) => s + c.durationSec, 0) + elapsed;

  return (
    <div className="min-h-screen w-full bg-[#040509] text-slate-100 flex flex-col items-center justify-center p-2 sm:p-4">
      {/* 16:9 Cinema Stage Container (scales seamlessly from 1080p to 4K) */}
      <div
        ref={stageContainerRef}
        className={`relative w-full max-w-[1600px] aspect-video overflow-hidden rounded-2xl border border-slate-800/90 bg-[#060812] shadow-[0_0_90px_rgba(37,99,235,0.16)] flex flex-col justify-between ${
          isFullscreen ? 'rounded-none border-0 max-w-none h-screen' : ''
        }`}
      >
        {/* Ambient Background Motion Layers */}
        <div className="pointer-events-none absolute inset-0 bg-os-grid opacity-70" />
        <div className="pointer-events-none absolute -top-40 -left-32 h-[420px] w-[420px] rounded-full bg-sky-500/12 blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-44 -right-24 h-[460px] w-[460px] rounded-full bg-violet-600/14 blur-[130px]" />

        {/* TOP CINEMA HUD */}
        <header className="relative z-20 flex items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-950/75 px-4 lg:px-6 py-2.5 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => {
                cinemaAudio.playSfx('click');
                setDrawerOpen((o) => !o);
              }}
              className="flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 text-xs font-mono-tech text-slate-200 hover:border-sky-400 cursor-pointer shrink-0"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-sky-400" />
              <span>Chapters</span>
            </button>

            <div className="truncate">
              <span className="font-mono-tech text-[11px] text-sky-400 mr-2">
                {chapterMeta.code} / 12
              </span>
              <span className="font-display text-sm font-semibold text-white">
                {chapterMeta.title}
              </span>
              <span className="hidden md:inline text-xs text-slate-400 ml-2.5">
                — {chapterMeta.subtitle}
              </span>
            </div>
          </div>

          {/* Right Audio, Mode & Export Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => jumpToChapter(10)}
              title="Data Mode (Click to open KPI Command Center)"
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-mono-tech cursor-pointer ${
                userState.dataMode === 'simulated'
                  ? 'border-amber-500/35 bg-amber-500/10 text-amber-300'
                  : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  userState.dataMode === 'simulated' ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
              />
              {userState.dataMode === 'simulated' ? 'SIMULATED SAMPLE' : 'USER LIVE DATA'}
            </button>

            <button
              onClick={() => {
                const next = !musicOn;
                setMusicOn(next);
                cinemaAudio.setMusicEnabled(next);
                cinemaAudio.playSfx('click');
              }}
              title="Toggle Procedural Ambient Score"
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-mono-tech cursor-pointer transition ${
                musicOn
                  ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                  : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
              }`}
            >
              <Music className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Score</span>
            </button>

            <button
              onClick={() => {
                const next = !narrationOn;
                setNarrationOn(next);
                cinemaAudio.setNarrationEnabled(next);
                lastSpokenCueRef.current = '';
                cinemaAudio.playSfx('click');
              }}
              title="Toggle Documentary Voiceover Narration"
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-mono-tech cursor-pointer transition ${
                narrationOn
                  ? 'border-violet-400/60 bg-violet-500/20 text-violet-200'
                  : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
              }`}
            >
              {narrationOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span className="hidden lg:inline">Voice</span>
            </button>

            <button
              onClick={() => {
                const next = !sfxOn;
                setSfxOn(next);
                cinemaAudio.setSfxEnabled(next);
              }}
              title="Toggle UI Sound Effects"
              className={`rounded-lg border p-1.5 cursor-pointer transition ${
                sfxOn
                  ? 'border-sky-400/40 bg-sky-500/10 text-sky-300'
                  : 'border-slate-800 bg-slate-900/70 text-slate-500'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
            </button>

            <button
              onClick={() => setCaptionsOn((c) => !c)}
              title="Toggle Documentary Subtitles"
              className={`rounded-lg border p-1.5 cursor-pointer transition ${
                captionsOn
                  ? 'border-sky-400/40 bg-sky-500/10 text-sky-300'
                  : 'border-slate-800 bg-slate-900/70 text-slate-500'
              }`}
            >
              <Captions className="h-3.5 w-3.5" />
            </button>

            <button
              onClick={() => void handleToggleRecording()}
              title="Record 16:9 1080p WebM Video of this Experience"
              className={`hidden md:flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-mono-tech cursor-pointer transition ${
                isRecording
                  ? 'border-rose-500 bg-rose-500/20 text-rose-200 animate-pulse'
                  : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
              }`}
            >
              <Video className="h-3.5 w-3.5" />
              <span>{isRecording ? 'Stop Rec' : 'Export Video'}</span>
            </button>
          </div>
        </header>

        {/* CHAPTER STAGE (Interactive Motion Canvas) */}
        <main className="relative z-10 flex-1 min-h-0 overflow-hidden" key={currentChapter}>
          {currentChapter === 1 && <Chapter1Mission elapsed={elapsed} />}
          {currentChapter === 2 && <Chapter2Status />}
          {currentChapter === 3 && <Chapter3CareerGap elapsed={elapsed} />}
          {currentChapter === 4 && (
            <Chapter4Roadmap
              completedMilestones={userState.completedMilestones}
              onToggleMilestone={toggleMilestone}
            />
          )}
          {currentChapter === 5 && (
            <Chapter5SkillTree
              unlockedSkills={userState.unlockedSkills}
              onToggleSkill={toggleSkill}
              onUnlockAll={unlockAllSkills}
              onResetSkills={resetSkills}
            />
          )}
          {currentChapter === 6 && <Chapter6DailyOS />}
          {currentChapter === 7 && (
            <Chapter7Academics
              cgpa={userState.kpis.cgpa}
              dataMode={userState.dataMode}
              tracks={userState.academicTracks}
              onUpdateTrack={updateAcademicTrack}
            />
          )}
          {currentChapter === 8 && (
            <Chapter8Fitness kpis={userState.kpis} onUpdateKpi={updateKpi} />
          )}
          {currentChapter === 9 && (
            <Chapter9Personal
              personalHabits={userState.personalHabits}
              onToggleHabit={toggleHabit}
            />
          )}
          {currentChapter === 10 && (
            <Chapter10KpiDashboard
              dataMode={userState.dataMode}
              kpis={userState.kpis}
              achievements={achievements}
              onUpdateKpi={updateKpi}
              onSwitchDataMode={switchDataMode}
              onResetAll={resetAll}
            />
          )}
          {currentChapter === 11 && <Chapter11Placement />}
          {currentChapter === 12 && (
            <Chapter12Graduation
              onReplayAll={() => {
                jumpToChapter(1);
                setIsPlaying(true);
              }}
              onOpenKpis={() => jumpToChapter(10)}
            />
          )}

          {/* Synced Documentary Captions Overlay */}
          {captionsOn && activeCue && (
            <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 w-[92%] max-w-3xl text-center">
              <div className="inline-block rounded-xl border border-slate-700/70 bg-slate-950/85 px-4 py-1.5 text-xs lg:text-[13px] text-slate-100 shadow-lg backdrop-blur-md">
                {activeCue.text}
              </div>
            </div>
          )}

          {/* Achievement Toast Notification */}
          {toastMsg && (
            <div className="absolute top-4 right-5 z-30 flex items-center gap-2 rounded-xl border border-amber-400/50 bg-slate-950/95 px-4 py-2.5 text-xs font-mono-tech text-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.25)] animate-camera-enter">
              <Award className="h-4 w-4 text-amber-400" />
              <span>{toastMsg}</span>
            </div>
          )}

          {/* Chapter Navigation Drawer */}
          {drawerOpen && (
            <div className="absolute inset-0 z-30 bg-slate-950/92 backdrop-blur-lg p-6 flex flex-col justify-between animate-camera-enter overflow-y-auto cinema-scroll">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <div className="text-[10px] font-mono-tech uppercase tracking-widest text-sky-400">
                    Interactive Documentary Index
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">
                    PROJECT 2028 — 12 Chapters
                  </h3>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-mono-tech text-slate-300 hover:text-white cursor-pointer"
                >
                  Close [Esc]
                </button>
              </div>

              <div className="my-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {CHAPTERS.map((ch) => {
                  const active = ch.id === currentChapter;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => jumpToChapter(ch.id)}
                      className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                        active
                          ? 'border-sky-400 bg-sky-500/15 shadow-[0_0_20px_rgba(56,189,248,0.2)]'
                          : 'border-slate-800 bg-slate-900/70 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono-tech">
                        <span className="text-sky-400">{ch.code}</span>
                        <span className="text-slate-400">{formatClock(ch.durationSec)}</span>
                      </div>
                      <div className="mt-1 font-display text-sm font-bold text-white">
                        {ch.title}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400 line-clamp-2">
                        {ch.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="text-[11px] font-mono-tech text-slate-400 flex justify-between border-t border-slate-800 pt-2">
                <span>Shortcuts: Space (Play/Pause) • ←/→ (Chapters) • R (Replay) • F (Fullscreen)</span>
                <span>16:9 Cinema Engine</span>
              </div>
            </div>
          )}
        </main>

        {/* BOTTOM CINEMA TRANSPORT & TIMELINE */}
        <footer className="relative z-20 border-t border-slate-800/80 bg-slate-950/85 px-4 lg:px-6 py-2.5 backdrop-blur-md space-y-2">
          {/* 12-Chapter Interactive Segment Bar */}
          <div className="grid grid-cols-12 gap-1">
            {CHAPTERS.map((ch) => {
              const active = ch.id === currentChapter;
              const passed = ch.id < currentChapter;
              const fillPct = passed
                ? 100
                : active
                  ? Math.min(100, Math.round((elapsed / ch.durationSec) * 100))
                  : 0;
              return (
                <button
                  key={ch.id}
                  onClick={() => jumpToChapter(ch.id)}
                  title={`${ch.code}: ${ch.title}`}
                  className="group relative h-2 rounded-full bg-slate-800/90 overflow-hidden cursor-pointer hover:h-2.5 transition-all"
                >
                  <div
                    className={`h-full transition-all duration-200 ${
                      active
                        ? 'bg-gradient-to-r from-sky-400 to-violet-400'
                        : 'bg-sky-500/70'
                    }`}
                    style={{ width: `${fillPct}%` }}
                  />
                </button>
              );
            })}
          </div>

          {/* Transport Controls Row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={togglePlay}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-sky-500 to-violet-500 text-white hover:opacity-95 cursor-pointer"
                title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
              </button>

              <button
                onClick={replayChapter}
                title="Replay Chapter (R)"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <button
                onClick={() => currentChapter > 1 && jumpToChapter((currentChapter - 1) as ChapterId)}
                disabled={currentChapter === 1}
                title="Previous Chapter"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                onClick={() => currentChapter < 12 && jumpToChapter((currentChapter + 1) as ChapterId)}
                disabled={currentChapter === 12}
                title="Next Chapter"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white disabled:opacity-35 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <div className="ml-2 font-mono-tech text-[11px] text-slate-300">
                <span>{formatClock(elapsed)}</span>
                <span className="text-slate-500"> / {formatClock(chapterMeta.durationSec)}</span>
                <span className="hidden md:inline text-slate-500 ml-3">
                  Total {formatClock(overallElapsed)} / {formatClock(totalDuration)}
                </span>
              </div>
            </div>

            {/* Chapter Scrubber + Speed + Fullscreen */}
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={chapterMeta.durationSec}
                step={0.5}
                value={elapsed}
                onChange={(e) => {
                  lastSpokenCueRef.current = '';
                  setElapsed(Number(e.target.value));
                }}
                className="hidden sm:block w-28 lg:w-44 h-1 accent-sky-400 cursor-pointer"
                aria-label="Chapter timeline scrubber"
              />

              <button
                onClick={() =>
                  setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))
                }
                className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] font-mono-tech text-slate-300 hover:text-white cursor-pointer"
              >
                {speed}x
              </button>

              <button
                onClick={() => setAutoAdvance((a) => !a)}
                className={`hidden sm:inline-flex rounded-lg border px-2.5 py-1 text-[11px] font-mono-tech cursor-pointer ${
                  autoAdvance
                    ? 'border-sky-500/40 bg-sky-500/15 text-sky-200'
                    : 'border-slate-800 bg-slate-900 text-slate-400'
                }`}
              >
                Auto {autoAdvance ? 'ON' : 'OFF'}
              </button>

              <button
                onClick={() => void toggleFullscreen()}
                title="Toggle 16:9 Fullscreen (1080p / 4K)"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
