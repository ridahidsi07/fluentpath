import React, { useState } from 'react';
import { Volume2, Turtle, VolumeX } from 'lucide-react';
import { isTtsSupported, speakText } from '../../services/speech';
import { useLearning } from '../../context/LearningContext';

interface AudioButtonsProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showLabels?: boolean;
}

export const AudioButtons: React.FC<AudioButtonsProps> = ({
  text,
  size = 'md',
  className = '',
  showLabels = true,
}) => {
  const { state } = useLearning();
  const [playingSpeed, setPlayingSpeed] = useState<'normal' | 'slow' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const supported = isTtsSupported();

  const handlePlay = (speed: 'normal' | 'slow') => {
    setErrorMsg(null);
    const rate = speed === 'slow' ? 0.7 : 1.0;
    const ok = speakText(text, {
      rate,
      accent: state.accent,
      onStart: () => setPlayingSpeed(speed),
      onEnd: () => setPlayingSpeed(null),
      onError: (msg) => {
        setPlayingSpeed(null);
        setErrorMsg(msg);
      },
    });
    if (!ok) {
      setPlayingSpeed(null);
    }
  };

  const sizeClasses =
    size === 'sm'
      ? 'h-9 px-3 text-xs gap-1.5 rounded-xl'
      : size === 'lg'
        ? 'h-12 px-5 text-sm gap-2 rounded-2xl'
        : 'h-10 px-3.5 text-xs sm:text-sm gap-2 rounded-xl';

  const iconSize = size === 'sm' ? 15 : size === 'lg' ? 18 : 16;

  if (!supported) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium bg-[var(--bg-well)] text-[var(--text-muted)] ${className}`}
        title="Web Speech synthesis is unavailable in this browser"
      >
        <VolumeX size={15} strokeWidth={1.75} aria-hidden="true" />
        Audio unavailable
      </span>
    );
  }

  return (
    <div className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={() => handlePlay('normal')}
        aria-label={`Play normal speed: ${text}`}
        className={`inline-flex items-center justify-center font-medium cursor-pointer transition-colors ${sizeClasses} ${
          playingSpeed === 'normal'
            ? 'bg-[var(--brand)] text-white'
            : 'bg-[var(--brand-soft)] text-[var(--brand-fg)] hover:bg-[var(--brand)] hover:text-white'
        }`}
      >
        {playingSpeed === 'normal' ? (
          <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
            <span className="eq-bar" />
            <span className="eq-bar" />
            <span className="eq-bar" />
          </span>
        ) : (
          <Volume2 size={iconSize} strokeWidth={1.75} aria-hidden="true" />
        )}
        {showLabels && <span>Normal (1.0x)</span>}
      </button>

      <button
        type="button"
        onClick={() => handlePlay('slow')}
        aria-label={`Play slow speed 0.7x: ${text}`}
        className={`inline-flex items-center justify-center font-medium cursor-pointer transition-colors ${sizeClasses} ${
          playingSpeed === 'slow'
            ? 'bg-[var(--amber)] text-white'
            : 'bg-[var(--bg-well)] text-[var(--text-primary)] hover:bg-[var(--bg-well-hover)]'
        }`}
      >
        {playingSpeed === 'slow' ? (
          <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
            <span className="eq-bar" />
            <span className="eq-bar" />
            <span className="eq-bar" />
          </span>
        ) : (
          <Turtle size={iconSize} strokeWidth={1.75} aria-hidden="true" />
        )}
        {showLabels && <span>Slow (0.7x)</span>}
      </button>

      {errorMsg && (
        <span className="text-xs text-[var(--error)]" role="status">
          {errorMsg}
        </span>
      )}
    </div>
  );
};
