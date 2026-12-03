import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ALL_UNIT_IDS,
  ALL_UNITS,
  getNextUnitId,
  getUnlockedIdsForPlacement,
  STAGE_UNIT_IDS,
  UNIT_MAP,
} from '../data/curriculum';
import type {
  CEFRLevel,
  DailyActivityEntry,
  Exercise,
  LearnerState,
  MistakeItem,
  SkillKey,
  SpeechAccent,
} from '../types/curriculum';

const STORAGE_KEY = 'fluentpath_state_v1';
const LEGACY_STORAGE_KEY = 'linguaforge_state_v1';
const STATE_VERSION = 1;

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayIso(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildLastSevenDays(existing: DailyActivityEntry[]): DailyActivityEntry[] {
  const map = new Map(existing.map((e) => [e.date, e]));
  const result: DailyActivityEntry[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - offset);
    const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')}`;
    result.push(map.get(iso) ?? { date: iso, xp: 0, exercisesCompleted: 0 });
  }
  return result;
}

function detectInitialTheme(): 'light' | 'dark' {
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function createInitialState(): LearnerState {
  return {
    version: STATE_VERSION,
    hasCompletedOnboarding: false,
    placementLevel: null,
    currentLevel: 'A1',
    xp: 0,
    dailyXpGoal: 100,
    streakDays: 0,
    lastActiveDate: null,
    unlockedUnitIds: [ALL_UNIT_IDS[0]],
    unitProgress: {},
    skillScores: {
      listening: 10,
      speaking: 10,
      reading: 10,
      writing: 10,
      grammar: 10,
      vocabulary: 10,
    },
    mistakes: [],
    clearedMistakesCount: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    dailyActivity: buildLastSevenDays([]),
    theme: detectInitialTheme(),
    accent: 'en-US',
    demoUnlockAll: false,
  };
}

function loadPersistedState(): LearnerState {
  const fallback = createInitialState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<LearnerState>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    return {
      ...fallback,
      ...parsed,
      unlockedUnitIds:
        Array.isArray(parsed.unlockedUnitIds) && parsed.unlockedUnitIds.length > 0
          ? parsed.unlockedUnitIds
          : fallback.unlockedUnitIds,
      skillScores: {
        ...fallback.skillScores,
        ...(parsed.skillScores ?? {}),
      },
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      dailyActivity: buildLastSevenDays(
        Array.isArray(parsed.dailyActivity) ? parsed.dailyActivity : []
      ),
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      accent: parsed.accent === 'en-GB' ? 'en-GB' : 'en-US',
    };
  } catch {
    return fallback;
  }
}

function computeCurrentCefrLevel(
  unlockedIds: string[],
  unitProgress: LearnerState['unitProgress'],
  placementLevel: CEFRLevel | null
): CEFRLevel {
  const levels: CEFRLevel[] = ['B2', 'B1', 'A2', 'A1'];
  for (const lvl of levels) {
    const ids = STAGE_UNIT_IDS[lvl];
    const hasCompleted = ids.some((id) => unitProgress[id]?.completed);
    const hasUnlocked = ids.some((id) => unlockedIds.includes(id));
    if (hasCompleted || hasUnlocked) {
      return lvl;
    }
  }
  return placementLevel ?? 'A1';
}

function applyActivityAndStreak(
  prev: LearnerState,
  deltaXp: number,
  exercisesDelta: number
): Pick<LearnerState, 'xp' | 'streakDays' | 'lastActiveDate' | 'dailyActivity'> {
  const today = getTodayIso();
  const yesterday = getYesterdayIso();

  let streakDays = prev.streakDays;
  if (prev.lastActiveDate !== today) {
    if (prev.lastActiveDate === yesterday) {
      streakDays = Math.max(1, prev.streakDays + 1);
    } else {
      streakDays = 1;
    }
  } else if (streakDays === 0) {
    streakDays = 1;
  }

  const normalizedDays = buildLastSevenDays(prev.dailyActivity);
  const updatedDays = normalizedDays.map((entry) =>
    entry.date === today
      ? {
          ...entry,
          xp: entry.xp + deltaXp,
          exercisesCompleted: entry.exercisesCompleted + exercisesDelta,
        }
      : entry
  );

  return {
    xp: prev.xp + deltaXp,
    streakDays,
    lastActiveDate: today,
    dailyActivity: updatedDays,
  };
}

