import React, { useState } from 'react';
import { Bug, CheckCircle2, Keyboard, XCircle } from 'lucide-react';
import type { BugHunterExerciseData } from '../../types/curriculum';
import { normalizeText } from '../../services/speech';
import { AudioButtons } from '../common/AudioButtons';

interface BugHunterExerciseProps {
  exercise: BugHunterExerciseData;
  onAnswer: (isCorrect: boolean) => void;
  disabled?: boolean;
}

export const BugHunterExercise: React.FC<BugHunterExerciseProps> = ({
  exercise,
  onAnswer,
  disabled = false,
}) => {
  const [clickedTokenIdx, setClickedTokenIdx] = useState<number | null>(null);
  const [wrongTaps, setWrongTaps] = useState<number[]>([]);
  const [bugFound, setBugFound] = useState(false);
  const [useTypedMode, setUseTypedMode] = useState(false);
  const [typedFix, setTypedFix] = useState('');
  const [chosenReplacement, setChosenReplacement] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleTokenClick = (idx: number) => {
    if (submitted || disabled || bugFound) return;
    setClickedTokenIdx(idx);
    if (idx === exercise.bugIndex) {
      setBugFound(true);
    } else {
      setWrongTaps((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
    }
  };

  const handlePickReplacement = (replacement: string) => {
    if (submitted || disabled) return;
    setChosenReplacement(replacement);
    const correct =
      normalizeText(replacement) === normalizeText(exercise.correctReplacement);
    setSubmitted(true);
    setIsCorrect(correct);
    onAnswer(correct);
  };

  const handleTypedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitted || disabled || !typedFix.trim()) return;
    const isRemovalCase = exercise.correctReplacement.startsWith('(remove');
    const cleanInput = normalizeText(typedFix);
    const correct = isRemovalCase
      ? ['remove', 'delete', 'none', 'omit', 'drop'].some((w) => cleanInput.includes(w))
      : cleanInput === normalizeText(exercise.correctReplacement);
    setChosenReplacement(typedFix.trim());
    setSubmitted(true);
    setIsCorrect(correct);
    onAnswer(correct);
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--error)]">
          <Bug size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Bug Hunter Error Fixer</span>
        </div>
        <span className="text-xs font-medium text-[var(--text-muted)]">
          {!bugFound
            ? 'Step 1 of 2: Click the erroneous word'
            : submitted
              ? 'Inspection complete'
              : 'Step 2 of 2: Select or type the correction'}
        </span>
      </div>

      <h3 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug">
        {exercise.prompt}
      </h3>

      {/* Interactive Tokenized Sentence */}
      <div className="rounded-2xl bg-[var(--bg-well)] p-5 sm:p-6">
        <div className="flex flex-wrap gap-2 items-center" role="group" aria-label="Sentence words">
          {exercise.sentenceTokens.map((token, idx) => {
            const isBug = idx === exercise.bugIndex;
            const wasWrongTap = wrongTaps.includes(idx);

            let tokenClass =
              'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand)]';

            if (submitted && isBug) {
              tokenClass = isCorrect
                ? 'bg-[var(--success-soft)] text-[var(--success-fg)] border-[var(--success)]'
                : 'bg-[var(--error-soft)] text-[var(--error-fg)] border-[var(--error)]';
            } else if (bugFound && isBug) {
              tokenClass =
                'bg-[var(--amber-soft)] text-[var(--amber-fg)] border-[var(--amber)] ring-2 ring-[var(--amber)]/30';
            } else if (wasWrongTap) {
              tokenClass =
                'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-subtle)] opacity-60';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={submitted || disabled || bugFound}
                onClick={() => handleTokenClick(idx)}
                className={`h-11 px-3.5 rounded-xl border-2 text-base font-medium cursor-pointer disabled:cursor-default transition-colors ${tokenClass}`}
              >
                {submitted && isBug && !exercise.correctReplacement.startsWith('(remove')
                  ? exercise.correctReplacement
                  : token}
              </button>
            );
          })}
        </div>

        {!bugFound && clickedTokenIdx !== null && clickedTokenIdx !== exercise.bugIndex && (
          <p className="mt-3 text-xs sm:text-sm text-[var(--text-secondary)]" role="status">
            <span className="font-semibold text-[var(--text-primary)]">
              "{exercise.sentenceTokens[clickedTokenIdx]}"
            </span>{' '}
            is grammatically fine here. Inspect another word in the sentence.
          </p>
        )}
      </div>

      {/* Step 2: Correction Picker or Typed Input */}
      {bugFound && !submitted && (
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-5 space-y-4 animate-enter">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Bug spotted at{' '}
              <span className="px-2 py-0.5 rounded-md bg-[var(--error-soft)] text-[var(--error-fg)] line-through">
                {exercise.sentenceTokens[exercise.bugIndex]}
              </span>{' '}
              — choose the fix:
            </p>
            <button
              type="button"
              onClick={() => setUseTypedMode((m) => !m)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-fg)] hover:underline cursor-pointer"
            >
              <Keyboard size={14} strokeWidth={1.75} aria-hidden="true" />
              {useTypedMode ? 'Switch to choices' : 'Type fix instead'}
            </button>
          </div>

          {!useTypedMode ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {exercise.correctionOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => handlePickReplacement(option)}
                  className="h-12 px-4 rounded-xl bg-[var(--bg-well)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-fg)] text-left font-medium text-sm sm:text-base text-[var(--text-primary)] cursor-pointer transition-colors"
                >
                  {option}
                </button>
              ))}
            </div>
          ) : (
            <form onSubmit={handleTypedSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={typedFix}
                onChange={(e) => setTypedFix(e.target.value)}
                placeholder="Type the corrected word..."
                autoFocus
                className="flex-1 h-11 px-4 rounded-xl bg-[var(--bg-well)] border border-[var(--border-strong)] text-sm sm:text-base text-[var(--text-primary)]"
              />
              <button
                type="submit"
                disabled={!typedFix.trim()}
                className="h-11 px-5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-45 text-white text-sm font-semibold cursor-pointer"
              >
                Apply fix
              </button>
            </form>
          )}
        </div>
      )}

      {/* Feedback */}
      {submitted && (
        <div
          role="status"
          className={`rounded-2xl p-4 sm:p-5 space-y-3 ${
            isCorrect
              ? 'bg-[var(--success-soft)] text-[var(--success-fg)]'
              : 'bg-[var(--error-soft)] text-[var(--error-fg)]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold text-sm sm:text-base">
              {isCorrect ? (
                <CheckCircle2 size={18} strokeWidth={2} aria-hidden="true" />
              ) : (
                <XCircle size={18} strokeWidth={2} aria-hidden="true" />
              )}
              <span>
                {isCorrect
                  ? 'Bug squashed cleanly'
                  : `You chose "${chosenReplacement}" — saved to Mistake Bank`}
              </span>
            </div>
            <AudioButtons text={exercise.correctedSentence} size="sm" />
          </div>

          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Corrected sentence: {exercise.correctedSentence}
          </p>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {exercise.explanation}
          </p>
        </div>
      )}
    </div>
  );
};
