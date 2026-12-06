export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type DataMode = 'simulated' | 'live';

export interface NarrationCue {
  startSec: number;
  endSec: number;
  text: string;
}

export interface ChapterMeta {
  id: ChapterId;
  code: string;
  title: string;
  subtitle: string;
  durationSec: number;
  mood: 'mission' | 'analytical' | 'drive' | 'system' | 'triumph';
  cues: NarrationCue[];
}

export interface KpiMetrics {
  // Career
  dsaSolved: number;
  topicsMastered: number;
  projectsCompleted: number;
  internshipApplications: number;
  mockInterviews: number;
  // Academics
  cgpa: number;
  lectureRevisionPct: number;
  assignmentsCompleted: number;
  practiceTestScore: number;
  // Fitness
  runningDistanceKm: number;
  strengthSessions: number;
  sleepConsistencyPct: number;
  fitnessProgressPct: number;
  // Personal
  booksRead: number;
  pagesCompleted: number;
  communicationPracticeHours: number;
  screenTimeHours: number;
}

export interface AcademicTrackProgress {
  dailyLectureRevision: number;
  weeklyRevision: number;
  assignmentCompletion: number;
  practicalPrep: number;
  midtermPrep: number;
  endSemPrep: number;
}

export interface SkillNode {
  id: string;
  label: string;
  category: 'language' | 'core' | 'backend' | 'architecture' | 'infra';
  x: number; // 0..1000 SVG space
  y: number; // 0..520 SVG space
  deps: string[];
  level: string;
  summary: string;
  milestones: string[];
}

export interface SemesterMilestone {
  id: string;
  label: string;
  detail: string;
}

export interface SemesterPlan {
  id: 'sem2' | 'sem3' | 'sem4';
  code: string;
  title: string;
  window: string;
  objective: string;
  targetBadge: string;
  milestones: SemesterMilestone[];
}

export interface DailyBlock {
  startHour: number; // 0..24 decimal (e.g., 5.5 = 05:30)
  endHour: number;
  title: string;
  category: 'health' | 'college' | 'dsa' | 'dev' | 'academics' | 'personal' | 'rest';
  detail: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  category: 'career' | 'academics' | 'fitness' | 'personal' | 'system';
  unlocked: boolean;
  metricLabel: string;
}

export interface UserState {
  dataMode: DataMode;
  unlockedSkills: Record<string, boolean>;
  completedMilestones: Record<string, boolean>;
  kpis: KpiMetrics;
  academicTracks: AcademicTrackProgress;
  personalHabits: Record<string, boolean>;
}