export interface UnitCompletionOutcome {
  passed: boolean;
  accuracy: number;
  xpAwarded: number;
  newlyUnlockedUnitId: string | null;
}

export interface LearningContextValue {
  state: LearnerState;
  todayXp: number;
  overallAccuracy: number;
  completedUnitsCount: number;
  isUnitUnlocked: (unitId: string) => boolean;
  startFromZero: () => void;
  applyPlacementResult: (level: CEFRLevel, scorePercent: number) => void;
  recordExerciseAnswer: (params: {
    exercise: Exercise;
    isCorrect: boolean;
    unitId: string;
    unitTitle: string;
    level: CEFRLevel;
    addToMistakesOnWrong?: boolean;
  }) => void;
  completeUnit: (params: {
    unitId: string;
    correctCount: number;
    totalCount: number;
  }) => UnitCompletionOutcome;
  recordMistakeReview: (mistakeId: string, isCorrect: boolean) => { cleared: boolean; newStreak: number };
  awardBonusXp: (xp: number, skill?: SkillKey) => void;
  toggleTheme: () => void;
  setAccent: (accent: SpeechAccent) => void;
  toggleDemoUnlockAll: () => void;
  resetAllProgress: () => void;
}

const LearningContext = createContext<LearningContextValue | null>(null);

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LearnerState>(loadPersistedState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const value = useMemo<LearningContextValue>(() => {
    const today = getTodayIso();
    const todayEntry = state.dailyActivity.find((d) => d.date === today);
    const todayXp = todayEntry?.xp ?? 0;

    const overallAccuracy =
      state.totalAnswered > 0
        ? Math.round((state.totalCorrect / state.totalAnswered) * 100)
        : 0;

    const completedUnitsCount = ALL_UNITS.filter(
      (u) => state.unitProgress[u.id]?.completed
    ).length;

    const isUnitUnlocked = (unitId: string) => {
      if (state.demoUnlockAll) return true;
      return state.unlockedUnitIds.includes(unitId);
    };

    const startFromZero = () => {
      setState((prev) => ({
        ...prev,
        hasCompletedOnboarding: true,
        placementLevel: 'A1',
        currentLevel: 'A1',
        unlockedUnitIds: Array.from(new Set([...prev.unlockedUnitIds, ALL_UNIT_IDS[0]])),
      }));
    };

    const applyPlacementResult = (level: CEFRLevel, scorePercent: number) => {
      setState((prev) => {
        const unlocked = Array.from(
          new Set([...prev.unlockedUnitIds, ...getUnlockedIdsForPlacement(level)])
        );
        const baseline =
          level === 'B2' ? 68 : level === 'B1' ? 52 : level === 'A2' ? 34 : 16;
        const skillScores: Record<SkillKey, number> = {
          listening: Math.max(prev.skillScores.listening, baseline),
          speaking: Math.max(prev.skillScores.speaking, Math.max(15, baseline - 8)),
          reading: Math.max(prev.skillScores.reading, baseline),
          writing: Math.max(prev.skillScores.writing, Math.max(15, baseline - 6)),
          grammar: Math.max(prev.skillScores.grammar, Math.round((baseline + scorePercent) / 2)),
          vocabulary: Math.max(prev.skillScores.vocabulary, baseline),
        };
        const activityPatch = applyActivityAndStreak(prev, 50, 8);

        return {
          ...prev,
          ...activityPatch,
          hasCompletedOnboarding: true,
          placementLevel: level,
          currentLevel: level,
          unlockedUnitIds: unlocked,
          skillScores,
        };
      });
    };

    const recordExerciseAnswer: LearningContextValue['recordExerciseAnswer'] = ({
      exercise,
      isCorrect,
      unitId,
      unitTitle,
      level,
      addToMistakesOnWrong = true,
    }) => {
      setState((prev) => {
        const currentSkill = prev.skillScores[exercise.skill] ?? 10;
        const nextSkill = isCorrect
          ? Math.min(100, currentSkill + 4)
          : Math.max(5, currentSkill - 1);

        let nextMistakes = prev.mistakes;
        if (
          !isCorrect &&
          addToMistakesOnWrong &&
          exercise.type !== 'writing-email' &&
          exercise.type !== 'desert-island'
        ) {
          const existingIdx = prev.mistakes.findIndex((m) => m.id === exercise.id);
          const nowIso = new Date().toISOString();
          if (existingIdx >= 0) {
            nextMistakes = prev.mistakes.map((m, i) =>
              i === existingIdx
                ? { ...m, wrongCount: m.wrongCount + 1, correctStreak: 0, lastReviewedAt: nowIso }
                : m
            );
          } else {
            const newItem: MistakeItem = {
              id: exercise.id,
              unitId,
              unitTitle,
              level,
              exercise,
              wrongCount: 1,
              correctStreak: 0,
              addedAt: nowIso,
            };
            nextMistakes = [newItem, ...prev.mistakes];
          }
        }

        const xpDelta = isCorrect ? 10 : 2;
        const activityPatch = applyActivityAndStreak(prev, xpDelta, 1);

        return {
          ...prev,
          ...activityPatch,
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
          skillScores: {
            ...prev.skillScores,
            [exercise.skill]: nextSkill,
          },
          mistakes: nextMistakes,
        };
      });
    };

    const completeUnit: LearningContextValue['completeUnit'] = ({
      unitId,
      correctCount,
      totalCount,
    }) => {
      const unit = UNIT_MAP[unitId];
      const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 100;
      const passed = accuracy >= 70;
      const baseXp = unit?.baseXp ?? 80;
      const xpAwarded = passed ? Math.round(baseXp * (0.7 + (accuracy / 100) * 0.5)) : 20;
      const candidateNext = passed ? getNextUnitId(unitId) : null;

      let newlyUnlockedUnitId: string | null = null;

      setState((prev) => {
        const existingProg = prev.unitProgress[unitId];
        const alreadyUnlockedNext = candidateNext
          ? prev.unlockedUnitIds.includes(candidateNext)
          : true;

        if (candidateNext && !alreadyUnlockedNext) {
          newlyUnlockedUnitId = candidateNext;
        }

        const nextUnlocked =
          candidateNext && !alreadyUnlockedNext
            ? [...prev.unlockedUnitIds, candidateNext]
            : prev.unlockedUnitIds;

        const nextUnitProgress: LearnerState['unitProgress'] = {
          ...prev.unitProgress,
          [unitId]: {
            completed: passed || Boolean(existingProg?.completed),
            bestAccuracy: Math.max(accuracy, existingProg?.bestAccuracy ?? 0),
            attempts: (existingProg?.attempts ?? 0) + 1,
            xpEarned: (existingProg?.xpEarned ?? 0) + xpAwarded,
            lastCompletedAt: new Date().toISOString(),
          },
        };

        const nextSkills = { ...prev.skillScores };
        if (passed && unit) {
          for (const sk of unit.focusSkills) {
            nextSkills[sk] = Math.min(100, (nextSkills[sk] ?? 10) + 7);
          }
        }

        const activityPatch = applyActivityAndStreak(prev, xpAwarded, 0);
        const currentLevel = computeCurrentCefrLevel(
          nextUnlocked,
          nextUnitProgress,
          prev.placementLevel
        );

        return {
          ...prev,
          ...activityPatch,
          currentLevel,
          unlockedUnitIds: nextUnlocked,
          unitProgress: nextUnitProgress,
          skillScores: nextSkills,
        };
      });

      return {
        passed,
        accuracy,
        xpAwarded,
        newlyUnlockedUnitId:
          candidateNext && !state.unlockedUnitIds.includes(candidateNext)
            ? candidateNext
            : newlyUnlockedUnitId,
      };
    };

    const recordMistakeReview: LearningContextValue['recordMistakeReview'] = (
      mistakeId,
      isCorrect
    ) => {
      const target = state.mistakes.find((m) => m.id === mistakeId);
      const currentStreak = target?.correctStreak ?? 0;
      const newStreak = isCorrect ? currentStreak + 1 : 0;
      const cleared = isCorrect && newStreak >= 2;

      setState((prev) => {
        const nowIso = new Date().toISOString();
        const found = prev.mistakes.find((m) => m.id === mistakeId);
        if (!found) return prev;

        const computedStreak = isCorrect ? found.correctStreak + 1 : 0;
        const isCleared = isCorrect && computedStreak >= 2;

        const nextMistakes = isCleared
          ? prev.mistakes.filter((m) => m.id !== mistakeId)
          : prev.mistakes.map((m) =>
              m.id === mistakeId
                ? {
                    ...m,
                    correctStreak: computedStreak,
                    wrongCount: isCorrect ? m.wrongCount : m.wrongCount + 1,
                    lastReviewedAt: nowIso,
                  }
                : m
            );

        const xpDelta = isCleared ? 25 : isCorrect ? 12 : 2;
        const activityPatch = applyActivityAndStreak(prev, xpDelta, 1);

        const skill = found.exercise.skill;
        const nextSkillVal = isCorrect
          ? Math.min(100, (prev.skillScores[skill] ?? 10) + (isCleared ? 5 : 2))
          : prev.skillScores[skill] ?? 10;

        return {
          ...prev,
          ...activityPatch,
          mistakes: nextMistakes,
          clearedMistakesCount: prev.clearedMistakesCount + (isCleared ? 1 : 0),
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
          skillScores: {
            ...prev.skillScores,
            [skill]: nextSkillVal,
          },
        };
      });

      return { cleared, newStreak };
    };

    const awardBonusXp = (xp: number, skill?: SkillKey) => {
      setState((prev) => {
        const activityPatch = applyActivityAndStreak(prev, xp, 1);
        const nextSkills = { ...prev.skillScores };
        if (skill) {
          nextSkills[skill] = Math.min(100, (nextSkills[skill] ?? 10) + 3);
        }
        return {
          ...prev,
          ...activityPatch,
          skillScores: nextSkills,
        };
      });
    };

    const toggleTheme = () => {
      setState((prev) => ({
        ...prev,
        theme: prev.theme === 'dark' ? 'light' : 'dark',
      }));
    };

    const setAccent = (accent: SpeechAccent) => {
      setState((prev) => ({ ...prev, accent }));
    };

    const toggleDemoUnlockAll = () => {
      setState((prev) => ({ ...prev, demoUnlockAll: !prev.demoUnlockAll }));
    };

    const resetAllProgress = () => {
      const fresh = createInitialState();
      setState((prev) => ({
        ...fresh,
        theme: prev.theme,
        accent: prev.accent,
      }));
    };

    return {
      state,
      todayXp,
      overallAccuracy,
      completedUnitsCount,
      isUnitUnlocked,
      startFromZero,
      applyPlacementResult,
      recordExerciseAnswer,
      completeUnit,
      recordMistakeReview,
      awardBonusXp,
      toggleTheme,
      setAccent,
      toggleDemoUnlockAll,
      resetAllProgress,
    };
  }, [state]);

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
};

export function useLearning(): LearningContextValue {
  const ctx = useContext(LearningContext);
  if (!ctx) {
    throw new Error('useLearning must be used inside LearningProvider');
  }
  return ctx;
}
