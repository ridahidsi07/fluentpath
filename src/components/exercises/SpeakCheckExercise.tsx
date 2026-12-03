import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Mic, MicOff, SkipForward, Square, AlertCircle } from 'lucide-react';
import type { SpeakCheckExerciseData } from '../../types/curriculum';
import {
  isSpeechRecognitionSupported,
  startSpeechRecognition,
  type RecognitionResult,
} from '../../services/speech';
import { useLearning } from '../../context/LearningContext';
import { AudioButtons } from '../common/AudioButtons';

interface SpeakCheckExerciseProps {
  exercise: SpeakCheckExerciseData;
  onAnswer: (isCorrect: boolean, skipped?: boolean) => void;
  disabled?: boolean;
}

export const SpeakCheckExercise: React.FC<SpeakCheckExerciseProps> = ({
  exercise,
  onAnswer,
  disabled = false,
}) => {
  const { state } = useLearning();
  const micSupported = isSpeechRecognitionSupported();
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [wasSkipped, setWasSkipped] = useState(false);
  const sessionRef = useRef<{ stop: () => void } | null>(null);

  const threshold = exercise.minAccuracy ?? 65;

  useEffect(() => {
    return () => {
      sessionRef.current?.stop();
    };
  }, []);

  const handleToggleMic = () => {
    if (disabled || completed) return;
    if (listening) {
      sessionRef.current?.stop();
      setListening(false);
      return;
    }

    setErrorMsg(null);
    setInterimText('');
    const session = startSpeechRecognition({
      accent: state.accent,
      targetSentence: exercise.targetSentence,
      onStart: () => setListening(true),
      onInterim: (text) => setInterimText(text),
      onResult: (res) => {
        setResult(res);
        setListening(false);
        if (res.accuracy >= threshold) {
          setCompleted(true);
          onAnswer(true, false);
        }
      },
      onError: (msg) => {
        setErrorMsg(msg);
        setListening(false);
      },
      onEnd: () => {
        setListening(false);
      },
    });
    sessionRef.current = session;
  };

  const handleSkip = () => {
    if (completed || disabled) return;
    sessionRef.current?.stop();
    setListening(false);
    setCompleted(true);
    setWasSkipped(true);
    onAnswer(true, true);
  };

  const handleAcceptAttempt = () => {
    if (completed || disabled || !result) return;
    setCompleted(true);
    onAnswer(result.accuracy >= threshold, false);
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-fg)]">
          <Mic size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Speak & Check Pronunciation</span>
        </div>
        {!completed && (
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[var(--bg-well)] hover:bg-[var(--bg-well-hover)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
          >
            <SkipForward size={14} strokeWidth={1.75} aria-hidden="true" />
            Skip / No Mic
          </button>
        )}
      </div>

      <h3 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] leading-snug">
        {exercise.prompt}
      </h3>

      {/* Target Sentence Card */}
      <div className="rounded-2xl bg-[var(--bg-well)] p-5 sm:p-6 space-y-4">
        <p className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] leading-snug">
          "{exercise.targetSentence}"
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-ipa text-xs sm:text-sm px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] text-[var(--brand-fg)] border border-[var(--border-subtle)]">
            {exercise.ipa}
          </span>
          <span className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {exercise.focusNote}
          </span>
        </div>
        <div className="pt-1">
          <AudioButtons text={exercise.targetSentence} size="md" />
        </div>
      </div>

      {/* Microphone Interaction Area */}
      {!micSupported ? (
        <div className="rounded-2xl bg-[var(--amber-soft)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <MicOff size={20} strokeWidth={1.75} className="text-[var(--amber)] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[var(--amber-fg)]">
                Browser speech recognition is unavailable
              </p>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                Practice shadowing the 1.0x and 0.7x audio aloud above, then click Skip / No Mic to continue smoothly.
              </p>
            </div>
          </div>
          {!completed && (
            <button
              type="button"
              onClick={handleSkip}
              className="h-11 px-5 rounded-xl bg-[var(--amber)] text-white text-sm font-semibold shrink-0 cursor-pointer"
            >
              Skip / No Mic
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 gap-4 text-center">
          <button
            type="button"
            disabled={completed || disabled}
            onClick={handleToggleMic}
            aria-label={listening ? 'Stop recording' : 'Start speaking check'}
            className={`w-16 h-16 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-50 transition-colors ${
              listening
                ? 'bg-[var(--error)] text-white ring-4 ring-[var(--error)]/25'
                : 'bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white'
            }`}
          >
            {listening ? (
              <Square size={22} strokeWidth={2} fill="currentColor" aria-hidden="true" />
            ) : (
              <Mic size={26} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>

          <div className="space-y-1">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {listening
                ? 'Listening now — speak clearly into your microphone...'
                : completed
                  ? wasSkipped
                    ? 'Marked practiced (No Mic mode)'
                    : 'Pronunciation verified'
                  : 'Tap the microphone and read the sentence aloud'}
            </p>
            {interimText && (
              <p className="text-sm text-[var(--brand-fg)] font-medium">
                Heard: "{interimText}"
              </p>
            )}
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl bg-[var(--error-soft)] text-[var(--error-fg)] px-4 py-3 text-sm flex items-start gap-2.5" role="alert">
          <AlertCircle size={18} strokeWidth={1.75} className="shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Word-by-word Recognition Result */}
      {result && (
        <div
          role="status"
          className={`rounded-2xl p-5 space-y-3 ${
            result.accuracy >= threshold
              ? 'bg-[var(--success-soft)] text-[var(--success-fg)]'
              : 'bg-[var(--amber-soft)] text-[var(--amber-fg)]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold text-sm sm:text-base">
              <CheckCircle2 size={18} strokeWidth={2} aria-hidden="true" />
              <span>Pronunciation match: {result.accuracy}%</span>
            </div>
            <span className="font-mono-data text-xs font-semibold">
              Target ≥ {threshold}%
            </span>
          </div>

          <p className="text-sm text-[var(--text-secondary)]">
            Transcript captured: <span className="font-medium text-[var(--text-primary)]">"{result.transcript}"</span>
          </p>

          <div className="flex flex-wrap gap-1.5">
            {result.matchedWords.map((item, idx) => (
              <span
                key={idx}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  item.matched
                    ? 'bg-[var(--bg-surface)] text-[var(--success-fg)]'
                    : 'bg-[var(--error-soft)] text-[var(--error-fg)]'
                }`}
              >
                {item.word}
              </span>
            ))}
          </div>

          {!completed && result.accuracy < threshold && (
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={handleToggleMic}
                className="h-10 px-4 rounded-xl bg-[var(--brand)] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Try speaking again
              </button>
              <button
                type="button"
                onClick={handleAcceptAttempt}
                className="h-10 px-4 rounded-xl bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs sm:text-sm font-medium cursor-pointer border border-[var(--border-subtle)]"
              >
                Save to Mistake Bank & continue
              </button>
            </div>
          )}
        </div>
      )}

      {wasSkipped && (
        <div role="status" className="rounded-2xl bg-[var(--bg-well)] p-4 text-sm text-[var(--text-secondary)]">
          Skipped mic check — listen once more at Slow (0.7x) whenever you want to practice shadowing.
        </div>
      )}
    </div>
  );
};
