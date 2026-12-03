import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Layers,
  Mail,
  RefreshCw,
  Shuffle,
} from 'lucide-react';
import { MIXED_DRILL_POOL, READING_LIBRARY } from '../../data/curriculum';
import { ARABIC_LOANWORDS, SANDBOX_AFFIX_CHALLENGES } from '../../data/studioData';
import type { CEFRLevel } from '../../types/curriculum';
import { useLearning } from '../../context/LearningContext';
import { AudioButtons } from '../common/AudioButtons';
import { AffixBuilderExercise } from '../exercises/AffixBuilderExercise';
import { FormalEmailComposer } from '../studios/FormalEmailComposer';
import { DesertIslandLab } from '../studios/DesertIslandLab';
import { TapToDefineReading } from '../exercises/TapToDefineReading';
import { ExerciseRenderer } from '../exercises/ExerciseRenderer';

type SandboxTool = 'affix' | 'email' | 'island' | 'reading' | 'drills';

export const SandboxView: React.FC = () => {
  const { recordExerciseAnswer, awardBonusXp } = useLearning();
  const [tool, setTool] = useState<SandboxTool>('affix');

  // Affix state
  const [affixIdx, setAffixIdx] = useState(0);

  // Reading library state
  const [readingIdx, setReadingIdx] = useState(0);

  // Mixed drill generator state
  const [drillLevel, setDrillLevel] = useState<'ALL' | CEFRLevel>('ALL');
  const [drillMode, setDrillMode] = useState<string>('ALL');
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillAnswered, setDrillAnswered] = useState(false);

  const filteredDrills = useMemo(() => {
    return MIXED_DRILL_POOL.filter((entry) => {
      if (drillLevel !== 'ALL' && entry.level !== drillLevel) return false;
      if (drillMode !== 'ALL' && entry.exercise.type !== drillMode) return false;
      return true;
    });
  }, [drillLevel, drillMode]);

  const currentDrill = filteredDrills[drillIdx % Math.max(1, filteredDrills.length)];
  const currentAffix = SANDBOX_AFFIX_CHALLENGES[affixIdx % SANDBOX_AFFIX_CHALLENGES.length];
  const currentReading = READING_LIBRARY[readingIdx % READING_LIBRARY.length];

  return (
    <div className="space-y-6 animate-enter">
      {/* Header & Tool Pills */}
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Sandbox & Free Practice Studios
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Open-access interactive labs available anytime — practice morphology, formal writing, survival debate, reading, or mixed drills
          </p>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1.5 bg-[var(--bg-surface)] p-1.5 rounded-2xl sm:rounded-full"
          style={{ boxShadow: 'var(--card-shadow)' }}
          role="tablist"
          aria-label="Sandbox studios"
        >
          {[
            { id: 'affix' as const, label: 'Affix & Etymology Forge', icon: Layers },
            { id: 'email' as const, label: 'Formal Email Composer', icon: Mail },
            { id: 'island' as const, label: 'Desert Island Lab', icon: Compass },
            { id: 'reading' as const, label: 'Tap-to-Define Library', icon: BookOpen },
            { id: 'drills' as const, label: 'Mixed Drill Generator', icon: Shuffle },
          ].map((item) => {
            const Icon = item.icon;
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTool(item.id)}
                className={`h-9 px-4 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-well)]'
                }`}
              >
                <Icon size={15} strokeWidth={1.75} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TOOL 1: AFFIX BUILDER & ARABIC ETYMOLOGY */}
      {tool === 'affix' && (
        <div className="space-y-6 animate-enter">
          <div className="bento-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-data text-xs font-semibold px-3 py-1 rounded-full bg-[var(--brand-soft)] text-[var(--brand-fg)]">
                Challenge {(affixIdx % SANDBOX_AFFIX_CHALLENGES.length) + 1} of{' '}
                {SANDBOX_AFFIX_CHALLENGES.length}
              </span>
              <button
                type="button"
                onClick={() => setAffixIdx((i) => (i + 1) % SANDBOX_AFFIX_CHALLENGES.length)}
                className="h-9 px-3.5 rounded-xl bg-[var(--bg-well)] hover:bg-[var(--bg-well-hover)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw size={14} />
                Next word challenge
              </button>
            </div>

            <AffixBuilderExercise
              key={currentAffix.id}
              exercise={currentAffix}
              onAnswer={(ok) => {
                if (ok) awardBonusXp(15, 'vocabulary');
                else {
                  recordExerciseAnswer({
                    exercise: currentAffix,
                    isCorrect: false,
                    unitId: 'sandbox-affix',
                    unitTitle: 'Sandbox Affix Forge',
                    level: 'B1',
                  });
                }
              }}
            />
          </div>

          {/* Complete 8-Word Arabic Loanwords Showcase */}
          <div className="bento-card p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                English Loanwords from Arabic
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                Explore how eight everyday English words traveled directly from classical Arabic roots.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {ARABIC_LOANWORDS.map((item) => (
                <div
                  key={item.english}
                  className="rounded-2xl bg-[var(--bg-well)] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-base font-semibold text-[var(--text-primary)]">
                        {item.english}
                      </h3>
                      <span className="text-lg font-semibold text-[var(--amber)]" dir="rtl">
                        {item.arabicScript}
                      </span>
                    </div>
                    <p className="font-ipa text-xs text-[var(--brand-fg)]">
                      {item.ipa} · <span className="italic text-[var(--text-muted)]">{item.transliteration}</span>
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {item.originalMeaning}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] pt-1">
                      "{item.modernExample}"
                    </p>
                  </div>
                  <AudioButtons text={`${item.english}. ${item.modernExample}`} size="sm" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TOOL 2: FORMAL EMAIL COMPOSER */}
      {tool === 'email' && (
        <div className="bento-card p-6 sm:p-8">
          <FormalEmailComposer />
        </div>
      )}

      {/* TOOL 3: DESERT ISLAND SURVIVAL DECISION LAB */}
      {tool === 'island' && (
        <div className="bento-card p-6 sm:p-8">
          <DesertIslandLab />
        </div>
      )}

      {/* TOOL 4: TAP-TO-DEFINE READING LIBRARY */}
      {tool === 'reading' && currentReading && (
        <div className="space-y-5 animate-enter">
          <div className="flex flex-wrap gap-2">
            {READING_LIBRARY.map((entry, idx) => (
              <button
                key={entry.exercise.id}
                type="button"
                onClick={() => setReadingIdx(idx)}
                className={`h-9 px-3.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                  idx === readingIdx
                    ? 'bg-[var(--brand)] text-white'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
                style={{ boxShadow: 'var(--card-shadow)' }}
              >
                {entry.level} · {entry.exercise.passageTitle.slice(0, 26)}
                {entry.exercise.passageTitle.length > 26 ? '…' : ''}
              </button>
            ))}
          </div>

          <div className="bento-card p-6 sm:p-8">
            <TapToDefineReading
              key={currentReading.exercise.id}
              exercise={currentReading.exercise}
              onAnswer={(ok) => {
                recordExerciseAnswer({
                  exercise: currentReading.exercise,
                  isCorrect: ok,
                  unitId: currentReading.unitId,
                  unitTitle: `${currentReading.unitCode}: ${currentReading.unitTitle}`,
                  level: currentReading.level,
                });
              }}
            />
          </div>
        </div>
      )}

      {/* TOOL 5: MIXED DRILL GENERATOR */}
      {tool === 'drills' && (
        <div className="bento-card p-6 sm:p-8 space-y-6 animate-enter">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-2">
              {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setDrillLevel(lvl);
                    setDrillIdx(0);
                    setDrillAnswered(false);
                  }}
                  className={`h-8 px-3 rounded-full text-xs font-semibold cursor-pointer ${
                    drillLevel === lvl
                      ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                      : 'bg-[var(--bg-well)] text-[var(--text-secondary)]'
                  }`}
                >
                  {lvl === 'ALL' ? 'All CEFR' : lvl}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter exercise mode"
              value={drillMode}
              onChange={(e) => {
                setDrillMode(e.target.value);
                setDrillIdx(0);
                setDrillAnswered(false);
              }}
              className="h-9 px-3 rounded-xl bg-[var(--bg-well)] text-xs font-semibold text-[var(--text-primary)] border border-[var(--border-subtle)]"
            >
              <option value="ALL">All Exercise Modes</option>
              <option value="dictation">Listen & Dictation</option>
              <option value="word-tiles">Word-Tile Builder</option>
              <option value="bug-hunter">Bug Hunter Error Fixer</option>
              <option value="ipa-decode">IPA Decoder</option>
              <option value="speak-check">Speak & Check</option>
              <option value="affix-builder">Affix Builder</option>
              <option value="register-sort">Register & Antonym Sorter</option>
            </select>
          </div>

          {currentDrill ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>
                  {currentDrill.level} · {currentDrill.unitTitle}
                </span>
                <span className="font-mono-data">
                  Drill {(drillIdx % filteredDrills.length) + 1} / {filteredDrills.length}
                </span>
              </div>

              <ExerciseRenderer
                key={`${currentDrill.exercise.id}-${drillIdx}`}
                exercise={currentDrill.exercise}
                onAnswer={(ok, skipped) => {
                  setDrillAnswered(true);
                  recordExerciseAnswer({
                    exercise: currentDrill.exercise,
                    isCorrect: ok,
                    unitId: currentDrill.unitId,
                    unitTitle: currentDrill.unitTitle,
                    level: currentDrill.level,
                    addToMistakesOnWrong: !skipped,
                  });
                }}
              />

              <div className="flex justify-end pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => {
                    setDrillIdx((i) => (i + 1) % filteredDrills.length);
                    setDrillAnswered(false);
                  }}
                  className={`h-11 px-5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer ${
                    drillAnswered
                      ? 'bg-[var(--brand)] text-white'
                      : 'bg-[var(--bg-well)] text-[var(--text-primary)] hover:bg-[var(--bg-well-hover)]'
                  }`}
                >
                  <RefreshCw size={15} />
                  {drillAnswered ? 'Next drill' : 'Shuffle another drill'}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[var(--text-secondary)] text-center py-8">
              No drills match that exact filter combination. Try switching CEFR level to "All CEFR".
            </p>
          )}
        </div>
      )}
    </div>
  );
};
