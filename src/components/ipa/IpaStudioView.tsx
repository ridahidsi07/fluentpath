import React, { useMemo, useState } from 'react';
import {
  AudioLines,
  CheckCircle2,
  Gamepad2,
  Mic,
  RefreshCw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { IPA_DECODER_BANK, IPA_PHONEMES, SPEAK_CHALLENGES } from '../../data/ipaData';
import type { CEFRLevel, IpaPhoneme } from '../../types/curriculum';
import { useLearning } from '../../context/LearningContext';
import { speakText } from '../../services/speech';
import { AudioButtons } from '../common/AudioButtons';
import { SpeakCheckExercise } from '../exercises/SpeakCheckExercise';

type StudioTab = 'chart' | 'decoder' | 'speak';

export const IpaStudioView: React.FC = () => {
  const { state, setAccent, awardBonusXp, recordExerciseAnswer } = useLearning();
  const [tab, setTab] = useState<StudioTab>('chart');
  const [selectedPhoneme, setSelectedPhoneme] = useState<IpaPhoneme>(IPA_PHONEMES[0]);
  const [consonantFilter, setConsonantFilter] = useState<'all' | 'voiceless' | 'voiced'>('all');

  // Decoder game state
  const [decoderLevel, setDecoderLevel] = useState<'ALL' | CEFRLevel>('ALL');
  const [decoderIdx, setDecoderIdx] = useState(0);
  const [decoderChoice, setDecoderChoice] = useState<number | null>(null);
  const [decoderStreak, setDecoderStreak] = useState(0);
  const [decoderScore, setDecoderScore] = useState(0);

  // Speak lab state
  const [speakLevel, setSpeakLevel] = useState<'ALL' | CEFRLevel>('ALL');
  const [speakIdx, setSpeakIdx] = useState(0);

  const monophthongs = useMemo(
    () => IPA_PHONEMES.filter((p) => p.group === 'monophthongs'),
    []
  );
  const diphthongs = useMemo(
    () => IPA_PHONEMES.filter((p) => p.group === 'diphthongs'),
    []
  );
  const consonants = useMemo(() => {
    const all = IPA_PHONEMES.filter((p) => p.group === 'consonants');
    if (consonantFilter === 'all') return all;
    return all.filter((p) => p.voicing === consonantFilter);
  }, [consonantFilter]);

  const decoderList = useMemo(
    () =>
      decoderLevel === 'ALL'
        ? IPA_DECODER_BANK
        : IPA_DECODER_BANK.filter((item) => item.level === decoderLevel),
    [decoderLevel]
  );

  const currentDecoder = decoderList[decoderIdx % decoderList.length];

  const speakList = useMemo(
    () =>
      speakLevel === 'ALL'
        ? SPEAK_CHALLENGES
        : SPEAK_CHALLENGES.filter((s) => s.level === speakLevel),
    [speakLevel]
  );
  const currentSpeak = speakList[speakIdx % speakList.length];

  const handleSelectPhoneme = (phoneme: IpaPhoneme) => {
    setSelectedPhoneme(phoneme);
    speakText(phoneme.anchorWord, { accent: state.accent, rate: 0.9 });
  };

  const handleDecoderPick = (optIdx: number) => {
    if (decoderChoice !== null || !currentDecoder) return;
    setDecoderChoice(optIdx);
    const chosenWord = currentDecoder.options[optIdx];
    const correct = chosenWord === currentDecoder.word;

    if (correct) {
      setDecoderStreak((s) => s + 1);
      setDecoderScore((sc) => sc + 1);
      awardBonusXp(15, 'listening');
    } else {
      setDecoderStreak(0);
      const correctIdx = currentDecoder.options.indexOf(currentDecoder.word);
      recordExerciseAnswer({
        exercise: {
          id: `ipa-studio-${currentDecoder.id}`,
          type: 'ipa-decode',
          skill: 'listening',
          prompt: `Decode the IPA transcription ${
            state.accent === 'en-GB' ? currentDecoder.ipaUk : currentDecoder.ipaUs
          } into English.`,
          ipa: state.accent === 'en-GB' ? currentDecoder.ipaUk : currentDecoder.ipaUs,
          audioWord: currentDecoder.word,
          hint: currentDecoder.hint,
          options: currentDecoder.options,
          correctIndex: correctIdx >= 0 ? correctIdx : 0,
          explanation: currentDecoder.explanation,
        },
        isCorrect: false,
        unitId: 'ipa-studio',
        unitTitle: 'IPA Sound Studio',
        level: currentDecoder.level,
      });
    }
  };

  const handleNextDecoder = () => {
    setDecoderIdx((i) => (i + 1) % decoderList.length);
    setDecoderChoice(null);
  };

  const displayIpa = (p: IpaPhoneme) =>
    state.accent === 'en-GB' ? p.anchorIpaUk : p.anchorIpaUs;

  return (
    <div className="space-y-6 animate-enter">
      {/* Header & Studio Tabs */}
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            IPA Sound & Pronunciation Studio
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Interactive 44-phoneme British/American chart, IPA-to-Word decoder game, and microphone speaking lab
          </p>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1.5 bg-[var(--bg-surface)] p-1.5 rounded-2xl sm:rounded-full"
          style={{ boxShadow: 'var(--card-shadow)' }}
          role="tablist"
          aria-label="IPA Studio tools"
        >
          {[
            { id: 'chart' as const, label: '44-Sound IPA Chart', icon: AudioLines },
            { id: 'decoder' as const, label: 'IPA Decoder Game', icon: Gamepad2 },
            { id: 'speak' as const, label: 'Speak & Check Lab', icon: Mic },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`h-9 px-4 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-well)]'
                }`}
              >
                <Icon size={15} strokeWidth={1.75} className="shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: FULL 44-PHONEME INTERACTIVE CHART */}
      {tab === 'chart' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive Phoneme Grid */}
          <div className="lg:col-span-8 space-y-6">
            {/* Accent Banner */}
            <div className="bento-card p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Tap any IPA symbol to hear its anchor word immediately
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Showing {state.accent === 'en-GB' ? 'British (RP)' : 'American (GenAm)'} IPA & voice synthesis
                </p>
              </div>
              <div className="inline-flex p-1 rounded-full bg-[var(--bg-well)]">
                <button
                  type="button"
                  onClick={() => setAccent('en-US')}
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                    state.accent === 'en-US'
                      ? 'bg-[var(--brand)] text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  American (US)
                </button>
                <button
                  type="button"
                  onClick={() => setAccent('en-GB')}
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                    state.accent === 'en-GB'
                      ? 'bg-[var(--brand)] text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  British (UK)
                </button>
              </div>
            </div>

            {/* Monophthongs (12) */}
            <div className="bento-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Monophthongs (Pure Vowels)
                </h2>
                <span className="font-mono-data text-xs text-[var(--text-muted)]">12 sounds</span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                {monophthongs.map((p) => {
                  const active = selectedPhoneme.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPhoneme(p)}
                      className={`p-3 rounded-2xl border-2 text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                          : 'bg-[var(--bg-well)] text-[var(--text-primary)] border-transparent hover:border-[var(--brand)]'
                      }`}
                    >
                      <span className="font-ipa block text-xl font-semibold leading-tight">
                        {state.accent === 'en-US' && p.usSymbol ? p.usSymbol : p.symbol}
                      </span>
                      <span
                        className={`block text-[11px] mt-1 truncate ${
                          active ? 'text-white/85' : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {p.anchorWord}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Diphthongs (8) */}
            <div className="bento-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[var(--text-primary)]">
                  Diphthongs (Gliding Vowels)
                </h2>
                <span className="font-mono-data text-xs text-[var(--text-muted)]">8 sounds</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {diphthongs.map((p) => {
                  const active = selectedPhoneme.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPhoneme(p)}
                      className={`p-3 rounded-2xl border-2 text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--amber)] text-white border-[var(--amber)]'
                          : 'bg-[var(--bg-well)] text-[var(--text-primary)] border-transparent hover:border-[var(--amber)]'
                      }`}
                    >
                      <span className="font-ipa block text-xl font-semibold leading-tight">
                        {state.accent === 'en-US' && p.usSymbol ? p.usSymbol : p.symbol}
                      </span>
                      <span
                        className={`block text-xs mt-1 truncate ${
                          active ? 'text-white/90' : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {p.anchorWord}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Consonants (24 — Voiced vs. Voiceless) */}
            <div className="bento-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    Consonants (Voiceless & Voiced)
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    24 sounds · Blue dot = voiceless (breath only) · Green dot = voiced (throat vibrates)
                  </p>
                </div>

                <div className="inline-flex p-1 rounded-full bg-[var(--bg-well)]">
                  {(['all', 'voiceless', 'voiced'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setConsonantFilter(f)}
                      className={`h-7 px-3 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                        consonantFilter === f
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                {consonants.map((p) => {
                  const active = selectedPhoneme.id === p.id;
                  const isVoiced = p.voicing === 'voiced';
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPhoneme(p)}
                      className={`relative p-3 rounded-2xl border-2 text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)] border-[var(--pill-active-bg)]'
                          : 'bg-[var(--bg-well)] text-[var(--text-primary)] border-transparent hover:border-[var(--brand)]'
                      }`}
                    >
                      <span
                        className={`absolute top-2 right-2 w-2 h-2 rounded-full ${
                          isVoiced ? 'bg-[var(--success)]' : 'bg-[var(--sky)]'
                        }`}
                        title={isVoiced ? 'Voiced consonant' : 'Voiceless consonant'}
                      />
                      <span className="font-ipa block text-xl font-semibold leading-tight">
                        {p.symbol}
                      </span>
                      <span
                        className={`block text-[11px] mt-1 truncate ${
                          active ? 'opacity-85' : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {p.anchorWord}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Sticky Articulation Inspector */}
          <aside className="lg:col-span-4 lg:sticky lg:top-20 bento-card p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-fg)] font-ipa text-3xl font-bold flex items-center justify-center shrink-0">
                  /{state.accent === 'en-US' && selectedPhoneme.usSymbol ? selectedPhoneme.usSymbol : selectedPhoneme.symbol}/
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    {selectedPhoneme.anchorWord}
                  </h3>
                  <p className="font-ipa text-sm text-[var(--brand-fg)]">
                    {displayIpa(selectedPhoneme)}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {selectedPhoneme.label}
                  </p>
                </div>
              </div>
            </div>

            {selectedPhoneme.voicing && (
              <div className="flex flex-wrap gap-2">
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
                    selectedPhoneme.voicing === 'voiced'
                      ? 'bg-[var(--success-soft)] text-[var(--success-fg)]'
                      : 'bg-[var(--sky-soft)] text-[var(--sky-fg)]'
                  }`}
                >
                  {selectedPhoneme.voicing}
                </span>
                {selectedPhoneme.pairWith && (
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[var(--bg-well)] text-[var(--text-secondary)]">
                    Contrast pair: /{selectedPhoneme.pairWith}/
                  </span>
                )}
              </div>
            )}

            <AudioButtons text={selectedPhoneme.anchorWord} size="md" />

            <div className="rounded-2xl bg-[var(--bg-well)] p-4 space-y-1.5">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                Mouth & tongue placement
              </p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {selectedPhoneme.tip}
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--amber-soft)] p-4 space-y-1">
              <p className="text-xs font-semibold text-[var(--amber-fg)]">
                Minimal pair contrast
              </p>
              <p className="font-ipa text-sm font-medium text-[var(--text-primary)]">
                {selectedPhoneme.minimalPair}
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                Practice words (tap to listen)
              </p>
              <div className="space-y-2">
                {selectedPhoneme.examples.map((ex) => (
                  <button
                    key={ex.word}
                    type="button"
                    onClick={() => speakText(ex.word, { accent: state.accent, rate: 0.9 })}
                    className="w-full h-11 px-4 rounded-xl bg-[var(--bg-well)] hover:bg-[var(--brand-soft)] flex items-center justify-between gap-2 cursor-pointer transition-colors"
                  >
                    <span className="font-medium text-sm text-[var(--text-primary)]">
                      {ex.word}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="font-ipa text-xs text-[var(--text-secondary)]">
                        {state.accent === 'en-GB' ? ex.ipaUk : ex.ipaUs}
                      </span>
                      <Volume2 size={15} className="text-[var(--brand)]" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* TAB 2: IPA-TO-WORD DECODER GAME */}
      {tab === 'decoder' && currentDecoder && (
        <div className="max-w-3xl mx-auto bento-card p-6 sm:p-8 space-y-6 animate-enter">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setDecoderLevel(lvl);
                    setDecoderIdx(0);
                    setDecoderChoice(null);
                  }}
                  className={`h-8 px-3 rounded-full text-xs font-semibold cursor-pointer ${
                    decoderLevel === lvl
                      ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                      : 'bg-[var(--bg-well)] text-[var(--text-secondary)]'
                  }`}
                >
                  {lvl === 'ALL' ? 'All Levels' : lvl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 font-mono-data text-xs font-semibold">
              <span className="px-3 py-1 rounded-full bg-[var(--amber-soft)] text-[var(--amber-fg)]">
                Streak: {decoderStreak}
              </span>
              <span className="px-3 py-1 rounded-full bg-[var(--brand-soft)] text-[var(--brand-fg)]">
                Decoded: {decoderScore}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--bg-well)] p-7 text-center space-y-3">
            <span className="inline-block font-mono-data text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] text-[var(--text-secondary)]">
              CEFR {currentDecoder.level} · Challenge {(decoderIdx % decoderList.length) + 1} of{' '}
              {decoderList.length}
            </span>
            <p className="font-ipa text-4xl sm:text-5xl font-bold tracking-tight text-[var(--brand-fg)]">
              {state.accent === 'en-GB' ? currentDecoder.ipaUk : currentDecoder.ipaUs}
            </p>
            <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
              {currentDecoder.hint}
            </p>
            <div className="pt-2 flex justify-center">
              <AudioButtons text={currentDecoder.word} size="sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentDecoder.options.map((opt, idx) => {
              const isChosen = decoderChoice === idx;
              const isCorrectWord = opt === currentDecoder.word;
              const locked = decoderChoice !== null;

              let cls =
                'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--brand)] text-[var(--text-primary)]';
              if (locked) {
                if (isCorrectWord) {
                  cls =
                    'bg-[var(--success-soft)] border-[var(--success)] text-[var(--success-fg)]';
                } else if (isChosen) {
                  cls = 'bg-[var(--error-soft)] border-[var(--error)] text-[var(--error-fg)]';
                } else {
                  cls =
                    'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)] opacity-55';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={locked}
                  onClick={() => handleDecoderPick(idx)}
                  className={`h-14 px-5 rounded-2xl border-2 text-base font-semibold flex items-center justify-between cursor-pointer disabled:cursor-default transition-colors ${cls}`}
                >
                  <span>{opt}</span>
                  {locked && isCorrectWord && (
                    <CheckCircle2 size={20} className="text-[var(--success)]" />
                  )}
                  {locked && isChosen && !isCorrectWord && (
                    <XCircle size={20} className="text-[var(--error)]" />
                  )}
                </button>
              );
            })}
          </div>

          {decoderChoice !== null && (
            <div className="space-y-4 animate-enter">
              <div className="rounded-2xl bg-[var(--bg-well)] p-4 text-sm text-[var(--text-secondary)] leading-relaxed">
                {currentDecoder.explanation}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextDecoder}
                  className="h-11 px-6 rounded-xl bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw size={15} />
                  Next IPA word
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SPEAK & CHECK MICROPHONE LAB */}
      {tab === 'speak' && currentSpeak && (
        <div className="max-w-3xl mx-auto bento-card p-6 sm:p-8 space-y-6 animate-enter">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setSpeakLevel(lvl);
                    setSpeakIdx(0);
                  }}
                  className={`h-8 px-3 rounded-full text-xs font-semibold cursor-pointer ${
                    speakLevel === lvl
                      ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                      : 'bg-[var(--bg-well)] text-[var(--text-secondary)]'
                  }`}
                >
                  {lvl === 'ALL' ? 'All Levels' : lvl}
                </button>
              ))}
            </div>

            <span className="font-mono-data text-xs font-semibold text-[var(--text-muted)]">
              {currentSpeak.level} · {currentSpeak.category} ({(speakIdx % speakList.length) + 1}/
              {speakList.length})
            </span>
          </div>

          <SpeakCheckExercise
            key={`${currentSpeak.id}-${speakIdx}`}
            exercise={{
              id: currentSpeak.id,
              type: 'speak-check',
              skill: 'speaking',
              prompt: 'Listen to the target sentence, then speak it clearly into your microphone.',
              targetSentence: currentSpeak.sentence,
              ipa: currentSpeak.ipa,
              focusNote: currentSpeak.focusNote,
            }}
            onAnswer={(ok) => {
              if (ok) awardBonusXp(15, 'speaking');
            }}
          />

          <div className="flex justify-end pt-3 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setSpeakIdx((i) => (i + 1) % speakList.length)}
              className="h-11 px-5 rounded-xl bg-[var(--bg-well)] hover:bg-[var(--bg-well-hover)] text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw size={15} />
              Next speaking prompt
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
