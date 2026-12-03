import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { UNIT_MAP } from '../../data/curriculum';
import { useLearning, type UnitCompletionOutcome } from '../../context/LearningContext';
import { MicroLessonCard } from '../exercises/MicroLessonCard';
import { ExerciseRenderer } from '../exercises/ExerciseRenderer';
import { stopSpeaking } from '../../services/speech';

interface UnitPlayerProps {
  unitId: string;
  onExit: () => void;
  onStartUnit: (unitId: string) => void;
  onOpenMistakes: () => void;
}

export const UnitPlayer: React.FC<UnitPlayerProps> = ({
  unitId,
  onExit,
  onStartUnit,
  onOpenMistakes,
}) => {
  const unit = UNIT_MAP[unitId];
  const { recordExerciseAnswer, completeUnit } = useLearning();

  const [phase, setPhase] = useState<'lesson' | 'practice' | 'summary'>('lesson');
  const [exIndex, setExIndex] = useState(0);
  const [answeredCurrent, setAnsweredCurrent] = useState(false);
  const [results, setResults] = useState<Array<{ id: string; correct: boolean }>>([]);
  const [outcome, setOutcome] = useState<UnitCompletionOutcome | null>(null);

  if (!unit) {
    return (
      <div className="bento-card p-8 text-center space-y-4">
        <p className="text-base font-semibold">Unit not found.</p>
        <button
          type="button"
          onClick={onExit}
          className="h-11 px-5 rounded-xl bg-[var(--brand)] text-white text-sm font-semibold cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const currentExercise = unit.exercises[exIndex];
  const missedInSession = results.filter((r) => !r.correct).length;

  const handleExit = () => {
    stopSpeaking();
    onExit();
  };

  const handleAnswer = (isCorrect: boolean, skipped?: boolean) => {
    if (answeredCurrent) return;
    setAnsweredCurrent(true);
    setResults((prev) => [...prev, { id: currentExercise.id, correct: isCorrect }]);
    recordExerciseAnswer({
      exercise: currentExercise,
      isCorrect,
      unitId: unit.id,
      unitTitle: `${unit.code}: ${unit.title}`,
      level: unit.level,
      addToMistakesOnWrong: !skipped,
    });
  };

  const handleNext = () => {
    stopSpeaking();
    if (exIndex + 1 < unit.exercises.length) {
      setExIndex((i) => i + 1);
      setAnsweredCurrent(false);
    } else {
      const correctCount = results.filter((r) => r.correct).length;
      const summary = completeUnit({
        unitId: unit.id,
        correctCount,
        totalCount: unit.exercises.length,
      });
      setOutcome(summary);
      setPhase('summary');
    }
  };

  const handleRetryUnit = () => {
    stopSpeaking();
    setPhase('practice');
    setExIndex(0);
    setAnsweredCurrent(false);
    setResults([]);
    setOutcome(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-enter">
      {/* Sticky Unit Header Bar */}
      <div className="bento-card px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleExit}
            className="h-10 px-3.5 rounded-xl bg-[var(--bg-well)] hover:bg-[var(--bg-well-hover)] text-xs sm:text-sm font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ArrowLeft size={16} strokeWidth={1.75} />
            Exit
          </button>
          <div>
            <p className="text-xs font-semibold text-[var(--brand-fg)]">
              {unit.level} · {unit.code}
            </p>
            <h1 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] leading-tight">
              {unit.title}
            </h1>
          </div>
        </div>

        {/* Phase Indicator / Progress */}
        <div className="flex items-center gap-3 ml-auto">
          {phase === 'practice' && (
            <button
              type="button"
              onClick={() => setPhase('lesson')}
              className="h-9 px-3 rounded-xl bg-[var(--bg-well)] hover:bg-[var(--bg-well-hover)] text-xs font-medium text-[var(--text-secondary)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen size={14} />
              Concept card
            </button>
          )}
          {phase === 'practice' && (
            <div className="flex items-center gap-2.5">
              <div className="w-24 sm:w-36 h-2.5 rounded-full bg-[var(--bg-well)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--brand)] transition-[width] duration-300"
                  style={{
                    width: `${((exIndex + (answeredCurrent ? 1 : 0)) / unit.exercises.length) * 100}%`,
                  }}
                />
              </div>
              <span className="font-mono-data text-xs font-semibold text-[var(--text-secondary)]">
                {exIndex + 1}/{unit.exercises.length}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* PHASE 1: Micro-Lesson Concept Card */}
      {phase === 'lesson' && (
        <MicroLessonCard
          unitCode={unit.code}
          unitTitle={unit.title}
          level={unit.level}
          lesson={unit.microLesson}
          onStartExercises={() => {
            stopSpeaking();
            setPhase('practice');
          }}
        />
      )}

      {/* PHASE 2: Active Exercises */}
      {phase === 'practice' && currentExercise && (
        <div className="bento-card p-6 sm:p-8 space-y-6">
          <ExerciseRenderer
            exercise={currentExercise}
            onAnswer={handleAnswer}
          />

          {answeredCurrent && (
            <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="h-12 px-6 rounded-2xl bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)] hover:opacity-92 text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer transition-opacity"
              >
                {exIndex + 1 < unit.exercises.length ? 'Continue' : 'Finish unit'}
                <ArrowRight size={17} strokeWidth={2} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* PHASE 3: Unit Summary & Unlock Celebration */}
      {phase === 'summary' && outcome && (
        <div className="bento-card p-7 sm:p-9 space-y-7 animate-enter">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 ${
                outcome.passed
                  ? 'bg-[var(--success-soft)] text-[var(--success)]'
                  : 'bg-[var(--amber-soft)] text-[var(--amber)]'
              }`}
            >
              {outcome.passed ? <Award size={32} strokeWidth={1.75} /> : <RotateCcw size={30} />}
            </div>
            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
                {outcome.passed ? `${unit.code} Mastered` : `${unit.code} Needs One More Pass`}
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)]">
                {outcome.passed
                  ? 'You cleared the 70% mastery threshold and boosted your CEFR skill profile.'
                  : 'Reach at least 70% accuracy to unlock the next unit. Every missed question has been added to your Mistake Bank.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[var(--bg-well)] p-5">
              <p className="text-xs font-medium text-[var(--text-muted)]">Accuracy</p>
              <p
                className={`text-3xl font-bold tabular-nums mt-1 ${
                  outcome.passed ? 'text-[var(--success)]' : 'text-[var(--amber)]'
                }`}
              >
                {outcome.accuracy}%
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--bg-well)] p-5">
              <p className="text-xs font-medium text-[var(--text-muted)]">XP Earned</p>
              <p className="text-3xl font-bold tabular-nums text-[var(--brand)] mt-1">
                +{outcome.xpAwarded}
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--bg-well)] p-5">
              <p className="text-xs font-medium text-[var(--text-muted)]">Mistakes Queued</p>
              <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)] mt-1">
                {missedInSession}
              </p>
            </div>
          </div>

          {outcome.newlyUnlockedUnitId && UNIT_MAP[outcome.newlyUnlockedUnitId] && (
            <div className="rounded-2xl bg-[var(--brand-soft)] p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Sparkles size={20} className="text-[var(--brand)] shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[var(--brand-fg)]">New unit unlocked</p>
                  <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                    {UNIT_MAP[outcome.newlyUnlockedUnitId].code}:{' '}
                    {UNIT_MAP[outcome.newlyUnlockedUnitId].title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onStartUnit(outcome.newlyUnlockedUnitId!)}
                className="h-11 px-5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                Start next unit
                <ArrowRight size={16} />
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleRetryUnit}
                className="h-11 px-5 rounded-xl bg-[var(--bg-well)] hover:bg-[var(--bg-well-hover)] text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw size={15} />
                Practice again
              </button>
              {missedInSession > 0 && (
                <button
                  type="button"
                  onClick={onOpenMistakes}
                  className="h-11 px-5 rounded-xl bg-[var(--error-soft)] text-[var(--error-fg)] text-sm font-semibold cursor-pointer"
                >
                  Review {missedInSession} mistake{missedInSession > 1 ? 's' : ''}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleExit}
              className="h-11 px-6 rounded-xl bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 size={16} />
              Back to dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
