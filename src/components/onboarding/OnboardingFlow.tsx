import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  GraduationCap,
  Moon,
  Sun,
  XCircle,
} from 'lucide-react';
import { evaluatePlacementLevel, PLACEMENT_QUESTIONS } from '../../data/placementData';
import type { CEFRLevel } from '../../types/curriculum';
import { useLearning } from '../../context/LearningContext';
import { AudioButtons } from '../common/AudioButtons';

interface OnboardingFlowProps {
  initialMode?: 'welcome' | 'placement';
  onFinishToDashboard: () => void;
  onStartUnitOne: () => void;
  onCancelPlacement?: () => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialMode = 'welcome',
  onFinishToDashboard,
  onStartUnitOne,
  onCancelPlacement,
}) => {
  const { state, startFromZero, applyPlacementResult, toggleTheme } = useLearning();
  const [mode, setMode] = useState<'welcome' | 'placement' | 'result'>(initialMode);
  const [qIndex, setQIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctByLevel, setCorrectByLevel] = useState<Record<CEFRLevel, number>>({
    A1: 0,
    A2: 0,
    B1: 0,
    B2: 0,
  });

  const currentQuestion = PLACEMENT_QUESTIONS[qIndex];
  const evaluation = evaluatePlacementLevel(correctByLevel);

  const handleStartZero = () => {
    startFromZero();
    onStartUnitOne();
  };

  const handleChooseOption = (idx: number) => {
    if (answered) return;
    setSelectedIdx(idx);
    setAnswered(true);
    if (idx === currentQuestion.correctIndex) {
      setCorrectByLevel((prev) => ({
        ...prev,
        [currentQuestion.level]: prev[currentQuestion.level] + 1,
      }));
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 < PLACEMENT_QUESTIONS.length) {
      setQIndex((i) => i + 1);
      setSelectedIdx(null);
      setAnswered(false);
    } else {
      setMode('result');
    }
  };

  const handleCompletePlacement = () => {
    const scorePercent = Math.round(
      (evaluation.totalCorrect / PLACEMENT_QUESTIONS.length) * 100
    );
    applyPlacementResult(evaluation.recommendedLevel, scorePercent);
    onFinishToDashboard();
  };

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
      {/* Minimal Header */}
      <header className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect width="32" height="32" rx="10" fill="var(--pill-active-bg)" />
            <path
              d="M8.5 10.5H15.2V13.2H11.5V15.1H14.5V17.7H11.5V21.5H8.5V10.5Z"
              fill="var(--pill-active-fg)"
            />
            <path
              d="M17.2 10.5H21.2C23.1 10.5 24.3 11.7 24.3 13.8C24.3 15.9 23.1 17.2 21.2 17.2H20.1V21.5H17.2V10.5ZM20.1 13V14.7H20.9C21.4 14.7 21.7 14.4 21.7 13.85C21.7 13.3 21.4 13 20.9 13H20.1Z"
              fill="#6366F1"
            />
          </svg>
          <span className="text-lg font-bold tracking-tight">FluentPath</span>
        </div>

        <div className="flex items-center gap-2">
          {onCancelPlacement && (
            <button
              type="button"
              onClick={onCancelPlacement}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              style={{ boxShadow: 'var(--card-shadow)' }}
            >
              <ArrowLeft size={14} />
              Back to dashboard
            </button>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="w-10 h-10 rounded-full bg-[var(--bg-surface)] flex items-center justify-center cursor-pointer"
            style={{ boxShadow: 'var(--card-shadow)' }}
          >
            {state.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex items-center justify-center">
        {/* WELCOME SCREEN */}
        {mode === 'welcome' && (
          <div className="w-full space-y-8 animate-enter">
            <div className="space-y-3 max-w-2xl">
              <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--text-primary)] leading-[1.12]">
                Build active English fluency from A1 foundations to B2+ precision
              </h1>
              <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                Twelve structured CEFR units with dual-speed native audio, an interactive 44-phoneme IPA studio, real sentence building, error hunting, and a spaced-repetition mistake bank — stored locally in your browser with zero accounts or API keys.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Option 1: Start from Zero (A1) */}
              <button
                type="button"
                onClick={handleStartZero}
                className="bento-card bento-card-interactive p-7 text-left flex flex-col justify-between gap-6 cursor-pointer group"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-full bg-[var(--brand-soft)] text-[var(--brand)] flex items-center justify-center">
                    <GraduationCap size={24} strokeWidth={1.75} />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                      Start from Zero (A1 Beginner)
                    </h2>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      Begin directly at Unit 1.1 with foundational IPA sounds (apple, water, carrot, work), greetings, pronouns, and everyday sentence building.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--brand)]">
                  Begin Lesson 1.1
                  <ArrowRight size={16} strokeWidth={2} />
                </span>
              </button>

              {/* Option 2: 2-Minute Placement Test */}
              <button
                type="button"
                onClick={() => setMode('placement')}
                className="bento-card bento-card-interactive p-7 text-left flex flex-col justify-between gap-6 cursor-pointer group"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-full bg-[var(--amber-soft)] text-[var(--amber)] flex items-center justify-center">
                    <Compass size={24} strokeWidth={1.75} />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                      Take 2-Minute Placement Test
                    </h2>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      Complete an 8-question progressive diagnostic spanning A1 to B2. FluentPath unlocks your exact starting CEFR stage automatically.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--amber-fg)]">
                  Start 8-question check
                  <ArrowRight size={16} strokeWidth={2} />
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs text-[var(--text-muted)]">
              <span>12 complete CEFR units · 44-phoneme IPA chart · 6 active practice modes</span>
              <button
                type="button"
                onClick={() => {
                  startFromZero();
                  onFinishToDashboard();
                }}
                className="underline underline-offset-4 hover:text-[var(--text-primary)] cursor-pointer"
              >
                Go straight to Dashboard overview
              </button>
            </div>
          </div>
        )}

        {/* PLACEMENT TEST QUIZ */}
        {mode === 'placement' && (
          <div className="w-full max-w-2xl bento-card p-6 sm:p-8 space-y-6 animate-enter">
            {/* Progress Bar */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[var(--text-secondary)]">
                  Adaptive Placement Diagnostic · Question {qIndex + 1} of{' '}
                  {PLACEMENT_QUESTIONS.length}
                </span>
                <span className="font-mono-data px-2.5 py-0.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand-fg)]">
                  Band {currentQuestion.level}
                </span>
              </div>
              <div className="h-2 rounded-full bg-[var(--bg-well)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--brand)] transition-[width] duration-300"
                  style={{
                    width: `${((qIndex + (answered ? 1 : 0)) / PLACEMENT_QUESTIONS.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug">
                {currentQuestion.prompt}
              </h2>
              {currentQuestion.contextSentence && (
                <p className="text-sm text-[var(--text-muted)]">
                  {currentQuestion.contextSentence}
                </p>
              )}
              {currentQuestion.audioText && (
                <div className="rounded-2xl bg-[var(--bg-well)] p-4 flex items-center justify-between gap-3 flex-wrap">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    Listen to prompt audio
                  </span>
                  <AudioButtons text={currentQuestion.audioText} size="sm" />
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isChosen = selectedIdx === idx;
                const isAnswer = idx === currentQuestion.correctIndex;
                let cls =
                  'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--brand)] text-[var(--text-primary)]';
                if (answered) {
                  if (isAnswer) {
                    cls =
                      'bg-[var(--success-soft)] border-[var(--success)] text-[var(--success-fg)]';
                  } else if (isChosen) {
                    cls = 'bg-[var(--error-soft)] border-[var(--error)] text-[var(--error-fg)]';
                  } else {
                    cls =
                      'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)] opacity-60';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleChooseOption(idx)}
                    className={`w-full text-left p-4 rounded-2xl border-2 text-sm sm:text-base font-medium flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default transition-colors ${cls}`}
                  >
                    <span>{opt}</span>
                    {answered && isAnswer && (
                      <CheckCircle2 size={19} className="shrink-0 text-[var(--success)]" />
                    )}
                    {answered && isChosen && !isAnswer && (
                      <XCircle size={19} className="shrink-0 text-[var(--error)]" />
                    )}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div className="space-y-4 animate-enter">
                <div className="rounded-2xl bg-[var(--bg-well)] p-4 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {currentQuestion.explanation}
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="h-11 px-6 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    {qIndex + 1 < PLACEMENT_QUESTIONS.length
                      ? 'Next question'
                      : 'View CEFR placement'}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PLACEMENT RESULT CARD */}
        {mode === 'result' && (
          <div className="w-full max-w-2xl bento-card p-6 sm:p-8 space-y-6 animate-enter">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-[var(--success-soft)] text-[var(--success)] flex items-center justify-center shrink-0">
                <Award size={28} strokeWidth={1.75} />
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  Recommended starting stage: CEFR {evaluation.recommendedLevel}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {evaluation.summary}
                </p>
              </div>
            </div>

            {/* Band Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(['A1', 'A2', 'B1', 'B2'] as CEFRLevel[]).map((lvl) => (
                <div
                  key={lvl}
                  className="rounded-2xl bg-[var(--bg-well)] p-4 text-center space-y-1"
                >
                  <span className="text-xs font-semibold text-[var(--text-muted)]">
                    Stage {lvl}
                  </span>
                  <p className="font-mono-data text-xl font-bold text-[var(--text-primary)]">
                    {correctByLevel[lvl]} / 2
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs font-medium text-[var(--success-fg)] bg-[var(--success-soft)] px-3 py-1.5 rounded-full">
                +50 Placement XP awarded · Stages up to {evaluation.recommendedLevel} unlocked
              </span>
              <button
                type="button"
                onClick={handleCompletePlacement}
                className="h-12 px-6 rounded-2xl bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                Enter learning dashboard
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
