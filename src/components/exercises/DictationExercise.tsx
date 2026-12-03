import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, XCircle, Headphones } from 'lucide-react';
import type { DictationExerciseData } from '../../types/curriculum';
import { normalizeText } from '../../services/speech';
import { AudioButtons } from '../common/AudioButtons';

interface DictationExerciseProps {
  exercise: DictationExerciseData;
  onAnswer: (isCorrect: boolean) => void;
  disabled?: boolean;
}

export const DictationExercise: React.FC<DictationExerciseProps> = ({
  exercise,
  onAnswer,
  disabled = false,
}) => {
  const [typedValue, setTypedValue] = useState('');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const handleSubmitType = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitted || disabled || !typedValue.trim()) return;
    const normalizedInput = normalizeText(typedValue);
    const validTargets = (exercise.acceptedAnswers ?? [exercise.audioText]).map(normalizeText);
    const correct = validTargets.includes(normalizedInput);
    setSubmitted(true);
    setIsCorrect(correct);
    onAnswer(correct);
  };

  const handleSelectOption = (idx: number) => {
    if (submitted || disabled) return;
    setSelectedIdx(idx);
    const correct = idx === exercise.correctOptionIndex;
    setSubmitted(true);
    setIsCorrect(correct);
    onAnswer(correct);
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-fg)]">
        <Headphones size={15} strokeWidth={1.75} aria-hidden="true" />
        <span>{exercise.mode === 'type' ? 'Listen & Type Dictation' : 'Listen & Match Audio'}</span>
      </div>

      <h3 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug">
        {exercise.prompt}
      </h3>

      {/* Audio Deck */}
      <div className="rounded-2xl bg-[var(--bg-well)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Play sentence audio
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            Use Slow (0.7x) to hear individual syllables and contractions clearly.
          </p>
        </div>
        <AudioButtons text={exercise.audioText} size="lg" />
      </div>

      {/* Mode 1: Type Dictation */}
      {exercise.mode === 'type' && (
        <form onSubmit={handleSubmitType} className="space-y-4">
          <div className="space-y-2">
            <label
              htmlFor={`dictation-${exercise.id}`}
              className="block text-sm font-medium text-[var(--text-secondary)]"
            >
              Type what you hear
            </label>
            <input
              id={`dictation-${exercise.id}`}
              type="text"
              value={typedValue}
              onChange={(e) => setTypedValue(e.target.value)}
              disabled={submitted || disabled}
              autoComplete="off"
              spellCheck={false}
              placeholder="Write the English sentence here..."
              className="w-full h-12 px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand)] disabled:opacity-70"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {exercise.hint && !submitted ? (
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <HelpCircle size={15} strokeWidth={1.75} aria-hidden="true" />
                {showHint ? 'Hide hint' : 'Need a hint?'}
              </button>
            ) : (
              <span />
            )}

            {!submitted && (
              <button
                type="submit"
                disabled={!typedValue.trim()}
                className="h-11 px-6 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Check answer
              </button>
            )}
          </div>

          {showHint && exercise.hint && !submitted && (
            <div className="rounded-xl bg-[var(--amber-soft)] text-[var(--amber-fg)] px-4 py-3 text-xs sm:text-sm">
              Hint: {exercise.hint}
              {exercise.ipa && (
                <span className="ml-2 font-ipa font-medium">{exercise.ipa}</span>
              )}
            </div>
          )}
        </form>
      )}

      {/* Mode 2: Match Options */}
      {exercise.mode === 'match' && exercise.options && (
        <div className="grid grid-cols-1 gap-3" role="radiogroup" aria-label="Audio answer choices">
          {exercise.options.map((option, idx) => {
            const isChosen = selectedIdx === idx;
            const isAnswer = idx === exercise.correctOptionIndex;

            let cardStyle =
              'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--brand)] text-[var(--text-primary)]';
            if (submitted) {
              if (isAnswer) {
                cardStyle =
                  'bg-[var(--success-soft)] border-[var(--success)] text-[var(--success-fg)]';
              } else if (isChosen) {
                cardStyle =
                  'bg-[var(--error-soft)] border-[var(--error)] text-[var(--error-fg)]';
              } else {
                cardStyle =
                  'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)] opacity-65';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={submitted || disabled}
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left p-4 rounded-2xl border-2 font-medium text-sm sm:text-base transition-colors cursor-pointer disabled:cursor-default flex items-center justify-between gap-3 ${cardStyle}`}
              >
                <span>{option}</span>
                {submitted && isAnswer && (
                  <CheckCircle2 size={20} strokeWidth={2} className="shrink-0 text-[var(--success)]" />
                )}
                {submitted && isChosen && !isAnswer && (
                  <XCircle size={20} strokeWidth={2} className="shrink-0 text-[var(--error)]" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Instant Feedback */}
      {submitted && (
        <div
          role="status"
          className={`rounded-2xl p-4 sm:p-5 space-y-2 ${
            isCorrect
              ? 'bg-[var(--success-soft)] text-[var(--success-fg)]'
              : 'bg-[var(--error-soft)] text-[var(--error-fg)]'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold text-sm sm:text-base">
            {isCorrect ? (
              <CheckCircle2 size={18} strokeWidth={2} aria-hidden="true" />
            ) : (
              <XCircle size={18} strokeWidth={2} aria-hidden="true" />
            )}
            <span>{isCorrect ? 'Accurate listening' : 'Not quite right — added to Mistake Bank'}</span>
          </div>
          {!isCorrect && (
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Expected: <span className="underline underline-offset-4">{exercise.audioText}</span>
            </p>
          )}
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {exercise.explanation}
          </p>
        </div>
      )}
    </div>
  );
};
