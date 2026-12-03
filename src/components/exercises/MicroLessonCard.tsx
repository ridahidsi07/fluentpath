import React from 'react';
import { ArrowRight, BookOpen, Compass, Lightbulb, FastForward } from 'lucide-react';
import type { MicroLesson, CEFRLevel } from '../../types/curriculum';
import { AudioButtons } from '../common/AudioButtons';

interface MicroLessonCardProps {
  unitCode: string;
  unitTitle: string;
  level: CEFRLevel;
  lesson: MicroLesson;
  onStartExercises: () => void;
}

export const MicroLessonCard: React.FC<MicroLessonCardProps> = ({
  unitCode,
  unitTitle,
  level,
  lesson,
  onStartExercises,
}) => {
  return (
    <div className="space-y-6 animate-enter">
      <div className="bento-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] text-[var(--brand-fg)] px-3 py-1 text-xs font-semibold">
                <BookOpen size={14} strokeWidth={1.75} aria-hidden="true" />
                {level} · {unitCode} Concept Brief
              </span>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {unitTitle}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
              {lesson.title}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {lesson.overview}
            </p>
          </div>

          <button
            type="button"
            onClick={onStartExercises}
            className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-[var(--bg-well)] text-[var(--text-primary)] hover:bg-[var(--bg-well-hover)] text-sm font-medium cursor-pointer transition-colors shrink-0"
          >
            <FastForward size={16} strokeWidth={1.75} aria-hidden="true" />
            Skip to practice
          </button>
        </div>

        {/* Key Takeaway Banner */}
        <div className="mt-6 rounded-2xl bg-[var(--brand-soft)] p-4 sm:p-5 flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-full bg-[var(--brand)] text-white flex items-center justify-center shrink-0">
            <Lightbulb size={18} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--brand-fg)]">Core rule to remember</p>
            <p className="text-sm text-[var(--text-primary)] mt-0.5 leading-relaxed">
              {lesson.keyTakeaway}
            </p>
          </div>
        </div>

        {/* Visual Rule Sections */}
        <div className="mt-6 space-y-5">
          {lesson.rules.map((rule, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[var(--bg-well)] p-5 sm:p-6 space-y-4"
            >
              <div className="space-y-1.5">
                <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                  {rule.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {rule.summary}
                </p>
              </div>

              {rule.formula && (
                <div className="rounded-xl bg-[var(--bg-surface)] px-4 py-3 font-mono-data text-xs sm:text-sm font-medium text-[var(--brand-fg)] border border-[var(--border-subtle)]">
                  {rule.formula}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3">
                {rule.examples.map((ex, eIdx) => (
                  <div
                    key={eIdx}
                    className="rounded-xl bg-[var(--bg-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[var(--border-subtle)]"
                  >
                    <div className="space-y-1">
                      <p className="text-sm sm:text-base font-medium text-[var(--text-primary)]">
                        {ex.text}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {ex.ipa && (
                          <span className="font-ipa text-xs px-2 py-0.5 rounded-md bg-[var(--bg-well)] text-[var(--text-secondary)]">
                            {ex.ipa}
                          </span>
                        )}
                        {ex.note && (
                          <span className="text-xs text-[var(--text-muted)]">{ex.note}</span>
                        )}
                      </div>
                    </div>
                    <AudioButtons text={ex.text} size="sm" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Optional Arabic Etymology Showcase (Unit 3.1) */}
        {lesson.etymologyShowcase && lesson.etymologyShowcase.length > 0 && (
          <div className="mt-6 rounded-2xl bg-[var(--bg-well)] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[var(--amber-soft)] text-[var(--amber)] flex items-center justify-center">
                <Compass size={16} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  English Loanwords from Arabic
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Tap Play to hear the modern English pronunciation alongside each Arabic origin.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {lesson.etymologyShowcase.map((item) => (
                <div
                  key={item.english}
                  className="rounded-xl bg-[var(--bg-surface)] p-4 border border-[var(--border-subtle)] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-base font-semibold text-[var(--text-primary)]">
                        {item.english}
                      </span>
                      <span className="text-base font-medium text-[var(--amber)]" dir="rtl">
                        {item.arabicScript}
                      </span>
                    </div>
                    <p className="font-ipa text-xs text-[var(--text-muted)]">
                      {item.ipa} · <span className="italic">{item.transliteration}</span>
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-1">
                      {item.originalMeaning}
                    </p>
                  </div>
                  <AudioButtons text={item.english} size="sm" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Primary Action */}
        <div className="mt-8 flex items-center justify-end">
          <button
            type="button"
            onClick={onStartExercises}
            className="inline-flex items-center gap-2.5 h-12 px-6 rounded-2xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm sm:text-base font-semibold cursor-pointer transition-colors"
          >
            Start active practice
            <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
