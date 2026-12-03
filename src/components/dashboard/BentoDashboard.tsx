import React, { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Flame,
  GraduationCap,
  Lock,
  Play,
  RotateCcw,
} from 'lucide-react';
import { ALL_UNITS, STAGES } from '../../data/curriculum';
import type { CEFRLevel, NavTab } from '../../types/curriculum';
import { useLearning } from '../../context/LearningContext';
import { CefrDonutCard, SkillMasteryCard, StudyTrendCard } from './SkillVisuals';

interface BentoDashboardProps {
  onStartUnit: (unitId: string) => void;
  onNavigateTab: (tab: NavTab) => void;
}

export const BentoDashboard: React.FC<BentoDashboardProps> = ({
  onStartUnit,
  onNavigateTab,
}) => {
  const {
    state,
    todayXp,
    overallAccuracy,
    completedUnitsCount,
    isUnitUnlocked,
  } = useLearning();
  const [stageFilter, setStageFilter] = useState<'ALL' | CEFRLevel>('ALL');

  // Identify the next recommended unlocked unit that isn't completed yet
  const recommendedUnit =
    ALL_UNITS.find((u) => isUnitUnlocked(u.id) && !state.unitProgress[u.id]?.completed) ??
    ALL_UNITS[ALL_UNITS.length - 1];

  const visibleStages =
    stageFilter === 'ALL'
      ? STAGES
      : STAGES.filter((s) => s.level === stageFilter);

  return (
    <div className="space-y-8 animate-enter">
      {/* Page Title & Primary Continue Action (clean, direct — no greeting slop) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            English Mastery Overview
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Structured A1–B2+ path · Pass any unit with 70%+ accuracy to unlock the next
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartUnit(recommendedUnit.id)}
          className="h-11 px-5 rounded-full bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)] hover:opacity-92 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity shrink-0"
        >
          <Play size={15} strokeWidth={2.2} fill="currentColor" aria-hidden="true" />
          <span>Continue {recommendedUnit.code}</span>
        </button>
      </div>

      {/* ROW 1: Three Signature KPI Bento Cards (Cognify-inspired clarity) */}
      <section aria-label="Key progress metrics" className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: CEFR Level & XP */}
        <div className="bento-card p-6 flex flex-col justify-between gap-5 min-w-0 overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[var(--brand-soft)] text-[var(--brand)] flex items-center justify-center shrink-0">
                <GraduationCap size={21} strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--text-secondary)]">Current Stage</p>
                <p className="text-xs text-[var(--text-muted)]">CEFR {state.currentLevel} track</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onStartUnit(recommendedUnit.id)}
              aria-label={`Continue ${recommendedUnit.title}`}
              className="w-9 h-9 rounded-full bg-[var(--bg-well)] hover:bg-[var(--bg-well-hover)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              <ArrowUpRight size={16} strokeWidth={1.75} />
            </button>
          </div>

          <div className="flex items-baseline gap-2.5">
            <span className="text-4xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
              {state.currentLevel}
            </span>
            <span className="font-mono-data text-xs font-semibold text-[var(--brand-fg)] bg-[var(--brand-soft)] px-2.5 py-0.5 rounded-full">
              {state.xp.toLocaleString()} XP
            </span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-[var(--text-muted)]">
              {completedUnitsCount} of {ALL_UNITS.length} units completed
            </span>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--bg-well)] text-[var(--text-secondary)]">
              {state.demoUnlockAll ? 'All open' : 'Progressive'}
            </span>
          </div>
        </div>

        {/* Card 2: Daily Streak & XP Goal */}
        <div className="bento-card p-6 flex flex-col justify-between gap-5 min-w-0 overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[var(--amber-soft)] text-[var(--amber)] flex items-center justify-center shrink-0">
                <Flame size={21} strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--text-secondary)]">Active Streak</p>
                <p className="text-xs text-[var(--text-muted)]">Consistent daily practice</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('sandbox')}
              aria-label="Open quick practice sandbox"
              className="w-9 h-9 rounded-full bg-[var(--bg-well)] hover:bg-[var(--bg-well-hover)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              <ArrowUpRight size={16} strokeWidth={1.75} />
            </button>
          </div>

          <div className="flex items-baseline gap-2.5">
            <span className="text-4xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
              {state.streakDays}
            </span>
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              {state.streakDays === 1 ? 'day' : 'days'}
            </span>
            <span className="font-mono-data text-xs font-semibold text-[var(--success-fg)] bg-[var(--success-soft)] px-2.5 py-0.5 rounded-full ml-auto">
              +{todayXp} XP today
            </span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-[var(--text-muted)]">
              Daily target: {state.dailyXpGoal} XP
            </span>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--bg-well)] text-[var(--text-secondary)]">
              {todayXp >= state.dailyXpGoal ? 'Goal met' : 'In progress'}
            </span>
          </div>
        </div>

        {/* Card 3: Mistake Review Bank & Accuracy */}
        <div className="bento-card p-6 flex flex-col justify-between gap-5 min-w-0 overflow-hidden">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                  state.mistakes.length > 0
                    ? 'bg-[var(--error-soft)] text-[var(--error)]'
                    : 'bg-[var(--success-soft)] text-[var(--success)]'
                }`}
              >
                <RotateCcw size={20} strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--text-secondary)]">Mistake Bank</p>
                <p className="text-xs text-[var(--text-muted)]">2x correct clears item</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('mistakes')}
              aria-label="Open Mistake Review Bank"
              className="w-9 h-9 rounded-full bg-[var(--bg-well)] hover:bg-[var(--bg-well-hover)] flex items-center justify-center text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              <ArrowUpRight size={16} strokeWidth={1.75} />
            </button>
          </div>

          <div className="flex items-baseline gap-2.5">
            <span className="text-4xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
              {state.mistakes.length}
            </span>
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              {state.mistakes.length === 1 ? 'item due' : 'items due'}
            </span>
            {state.totalAnswered > 0 && (
              <span className="font-mono-data text-xs font-semibold text-[var(--text-secondary)] bg-[var(--bg-well)] px-2.5 py-0.5 rounded-full ml-auto">
                {overallAccuracy}% accuracy
              </span>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-[var(--text-muted)]">
              {state.mistakes.length > 0
                ? 'Ready for focused recovery'
                : 'Queue clear — keep practicing'}
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('mistakes')}
              className={`text-xs font-semibold px-3 py-1 rounded-full cursor-pointer transition-colors ${
                state.mistakes.length > 0
                  ? 'bg-[var(--error-soft)] text-[var(--error-fg)] hover:bg-[var(--error)] hover:text-white'
                  : 'bg-[var(--bg-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Review
            </button>
          </div>
        </div>
      </section>

      {/* ROW 2: Three Data-Visualization Bento Cards */}
      <section aria-label="Skill and curriculum analytics" className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SkillMasteryCard skillScores={state.skillScores} />
        <CefrDonutCard unitProgress={state.unitProgress} />
        <StudyTrendCard
          dailyActivity={state.dailyActivity}
          todayXp={todayXp}
          dailyXpGoal={state.dailyXpGoal}
          totalXp={state.xp}
          clearedMistakes={state.clearedMistakesCount}
        />
      </section>

      {/* SECTION 3: Complete End-to-End CEFR Learning Path (4 Stages × 3 Units) */}
      <section aria-label="Structured CEFR learning path" className="space-y-6 pt-2">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Structured CEFR Learning Path
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-0.5">
              4 progressive stages · 12 complete units from A1 survival to B2+ mastery
            </p>
          </div>

          {/* Stage Filter Pills */}
          <div
            className="inline-flex flex-wrap items-center gap-1 bg-[var(--bg-surface)] p-1.5 rounded-2xl sm:rounded-full self-start xl:self-auto shrink-0"
            style={{ boxShadow: 'var(--card-shadow)' }}
            role="tablist"
            aria-label="Filter curriculum by CEFR stage"
          >
            {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => {
              const active = stageFilter === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStageFilter(lvl)}
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-well)]'
                  }`}
                >
                  {lvl === 'ALL' ? 'All Stages' : `Stage ${lvl}`}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-8">
          {visibleStages.map((stage) => {
            const doneInStage = stage.units.filter(
              (u) => state.unitProgress[u.id]?.completed
            ).length;

            return (
              <div key={stage.level} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-9 px-3.5 rounded-full text-white font-mono-data text-sm font-bold inline-flex items-center justify-center"
                      style={{ backgroundColor: stage.accentColor }}
                    >
                      {stage.level}
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-[var(--text-primary)] leading-tight">
                        {stage.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                        {stage.tagline}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-data text-xs font-semibold px-3 py-1 rounded-full bg-[var(--bg-surface)] text-[var(--text-secondary)]">
                    {doneInStage} / {stage.units.length} passed
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {stage.units.map((unit) => {
                    const unlocked = isUnitUnlocked(unit.id);
                    const progress = state.unitProgress[unit.id];
                    const completed = Boolean(progress?.completed);
                    const isNextUp = unit.id === recommendedUnit.id;

                    return (
                      <div
                        key={unit.id}
                        className={`bento-card p-6 flex flex-col justify-between gap-5 ${
                          unlocked ? 'bento-card-interactive' : 'opacity-72'
                        } ${isNextUp ? 'ring-2 ring-[var(--brand)]' : ''}`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-data text-xs font-semibold px-2.5 py-1 rounded-lg bg-[var(--bg-well)] text-[var(--text-secondary)]">
                              {unit.code}
                            </span>

                            {completed ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--success-soft)] text-[var(--success-fg)]">
                                <CheckCircle2 size={14} strokeWidth={2} />
                                {progress.bestAccuracy}%
                              </span>
                            ) : !unlocked ? (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)]">
                                <Lock size={14} strokeWidth={1.75} />
                                Locked
                              </span>
                            ) : (
                              <span className="text-xs font-semibold text-[var(--brand-fg)] bg-[var(--brand-soft)] px-2.5 py-1 rounded-full">
                                {isNextUp ? 'Up next' : 'Ready'}
                              </span>
                            )}
                          </div>

                          <div className="space-y-1">
                            <h4 className="text-base font-semibold text-[var(--text-primary)] leading-snug">
                              {unit.title}
                            </h4>
                            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                              {unit.subtitle}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {unit.focusSkills.slice(0, 3).map((sk) => (
                              <span
                                key={sk}
                                className="text-[11px] font-medium capitalize px-2 py-0.5 rounded-md bg-[var(--bg-well)] text-[var(--text-muted)]"
                              >
                                {sk}
                              </span>
                            ))}
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--bg-well)] text-[var(--text-muted)]">
                              <Clock size={11} />
                              {unit.estimatedMinutes}m
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
                          <span className="font-mono-data text-xs font-semibold text-[var(--text-muted)]">
                            {unit.exercises.length} drills · +{unit.baseXp} XP
                          </span>

                          <button
                            type="button"
                            disabled={!unlocked}
                            onClick={() => onStartUnit(unit.id)}
                            className={`h-10 px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
                              unlocked
                                ? completed
                                  ? 'bg-[var(--bg-well)] hover:bg-[var(--bg-well-hover)] text-[var(--text-primary)] cursor-pointer'
                                  : 'bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white cursor-pointer'
                                : 'bg-[var(--bg-well)] text-[var(--text-muted)] cursor-not-allowed'
                            }`}
                          >
                            {!unlocked ? (
                              <>
                                <Lock size={14} />
                                Locked
                              </>
                            ) : completed ? (
                              <>Replay unit</>
                            ) : (
                              <>
                                Start unit
                                <ArrowUpRight size={15} />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
