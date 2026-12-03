import React, { useMemo, useState } from 'react';
import { CheckCircle2, Puzzle, RotateCcw, XCircle } from 'lucide-react';
import type { WordTileExerciseData } from '../../types/curriculum';
import { normalizeText } from '../../services/speech';
import { AudioButtons } from '../common/AudioButtons';

interface WordTileExerciseProps {
  exercise: WordTileExerciseData;
  onAnswer: (isCorrect: boolean) => void;
  disabled?: boolean;
}

interface TileItem {
  uid: string;
  word: string;
}

function deterministicShuffle(words: string[], seedStr: string): TileItem[] {
  const items: TileItem[] = words.map((word, idx) => ({ uid: `${idx}-${word}`, word }));
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }

  for (let i = items.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }

  // Ensure it is visibly scrambled when length > 1
  const sameOrder = items.every((item, i) => item.word === words[i]);
  if (sameOrder && items.length > 1) {
    const first = items[0];
    items[0] = items[items.length - 1];
    items[items.length - 1] = first;
  }

  return items;
}

export const WordTileExercise: React.FC<WordTileExerciseProps> = ({
  exercise,
  onAnswer,
  disabled = false,
}) => {
  const initialPool = useMemo(
    () => deterministicShuffle(exercise.tiles, exercise.id),
    [exercise.tiles, exercise.id]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const selectedTiles = selectedIds
    .map((uid) => initialPool.find((t) => t.uid === uid))
    .filter((t): t is TileItem => Boolean(t));

  const remainingTiles = initialPool.filter((t) => !selectedIds.includes(t.uid));

  const addTile = (uid: string) => {
    if (submitted || disabled) return;
    setSelectedIds((prev) => [...prev, uid]);
  };

  const removeTile = (uid: string) => {
    if (submitted || disabled) return;
    setSelectedIds((prev) => prev.filter((id) => id !== uid));
  };

  const clearAll = () => {
    if (submitted || disabled) return;
    setSelectedIds([]);
  };

  const handleCheck = () => {
    if (submitted || disabled || selectedTiles.length === 0) return;
    const built = selectedTiles.map((t) => t.word).join(' ');
    const targetSentence = exercise.tiles.join(' ');
    const validAnswers = [targetSentence, ...(exercise.acceptedSentences ?? [])].map(normalizeText);
    const correct = validAnswers.includes(normalizeText(built));
    setSubmitted(true);
    setIsCorrect(correct);
    onAnswer(correct);
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-fg)]">
          <Puzzle size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Word-Tile Sentence Builder</span>
        </div>
        {exercise.hint && (
          <span className="text-xs text-[var(--text-muted)]">Tip: {exercise.hint}</span>
        )}
      </div>

      <h3 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug">
        {exercise.prompt}
      </h3>

      {/* Sentence Construction Tray */}
      <div
        className={`min-h-[84px] rounded-2xl p-4 border-2 border-dashed flex flex-wrap items-center gap-2 transition-colors ${
          submitted
            ? isCorrect
              ? 'border-[var(--success)] bg-[var(--success-soft)]'
              : 'border-[var(--error)] bg-[var(--error-soft)]'
            : 'border-[var(--border-strong)] bg-[var(--bg-well)]'
        }`}
        aria-label="Your assembled sentence"
      >
        {selectedTiles.length === 0 ? (
          <span className="text-sm text-[var(--text-muted)]">
            Click word tiles below in order to construct the sentence...
          </span>
        ) : (
          selectedTiles.map((tile) => (
            <button
              key={tile.uid}
              type="button"
              disabled={submitted || disabled}
              onClick={() => removeTile(tile.uid)}
              className="h-11 px-4 rounded-xl bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium text-sm sm:text-base border border-[var(--border-strong)] hover:border-[var(--error)] cursor-pointer disabled:cursor-default transition-colors"
            >
              {tile.word}
            </button>
          ))
        )}
      </div>

      {/* Scrambled Word Bank */}
      <div className="flex flex-wrap gap-2.5" aria-label="Available word tiles">
        {remainingTiles.map((tile) => (
          <button
            key={tile.uid}
            type="button"
            disabled={submitted || disabled}
            onClick={() => addTile(tile.uid)}
            className="h-11 px-4 rounded-xl bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium text-sm sm:text-base border border-[var(--border-strong)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] cursor-pointer disabled:opacity-40 transition-colors"
          >
            {tile.word}
          </button>
        ))}
      </div>

      {/* Action Controls */}
      {!submitted && (
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={clearAll}
            disabled={selectedIds.length === 0}
            className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl bg-[var(--bg-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 text-sm font-medium cursor-pointer transition-colors"
          >
            <RotateCcw size={15} strokeWidth={1.75} aria-hidden="true" />
            Clear tiles
          </button>

          <button
            type="button"
            onClick={handleCheck}
            disabled={selectedIds.length !== exercise.tiles.length}
            className="h-11 px-6 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            Check sentence
          </button>
        </div>
      )}

      {/* Feedback & Audio Confirmation */}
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
              <span>{isCorrect ? 'Well-built sentence' : 'Word order needs adjustment — saved to Mistake Bank'}</span>
            </div>
            <AudioButtons text={exercise.audioText} size="sm" />
          </div>

          {!isCorrect && (
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Correct order: {exercise.tiles.join(' ')}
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
