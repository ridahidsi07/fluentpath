import React, { useState } from 'react';
import { ArrowLeftRight, CheckCircle2, XCircle } from 'lucide-react';
import type { RegisterSortExerciseData } from '../../types/curriculum';

interface RegisterSortExerciseProps {
  exercise: RegisterSortExerciseData;
  onAnswer: (isCorrect: boolean) => void;
  disabled?: boolean;
}

export const RegisterSortExercise: React.FC<RegisterSortExerciseProps> = ({
  exercise,
  onAnswer,
  disabled = false,
}) => {
  const [activeItemId, setActiveItemId] = useState<string | null>(exercise.items[0]?.id ?? null);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const unassignedItems = exercise.items.filter((item) => !assignments[item.id]);
  const allAssigned = Object.keys(assignments).length === exercise.items.length;

  const handleAssignToCategory = (categoryId: string) => {
    if (submitted || disabled || !activeItemId) return;
    const next = { ...assignments, [activeItemId]: categoryId };
    setAssignments(next);
    const nextUnassigned = exercise.items.find((it) => !next[it.id]);
    setActiveItemId(nextUnassigned?.id ?? null);
  };

  const handleRemoveAssignment = (itemId: string) => {
    if (submitted || disabled) return;
    setAssignments((prev) => {
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
    setActiveItemId(itemId);
  };

  const handleCheck = () => {
    if (submitted || disabled || !allAssigned) return;
    const allMatch = exercise.items.every(
      (item) => assignments[item.id] === item.targetCategory
    );
    setSubmitted(true);
    setIsCorrect(allMatch);
    onAnswer(allMatch);
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-fg)]">
          <ArrowLeftRight size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>
            {exercise.mode === 'register'
              ? 'Register & Formality Sorter'
              : exercise.mode === 'antonym'
                ? 'Gradable vs. Absolute Antonym Classifier'
                : 'Contronym Nuance Sorter'}
          </span>
        </div>
        <span className="text-xs text-[var(--text-muted)]">
          Select a word chip, then click its target column
        </span>
      </div>

      <h3 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug">
        {exercise.prompt}
      </h3>

      {/* Unassigned Word Queue */}
      {!submitted && (
        <div className="rounded-2xl bg-[var(--bg-well)] p-4 space-y-2.5">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            Items to classify ({unassignedItems.length} remaining)
          </p>
          {unassignedItems.length === 0 ? (
            <p className="text-sm text-[var(--success-fg)] font-medium">
              All items placed — click "Check classification" below.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {unassignedItems.map((item) => {
                const isSelected = activeItemId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveItemId(item.id)}
                    className={`h-11 px-4 rounded-xl border-2 text-sm font-semibold cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand)]'
                    }`}
                  >
                    <span>{item.text}</span>
                    {item.clue && (
                      <span
                        className={`ml-2 text-xs font-normal ${
                          isSelected ? 'text-white/80' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        ({item.clue})
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Category Columns */}
      <div
        className={`grid grid-cols-1 ${
          exercise.categories.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
        } gap-3.5`}
      >
        {exercise.categories.map((cat) => {
          const placed = exercise.items.filter((it) => assignments[it.id] === cat.id);
          return (
            <div
              key={cat.id}
              onClick={() => {
                if (activeItemId && !submitted) handleAssignToCategory(cat.id);
              }}
              role="button"
              tabIndex={submitted ? -1 : 0}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && activeItemId && !submitted) {
                  e.preventDefault();
                  handleAssignToCategory(cat.id);
                }
              }}
              className={`rounded-2xl p-4 border-2 min-h-[156px] flex flex-col gap-3 transition-colors ${
                activeItemId && !submitted
                  ? 'border-dashed border-[var(--brand)] bg-[var(--bg-surface)] hover:bg-[var(--brand-soft)]/50 cursor-pointer'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
              }`}
            >
              <div>
                <h4 className="text-sm font-semibold text-[var(--text-primary)]">{cat.label}</h4>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{cat.description}</p>
              </div>

              <div className="flex flex-wrap gap-2 mt-auto pt-2">
                {placed.length === 0 ? (
                  <span className="text-xs text-[var(--text-muted)]">
                    {activeItemId && !submitted ? 'Click here to place selected item' : 'Empty'}
                  </span>
                ) : (
                  placed.map((item) => {
                    const correctSpot = item.targetCategory === cat.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={submitted}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveAssignment(item.id);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer disabled:cursor-default ${
                          submitted
                            ? correctSpot
                              ? 'bg-[var(--success-soft)] text-[var(--success-fg)] border-[var(--success)]'
                              : 'bg-[var(--error-soft)] text-[var(--error-fg)] border-[var(--error)]'
                            : 'bg-[var(--bg-well)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--error)]'
                        }`}
                      >
                        {item.text}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleCheck}
            disabled={!allAssigned}
            className="h-11 px-6 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            Check classification
          </button>
        </div>
      )}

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
              <CheckCircle2 size={18} strokeWidth={2} />
            ) : (
              <XCircle size={18} strokeWidth={2} />
            )}
            <span>
              {isCorrect
                ? 'Sharp register & nuance judgment'
                : 'Some items belonged in another column — saved to Mistake Bank'}
            </span>
          </div>
          {!isCorrect && (
            <div className="text-xs sm:text-sm text-[var(--text-primary)] space-y-0.5">
              {exercise.categories.map((cat) => (
                <p key={cat.id}>
                  <span className="font-semibold">{cat.label}:</span>{' '}
                  {exercise.items
                    .filter((it) => it.targetCategory === cat.id)
                    .map((it) => it.text)
                    .join(', ')}
                </p>
              ))}
            </div>
          )}
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {exercise.explanation}
          </p>
        </div>
      )}
    </div>
  );
};
