import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { GlossaryEntry, ReadingTapExerciseData } from '../../types/curriculum';
import { AudioButtons } from '../common/AudioButtons';

interface TapToDefineReadingProps {
  exercise: ReadingTapExerciseData;
  onAnswer?: (isCorrect: boolean) => void;
  disabled?: boolean;
  hideQuestion?: boolean;
}

export const TapToDefineReading: React.FC<TapToDefineReadingProps> = ({
  exercise,
  onAnswer,
  disabled = false,
  hideQuestion = false,
}) => {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const activeEntry: GlossaryEntry | null = activeKey
    ? exercise.glossary[activeKey] ?? null
    : null;

  const fullTextClean = exercise.paragraphs
    .map((p) => p.replace(/\{([^}]+)\}/g, '$1'))
    .join(' ');

  const renderParagraph = (paragraph: string, pIdx: number) => {
    const parts = paragraph.split(/(\{[^}]+\})/g);
    return (
      <p key={pIdx} className="text-base leading-relaxed text-[var(--text-primary)]">
        {parts.map((segment, sIdx) => {
          if (segment.startsWith('{') && segment.endsWith('}')) {
            const term = segment.slice(1, -1);
            const lookupKey =
              exercise.glossary[term]
                ? term
                : Object.keys(exercise.glossary).find(
                    (k) => k.toLowerCase() === term.toLowerCase()
                  ) ?? term;
            const isSelected = activeKey === lookupKey;

            return (
              <button
                key={sIdx}
                type="button"
                data-active={isSelected}
                onClick={() => setActiveKey(isSelected ? null : lookupKey)}
                className="tap-define-word font-medium inline bg-transparent border-0 text-inherit font-inherit"
                aria-expanded={isSelected}
              >
                {term}
              </button>
            );
          }
          return <React.Fragment key={sIdx}>{segment}</React.Fragment>;
        })}
      </p>
    );
  };

  const handleSelectOption = (idx: number) => {
    if (submitted || disabled) return;
    setSelectedIdx(idx);
    const correct = idx === exercise.correctIndex;
    setSubmitted(true);
    setIsCorrect(correct);
    onAnswer?.(correct);
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-fg)]">
          <BookOpen size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Tap-to-Define Reading Passage</span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <Info size={14} strokeWidth={1.75} aria-hidden="true" />
          Tap any dotted word for IPA & meaning
        </span>
      </div>

      {!hideQuestion && (
        <h3 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug">
          {exercise.prompt}
        </h3>
      )}

      {/* Reading Card */}
      <article className="rounded-2xl bg-[var(--bg-well)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h4 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
              {exercise.passageTitle}
            </h4>
            {exercise.passageMeta && (
              <p className="text-xs text-[var(--text-muted)] mt-0.5">{exercise.passageMeta}</p>
            )}
          </div>
          <AudioButtons text={fullTextClean} size="sm" />
        </div>

        <div className="space-y-3.5 max-w-[68ch]">
          {exercise.paragraphs.map((p, idx) => renderParagraph(p, idx))}
        </div>

        {/* Inline Definition Popover Card */}
        {activeEntry && (
          <div
            role="region"
            aria-label={`Definition of ${activeEntry.word}`}
            className="mt-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--brand)] p-4 sm:p-5 space-y-3 animate-enter"
            style={{ boxShadow: 'var(--popover-shadow)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-semibold text-[var(--text-primary)]">
                    {activeEntry.word}
                  </span>
                  <span className="font-ipa text-xs sm:text-sm px-2.5 py-0.5 rounded-lg bg-[var(--brand-soft)] text-[var(--brand-fg)]">
                    {activeEntry.ipa}
                  </span>
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    {activeEntry.partOfSpeech}
                  </span>
                </div>
                {activeEntry.origin && (
                  <p className="text-xs font-medium text-[var(--amber-fg)] bg-[var(--amber-soft)] inline-block px-2.5 py-0.5 rounded-md">
                    Origin: {activeEntry.origin}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveKey(null)}
                aria-label="Close word definition"
                className="w-8 h-8 rounded-lg bg-[var(--bg-well)] hover:bg-[var(--bg-well-hover)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
              >
                <X size={16} strokeWidth={1.75} />
              </button>
            </div>

            <p className="text-sm text-[var(--text-primary)] leading-relaxed">
              {activeEntry.definition}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[var(--border-subtle)]">
              <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                Example: <span className="text-[var(--text-primary)] font-medium">"{activeEntry.example}"</span>
              </p>
              <AudioButtons text={`${activeEntry.word}. ${activeEntry.example}`} size="sm" />
            </div>
          </div>
        )}
      </article>

      {/* Comprehension Question */}
      {!hideQuestion && (
        <div className="space-y-3">
          <p className="text-base font-semibold text-[var(--text-primary)]">
            {exercise.question}
          </p>
          <div className="grid grid-cols-1 gap-2.5">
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
                  key={idx}
                  type="button"
                  disabled={submitted || disabled}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left p-4 rounded-2xl border-2 text-sm sm:text-base font-medium flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default transition-colors ${classes}`}
                >
                  <span>{opt}</span>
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
        </div>
      )}

      {!hideQuestion && submitted && (
        <div
          role="status"
          className={`rounded-2xl p-4 sm:p-5 space-y-1.5 ${
            isCorrect
              ? 'bg-[var(--success-soft)] text-[var(--success-fg)]'
              : 'bg-[var(--error-soft)] text-[var(--error-fg)]'
          }`}
        >
          <p className="font-semibold text-sm sm:text-base">
            {isCorrect ? 'Accurate reading comprehension' : 'Review the passage carefully — saved to Mistake Bank'}
          </p>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {exercise.explanation}
          </p>
        </div>
      )}
    </div>
  );
};
