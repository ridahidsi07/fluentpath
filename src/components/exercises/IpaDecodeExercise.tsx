import React, { useState } from 'react';
import { AudioLines, CheckCircle2, XCircle } from 'lucide-react';
import type { IpaDecodeExerciseData } from '../../types/curriculum';
import { AudioButtons } from '../common/AudioButtons';

interface IpaDecodeExerciseProps {
  exercise: IpaDecodeExerciseData;
  onAnswer: (isCorrect: boolean) => void;
  disabled?: boolean;
}

export const IpaDecodeExercise: React.FC<IpaDecodeExerciseProps> = ({
  exercise,
  onAnswer,
  disabled = false,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleSelect = (idx: number) => {
    if (submitted || disabled) return;
    setSelectedIdx(idx);
    const correct = idx === exercise.correctIndex;
    setSubmitted(true);
    setIsCorrect(correct);
    onAnswer(correct);
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-fg)]">
        <AudioLines size={15} strokeWidth={1.75} aria-hidden="true" />
        <span>IPA-to-Word Sound Decoder</span>
      </div>

      <h3 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug">
        {exercise.prompt}
      </h3>

      {/* IPA Showcase Panel */}
      <div className="rounded-2xl bg-[var(--bg-well)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="font-ipa text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--brand-fg)]">
            {exercise.ipa}
          </div>
          {exercise.hint && (
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              {exercise.hint}
            </p>
          )}
        </div>
        <div className="flex flex-col items-start sm:items-end gap-1.5">
          <span className="text-xs font-medium text-[var(--text-muted)]">Audio hint</span>
          <AudioButtons text={exercise.audioWord} size="sm" />
        </div>
      </div>

      {/* Options Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {exercise.options.map((opt, idx) => {
          const isChosen = selectedIdx === idx;
          const isAnswer = idx === exercise.correctIndex;
          let classes =
            'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--brand)] text-[var(--text-primary)]';
          if (submitted) {
            if (isAnswer) {
              classes =
                'bg-[var(--success-soft)] border-[var(--success)] text-[var(--success-fg)]';
            } else if (isChosen) {
              classes = 'bg-[var(--error-soft)] border-[var(--error)] text-[var(--error-fg)]';
            } else {
              classes =
                'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)] opacity-60';
            }
          }

          return (
            <button
              key={opt}
              type="button"
              disabled={submitted || disabled}
              onClick={() => handleSelect(idx)}
              className={`h-14 px-5 rounded-2xl border-2 text-base font-semibold flex items-center justify-between cursor-pointer disabled:cursor-default transition-colors ${classes}`}
            >
              <span>{opt}</span>
              {submitted && isAnswer && (
                <CheckCircle2 size={20} strokeWidth={2} className="text-[var(--success)]" />
              )}
              {submitted && isChosen && !isAnswer && (
                <XCircle size={20} strokeWidth={2} className="text-[var(--error)]" />
              )}
            </button>
          );
        })}
      </div>

      {submitted && (
        <div
          role="status"
          className={`rounded-2xl p-4 sm:p-5 space-y-1.5 ${
            isCorrect
              ? 'bg-[var(--success-soft)] text-[var(--success-fg)]'
              : 'bg-[var(--error-soft)] text-[var(--error-fg)]'
          }`}
        >
          <p className="font-semibold text-sm sm:text-base">
            {isCorrect
              ? `Decoded cleanly: "${exercise.audioWord}"`
              : `Answer: "${exercise.audioWord}" — saved to Mistake Bank`}
          </p>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {exercise.explanation}
          </p>
        </div>
      )}
    </div>
  );
};
