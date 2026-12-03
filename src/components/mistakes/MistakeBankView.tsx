import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Play,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type { CEFRLevel, MistakeItem } from '../../types/curriculum';
import { useLearning } from '../../context/LearningContext';
import { ExerciseRenderer } from '../exercises/ExerciseRenderer';
import { stopSpeaking } from '../../services/speech';

interface MistakeBankViewProps {
  onReturnDashboard: () => void;
}

export const MistakeBankView: React.FC<MistakeBankViewProps> = ({ onReturnDashboard }) => {
  const { state, recordMistakeReview } = useLearning();
  const [levelFilter, setLevelFilter] = useState<'ALL' | CEFRLevel>('ALL');

  // Recovery session state
  const [sessionQueue, setSessionQueue] = useState<MistakeItem[]>([]);
  const [sessionIdx, setSessionIdx] = useState(0);
  const [answeredCurrent, setAnsweredCurrent] = useState(false);
  const [lastOutcome, setLastOutcome] = useState<{
    isCorrect: boolean;
    cleared: boolean;
    newStreak: number;
  } | null>(null);
  const [sessionClearedCount, setSessionClearedCount] = useState(0);
  const [inSession, setInSession] = useState(false);

  const filteredMistakes =
    levelFilter === 'ALL'
      ? state.mistakes
      : state.mistakes.filter((m) => m.level === levelFilter);

  const startRecovery = (items: MistakeItem[]) => {
    if (items.length === 0) return;
    setSessionQueue(items);
    setSessionIdx(0);
    setAnsweredCurrent(false);
    setLastOutcome(null);
    setSessionClearedCount(0);
    setInSession(true);
  };

  const currentItem = sessionQueue[sessionIdx];

  const handleRecoveryAnswer = (isCorrect: boolean) => {
    if (answeredCurrent || !currentItem) return;
    setAnsweredCurrent(true);
    const res = recordMistakeReview(currentItem.id, isCorrect);
    setLastOutcome({ isCorrect, cleared: res.cleared, newStreak: res.newStreak });
    if (res.cleared) {
      setSessionClearedCount((c) => c + 1);
    }
  };

  const handleNextInSession = () => {
    stopSpeaking();
    if (sessionIdx + 1 < sessionQueue.length) {
      setSessionIdx((i) => i + 1);
      setAnsweredCurrent(false);
      setLastOutcome(null);
    } else {
      setInSession(false);
    }
  };

  // Active Recovery Session Runner
  if (inSession && currentItem) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-enter">
        <div className="bento-card px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setInSession(false);
              }}
              className="h-10 px-3.5 rounded-xl bg-[var(--bg-well)] hover:bg-[var(--bg-well-hover)] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft size={16} />
              End session
            </button>
            <div>
              <p className="text-xs font-semibold text-[var(--error)]">
                Spaced-Repetition Recovery · {currentItem.level}
              </p>
              <h1 className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                {currentItem.unitTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <span className="font-mono-data text-xs font-semibold px-3 py-1 rounded-full bg-[var(--bg-well)] text-[var(--text-secondary)]">
              Item {sessionIdx + 1} / {sessionQueue.length}
            </span>
            <span className="font-mono-data text-xs font-semibold px-3 py-1 rounded-full bg-[var(--amber-soft)] text-[var(--amber-fg)]">
              Clear progress: {lastOutcome ? lastOutcome.newStreak : currentItem.correctStreak}/2
            </span>
          </div>
        </div>

        <div className="bento-card p-6 sm:p-8 space-y-6">
          <ExerciseRenderer
            key={`${currentItem.id}-${sessionIdx}`}
            exercise={currentItem.exercise}
            onAnswer={handleRecoveryAnswer}
          />

          {answeredCurrent && lastOutcome && (
            <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold">
                {lastOutcome.cleared ? (
                  <span className="text-[var(--success)]">
                    Cleared permanently from Mistake Bank (+25 Recovery XP)
                  </span>
                ) : lastOutcome.isCorrect ? (
                  <span className="text-[var(--brand-fg)]">
                    1 of 2 correct answers complete — get it right one more time to clear permanently.
                  </span>
                ) : (
                  <span className="text-[var(--error)]">
                    Streak reset to 0/2 — kept in Mistake Bank for another pass.
                  </span>
                )}
              </p>

              <button
                type="button"
                onClick={handleNextInSession}
                className="h-11 px-6 rounded-xl bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                {sessionIdx + 1 < sessionQueue.length ? 'Next mistake' : 'Finish recovery'}
                <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Mistake Review Bank
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Every missed exercise lands here automatically. Answer an item correctly twice in a row to clear it permanently.
          </p>
        </div>

        {filteredMistakes.length > 0 && (
          <button
            type="button"
            onClick={() => startRecovery(filteredMistakes)}
            className="h-11 px-5 rounded-full bg-[var(--error)] hover:opacity-92 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Play size={15} fill="currentColor" />
            <span>
              Review Mistakes ({filteredMistakes.length})
            </span>
          </button>
        )}
      </div>

      {/* Recovery Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bento-card p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Waiting for review</p>
          <p className="text-3xl font-semibold tabular-nums text-[var(--text-primary)] mt-1">
            {state.mistakes.length}
          </p>
        </div>
        <div className="bento-card p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">One review away (1/2)</p>
          <p className="text-3xl font-semibold tabular-nums text-[var(--amber)] mt-1">
            {state.mistakes.filter((m) => m.correctStreak === 1).length}
          </p>
        </div>
        <div className="bento-card p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Mastered & cleared</p>
          <p className="text-3xl font-semibold tabular-nums text-[var(--success)] mt-1">
            {state.clearedMistakesCount}
          </p>
        </div>
      </div>

      {sessionClearedCount > 0 && (
        <div className="rounded-2xl bg-[var(--success-soft)] text-[var(--success-fg)] p-4 text-sm font-medium flex items-center gap-2.5">
          <CheckCircle2 size={18} />
          <span>
            Last recovery session cleared {sessionClearedCount} mistake
            {sessionClearedCount > 1 ? 's' : ''} permanently.
          </span>
        </div>
      )}

      {/* Empty State vs. Queue List */}
      {state.mistakes.length === 0 ? (
        <div className="bento-card p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[var(--success-soft)] text-[var(--success)] flex items-center justify-center mx-auto">
            <ShieldCheck size={28} strokeWidth={1.75} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              Your Mistake Bank is completely clear
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Whenever you miss a dictation, word-tile sentence, Bug Hunter fix, IPA decode, or reading question, it will appear right here for targeted 2-streak mastery.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={onReturnDashboard}
              className="h-11 px-6 rounded-full bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)] text-sm font-semibold cursor-pointer"
            >
              Continue learning path
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap gap-1.5 bg-[var(--bg-surface)] p-1.5 rounded-full">
              {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                    levelFilter === lvl
                      ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-well)]'
                  }`}
                >
                  {lvl === 'ALL' ? 'All' : lvl}
                </button>
              ))}
            </div>
            <span className="text-xs text-[var(--text-muted)]">
              Showing {filteredMistakes.length} queued item{filteredMistakes.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMistakes.map((item) => (
              <div
                key={item.id}
                className="bento-card p-5 flex flex-col justify-between gap-4 min-w-0 overflow-hidden"
              >
                <div className="space-y-2.5 min-w-0">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <span className="font-mono-data text-xs font-bold px-2 py-0.5 rounded-md bg-[var(--brand-soft)] text-[var(--brand-fg)] shrink-0">
                        {item.level}
                      </span>
                      <span className="text-xs font-medium text-[var(--text-muted)] truncate">
                        {item.unitTitle}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold capitalize px-2.5 py-0.5 rounded-full bg-[var(--bg-well)] text-[var(--text-secondary)] shrink-0 whitespace-nowrap">
                      {item.exercise.type.replace('-', ' ')}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-[var(--text-primary)] leading-snug line-clamp-2">
                    {'prompt' in item.exercise ? item.exercise.prompt : item.unitTitle}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
                  {/* 2-Streak Clearance Pips */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1" aria-label={`${item.correctStreak} of 2 correct answers`}>
                      {[0, 1].map((pip) => (
                        <span
                          key={pip}
                          className={`w-6 h-2 rounded-full ${
                            pip < item.correctStreak
                              ? 'bg-[var(--success)]'
                              : 'bg-[var(--bg-well)]'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono-data text-xs font-semibold text-[var(--text-secondary)]">
                      {item.correctStreak}/2 to clear
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => startRecovery([item])}
                    className="h-9 px-3.5 rounded-xl bg-[var(--bg-well)] hover:bg-[var(--brand)] hover:text-white text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RotateCcw size={13} />
                    Practice
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
