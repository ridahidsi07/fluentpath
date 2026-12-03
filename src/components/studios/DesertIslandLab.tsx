import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, Compass, ShieldAlert, Sparkles } from 'lucide-react';
import { ISLAND_WRITING_PROMPTS, SURVIVAL_ITEMS } from '../../data/studioData';
import { useLearning } from '../../context/LearningContext';

interface DesertIslandLabProps {
  onComplete?: (passed: boolean) => void;
}

const MAX_ITEMS = 4;
const MIN_WORDS = 60;

export const DesertIslandLab: React.FC<DesertIslandLabProps> = ({ onComplete }) => {
  const { awardBonusXp } = useLearning();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [justification, setJustification] = useState('');
  const [evaluated, setEvaluated] = useState(false);
  const [passedUnit, setPassedUnit] = useState(false);

  const selectedItems = useMemo(
    () => SURVIVAL_ITEMS.filter((item) => selectedIds.includes(item.id)),
    [selectedIds]
  );

  const wordCount = useMemo(() => {
    const clean = justification.trim();
    return clean ? clean.split(/\s+/).filter(Boolean).length : 0;
  }, [justification]);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_ITEMS) return prev;
      return [...prev, id];
    });
  };

  const analysis = useMemo(() => {
    const lower = justification.toLowerCase();
    const mentionsItems = selectedItems.filter((item) => {
      const keywords = item.name.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
      return keywords.some((kw) => lower.includes(kw));
    }).length;

    const hasConnectors =
      /\b(first|second|finally|because|since|therefore|although|however|furthermore|in addition|while)\b/i.test(
        justification
      );
    const hasConditionalOrModal =
      /\b(would|could|if\b|ought to|had better|essential|prioritize|survive)\b/i.test(
        justification
      );
    const categoriesCovered = new Set(selectedItems.map((i) => i.category)).size;

    const checks = [
      {
        label: `Exactly 4 survival items selected (${selectedIds.length}/4)`,
        ok: selectedIds.length === MAX_ITEMS,
      },
      {
        label: `Structured justification length (${wordCount}/${MIN_WORDS}+ words)`,
        ok: wordCount >= MIN_WORDS,
      },
      {
        label: `Explicitly defends at least 3 chosen items (${mentionsItems}/${selectedItems.length})`,
        ok: mentionsItems >= Math.min(3, Math.max(1, selectedItems.length)),
      },
      {
        label: 'Uses logical connectors (first, because, although, furthermore)',
        ok: hasConnectors,
      },
      {
        label: 'Uses B2 reasoning modals or conditionals (if, would, ought to, had better)',
        ok: hasConditionalOrModal,
      },
    ];

    const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
    return { checks, score, categoriesCovered, passed: score >= 80 };
  }, [justification, selectedIds.length, selectedItems, wordCount]);

  const insertPrompt = (template: string) => {
    const firstItemName = selectedItems[0]?.name.toLowerCase() ?? 'water filter';
    const filled = template.replace('[item]', firstItemName);
    setJustification((prev) => (prev.trim() ? `${prev.trim()} ${filled}` : filled));
  };

  const handleLoadExample = () => {
    setSelectedIds(['water-filter', 'tarp', 'knife', 'mirror']);
    setJustification(
      'First and foremost, I selected the water filter because nobody can survive beyond three days without clean drinking water, and filtering stream water requires zero fuel. Second, the waterproof tarp is essential for immediate shelter against sunstroke and cold rain, and it can also catch rainwater. Third, the survival knife provides unmatched daily utility for building shelter frames and preparing coastal food. Finally, if a ship or search plane passed nearby, the signal mirror would alert rescuers from miles away without needing batteries. Although leaving behind the first aid kit is a tough trade-off, we ought to prioritize hydration, shelter, and active rescue first.'
    );
    setEvaluated(false);
  };

  const handleEvaluate = () => {
    setEvaluated(true);
    if (analysis.passed && !passedUnit) {
      setPassedUnit(true);
      awardBonusXp(40, 'writing');
      onComplete?.(true);
    }
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--amber-fg)]">
          <Compass size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>"Desert Island Survival" Decision Lab</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`font-mono-data text-xs font-semibold px-3 py-1 rounded-full ${
              selectedIds.length === MAX_ITEMS
                ? 'bg-[var(--success-soft)] text-[var(--success-fg)]'
                : 'bg-[var(--brand-soft)] text-[var(--brand-fg)]'
            }`}
          >
            {selectedIds.length} / {MAX_ITEMS} selected
          </span>
          <button
            type="button"
            onClick={handleLoadExample}
            className="h-8 px-3 rounded-full bg-[var(--bg-well)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-fg)] text-xs font-medium text-[var(--text-secondary)] cursor-pointer inline-flex items-center gap-1.5"
          >
            <Sparkles size={13} />
            Load B2 sample
          </button>
        </div>
      </div>

      {/* Scenario Brief */}
      <div className="rounded-2xl bg-[var(--bg-well)] p-5 flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-full bg-[var(--amber-soft)] text-[var(--amber)] flex items-center justify-center shrink-0">
          <ShieldAlert size={20} strokeWidth={1.75} aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h4 className="text-base font-semibold text-[var(--text-primary)]">
            Choose 4 survival essentials from 15 options and defend your strategy
          </h4>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Your research boat ran aground on an uninhabited coastal island with fresh streams inland, sharp sun by day, and cool winds at night. Rescue ships pass within 20 km once a week. Select exactly 4 items, then write a persuasive English justification explaining your choices and trade-offs.
          </p>
        </div>
      </div>

      {/* 15 Survival Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {SURVIVAL_ITEMS.map((item) => {
          const isSelected = selectedIds.includes(item.id);
          const isMaxedOut = !isSelected && selectedIds.length >= MAX_ITEMS;

          return (
            <button
              key={item.id}
              type="button"
              disabled={isMaxedOut}
              onClick={() => toggleItem(item.id)}
              aria-pressed={isSelected}
              className={`text-left p-4 rounded-2xl border-2 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed flex flex-col justify-between gap-2 ${
                isSelected
                  ? 'border-[var(--brand)] bg-[var(--brand-soft)]/70'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[var(--bg-well)] text-[var(--text-secondary)] mb-1.5">
                    {item.category}
                  </span>
                  <h5 className="text-sm font-semibold text-[var(--text-primary)]">
                    {item.name}
                  </h5>
                </div>
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-[var(--brand)] text-white'
                      : 'border border-[var(--border-strong)] text-transparent'
                  }`}
                >
                  <Check size={14} strokeWidth={2.5} />
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {item.spec}
              </p>
            </button>
          );
        })}
      </div>

      {/* Selected Summary Chips */}
      {selectedItems.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Your kit:</span>
          {selectedItems.map((item) => (
            <span
              key={item.id}
              className="px-3 py-1 rounded-full bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)] text-xs font-medium"
            >
              {item.name}
            </span>
          ))}
        </div>
      )}

      {/* Structured English Justification Composer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="island-justification"
              className="text-sm font-semibold text-[var(--text-primary)]"
            >
              Write your English justification
            </label>
            <span
              className={`font-mono-data text-xs font-semibold ${
                wordCount >= MIN_WORDS ? 'text-[var(--success)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {wordCount} / {MIN_WORDS}+ words
            </span>
          </div>

          <textarea
            id="island-justification"
            rows={7}
            value={justification}
            onChange={(e) => setJustification(e.target.value)}
            placeholder="First and foremost, I selected these four items to cover hydration, shelter, and rescue..."
            className="w-full p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] leading-relaxed resize-y"
          />

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              Vocabulary & academic connector prompts (click to insert):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ISLAND_WRITING_PROMPTS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => insertPrompt(p)}
                  className="px-3 py-1.5 rounded-xl bg-[var(--bg-well)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-fg)] text-xs font-medium text-[var(--text-secondary)] cursor-pointer text-left transition-colors"
                >
                  + {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Decision Rubric */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-[var(--bg-well)] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h5 className="text-sm font-semibold text-[var(--text-primary)]">
                Critical thinking rubric
              </h5>
              <span className="font-mono-data text-xs font-semibold text-[var(--brand-fg)]">
                {analysis.categoriesCovered} survival pillars
              </span>
            </div>

            <ul className="space-y-2">
              {analysis.checks.map((c, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm">
                  <CheckCircle2
                    size={16}
                    strokeWidth={2}
                    className={`shrink-0 mt-0.5 ${
                      c.ok ? 'text-[var(--success)]' : 'text-[var(--text-muted)] opacity-45'
                    }`}
                  />
                  <span className={c.ok ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'}>
                    {c.label}
                  </span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={handleEvaluate}
              className="w-full min-h-11 py-2.5 px-4 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              Evaluate survival justification
            </button>
          </div>

          {evaluated && (
            <div
              role="status"
              className={`rounded-2xl p-4 sm:p-5 space-y-1.5 animate-enter ${
                analysis.passed
                  ? 'bg-[var(--success-soft)] text-[var(--success-fg)]'
                  : 'bg-[var(--amber-soft)] text-[var(--amber-fg)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">
                  {analysis.passed
                    ? 'Persuasive B2 justification passed'
                    : 'Expand your reasoning to pass'}
                </span>
                <span className="font-mono-data font-bold">{analysis.score}%</span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {analysis.passed
                  ? `Well-balanced strategy spanning ${analysis.categoriesCovered} distinct survival pillars with clear B2 discourse connectors and trade-off reasoning.`
                  : 'Make sure you have exactly 4 items selected, 60+ words, explicit item names, logical connectors, and at least one conditional or advice modal.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
