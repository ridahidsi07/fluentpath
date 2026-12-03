import React, { useState } from 'react';
import { CheckCircle2, Layers, XCircle } from 'lucide-react';
import type { AffixBuilderExerciseData } from '../../types/curriculum';
import { AudioButtons } from '../common/AudioButtons';

interface AffixBuilderExerciseProps {
  exercise: AffixBuilderExerciseData;
  onAnswer: (isCorrect: boolean) => void;
  disabled?: boolean;
}

export const AffixBuilderExercise: React.FC<AffixBuilderExerciseProps> = ({
  exercise,
  onAnswer,
  disabled = false,
}) => {
  const [prefix, setPrefix] = useState<string>('—');
  const [suffix, setSuffix] = useState<string>('—');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const previewClean = [
    prefix === '—' ? '' : prefix.replace(/-$/, ''),
    exercise.rootWord,
    suffix === '—' ? '' : suffix.replace(/^-/, ''),
  ].join('');

  const handleForge = () => {
    if (submitted || disabled) return;
    const correct =
      prefix === exercise.correctPrefix && suffix === exercise.correctSuffix;
    setSubmitted(true);
    setIsCorrect(correct);
    onAnswer(correct);
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-fg)]">
        <Layers size={15} strokeWidth={1.75} aria-hidden="true" />
        <span>Interactive Affix Builder</span>
      </div>

      <div className="space-y-1.5">
        <h3 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug">
          {exercise.prompt}
        </h3>
        <p className="text-sm text-[var(--text-secondary)]">
          Target meaning: <span className="font-medium text-[var(--text-primary)]">{exercise.targetMeaning}</span>
        </p>
      </div>

      {/* Live Word Forge Preview */}
      <div className="rounded-2xl bg-[var(--bg-well)] p-5 sm:p-6 flex flex-col items-center justify-center gap-3 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2 text-base sm:text-xl font-semibold">
          <span className="px-3.5 py-2 rounded-xl bg-[var(--brand-soft)] text-[var(--brand-fg)] font-mono-data">
            {prefix}
          </span>
          <span className="text-[var(--text-muted)]">+</span>
          <span className="px-4 py-2 rounded-xl bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)]">
            {exercise.rootWord}
          </span>
          <span className="text-[var(--text-muted)]">+</span>
          <span className="px-3.5 py-2 rounded-xl bg-[var(--amber-soft)] text-[var(--amber-fg)] font-mono-data">
            {suffix}
          </span>
        </div>

        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
          Combined form preview:{' '}
          <span className="font-semibold text-[var(--text-primary)] text-base">
            {submitted && isCorrect ? exercise.resultWord : previewClean}
          </span>
        </p>
      </div>

      {/* Prefix & Suffix Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 space-y-3">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            1. Select Prefix
          </p>
          <div className="flex flex-wrap gap-2">
            {exercise.prefixes.map((p) => {
              const active = prefix === p;
              return (
                <button
                  key={p}
                  type="button"
                  disabled={submitted || disabled}
                  onClick={() => setPrefix(p)}
                  className={`h-10 px-4 rounded-xl font-mono-data text-sm font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-[var(--brand)] text-white'
                      : 'bg-[var(--bg-well)] text-[var(--text-primary)] hover:bg-[var(--bg-well-hover)]'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 space-y-3">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            2. Select Suffix
          </p>
          <div className="flex flex-wrap gap-2">
            {exercise.suffixes.map((s) => {
              const active = suffix === s;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={submitted || disabled}
                  onClick={() => setSuffix(s)}
                  className={`h-10 px-4 rounded-xl font-mono-data text-sm font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-[var(--amber)] text-white'
                      : 'bg-[var(--bg-well)] text-[var(--text-primary)] hover:bg-[var(--bg-well-hover)]'
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {!submitted && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleForge}
            className="h-11 px-6 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            Forge word
          </button>
        </div>
      )}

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
                <CheckCircle2 size={18} strokeWidth={2} />
              ) : (
                <XCircle size={18} strokeWidth={2} />
              )}
              <span>
                {isCorrect
                  ? `Forged: ${exercise.resultWord}`
                  : `Target combination: ${exercise.correctPrefix} + ${exercise.rootWord} + ${exercise.correctSuffix} → ${exercise.resultWord}`}
              </span>
            </div>
            <AudioButtons text={`${exercise.resultWord}. ${exercise.exampleSentence}`} size="sm" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-ipa text-xs sm:text-sm px-2.5 py-0.5 rounded-lg bg-[var(--bg-surface)] text-[var(--brand-fg)]">
              {exercise.resultIpa}
            </span>
            {exercise.spellingNote && (
              <span className="text-xs text-[var(--text-secondary)]">
                {exercise.spellingNote}
              </span>
            )}
          </div>
          <p className="text-sm text-[var(--text-primary)] font-medium">
            "{exercise.exampleSentence}"
          </p>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {exercise.explanation}
          </p>
        </div>
      )}
    </div>
  );
};
