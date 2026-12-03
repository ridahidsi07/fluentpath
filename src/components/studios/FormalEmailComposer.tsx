import React, { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Eye, EyeOff, FileText, Mail, Sparkles } from 'lucide-react';
import { EMAIL_SCENARIOS } from '../../data/studioData';
import { useLearning } from '../../context/LearningContext';

interface FormalEmailComposerProps {
  initialScenarioId?: string;
  onComplete?: (passed: boolean) => void;
  compact?: boolean;
}

interface ChecklistCheck {
  id: string;
  label: string;
  passed: boolean;
  hint: string;
}

function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export const FormalEmailComposer: React.FC<FormalEmailComposerProps> = ({
  initialScenarioId,
  onComplete,
}) => {
  const { awardBonusXp } = useLearning();
  const [scenarioId, setScenarioId] = useState(
    initialScenarioId ?? EMAIL_SCENARIOS[0].id
  );
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [showModel, setShowModel] = useState(false);
  const [rubricRan, setRubricRan] = useState(false);
  const [submittedToUnit, setSubmittedToUnit] = useState(false);

  const scenario =
    EMAIL_SCENARIOS.find((s) => s.id === scenarioId) ?? EMAIL_SCENARIOS[0];

  const wordCount = useMemo(() => countWords(body), [body]);

  const checks: ChecklistCheck[] = useMemo(() => {
    const subjectWords = countWords(subject);
    const hasGreeting = /\b(dear|hello|good morning|good afternoon)\b/i.test(body);
    const hasIndefinite =
      /\b(everyone|everybody|anyone|anybody|nobody|no one|someone|somebody|anything|everything|nothing|something)\b/i.test(
        body
      );
    const hasAdviceModal = /\b(ought to|had better|'d better)\b/i.test(body);
    const hasClosing =
      /\b(sincerely|best regards|kind regards|warm regards|respectfully|yours faithfully|yours sincerely)\b/i.test(
        body
      );
    const meetsLength = wordCount >= scenario.minWords;

    return [
      {
        id: 'subject',
        label: 'Clear formal subject line (4+ words)',
        passed: subjectWords >= 4,
        hint: 'Summarize the topic concisely in 4 or more words.',
      },
      {
        id: 'greeting',
        label: 'Formal greeting ("Dear ...")',
        passed: hasGreeting,
        hint: 'Open with "Dear Colleagues," or "Dear Professor ...".',
      },
      {
        id: 'indefinite',
        label: 'Indefinite pronoun (everyone, anyone, nobody, anything)',
        passed: hasIndefinite,
        hint: 'Include at least one indefinite pronoun with a singular verb.',
      },
      {
        id: 'advice',
        label: 'Advice modal (ought to / had better)',
        passed: hasAdviceModal,
        hint: 'Use "ought to" for wise guidance or "had better" for urgent warnings.',
      },
      {
        id: 'closing',
        label: 'Professional closing ("Sincerely,", "Best regards,")',
        passed: hasClosing,
        hint: 'End with a formal sign-off and your name.',
      },
      {
        id: 'words',
        label: `Target length (${scenario.minWords}–${scenario.maxWords} words)`,
        passed: meetsLength,
        hint: `Write at least ${scenario.minWords} words for full B2 detail.`,
      },
    ];
  }, [subject, body, wordCount, scenario.minWords, scenario.maxWords]);

  const passedChecksCount = checks.filter((c) => c.passed).length;
  const rubricScore = Math.round((passedChecksCount / checks.length) * 100);
  const informalFlag = /\b(hey guys|later bro|u r|thx|lol|gonna|wanna|kinda)\b/i.test(
    `${subject} ${body}`
  );

  const insertPrompt = (snippet: string) => {
    setBody((prev) => (prev.trim() ? `${prev.trim()}\n\n${snippet}` : snippet));
  };

  const handleLoadModelIntoDraft = () => {
    setSubject(scenario.modelSubject);
    setBody(scenario.modelBody);
    setRubricRan(false);
  };

  const handleRunRubric = () => {
    setRubricRan(true);
    const passed = passedChecksCount >= 5 && !informalFlag;
    if (passed && !submittedToUnit) {
      setSubmittedToUnit(true);
      awardBonusXp(35, 'writing');
      onComplete?.(true);
    }
  };

  return (
    <div className="space-y-6 animate-enter">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-fg)]">
          <Mail size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Guided Formal Email Composer</span>
        </div>

        {/* Scenario Pills */}
        <div className="flex flex-wrap gap-1.5">
          {EMAIL_SCENARIOS.map((sc) => {
            const shortLabel =
              sc.id === 'digital-security-advisory'
                ? 'Digital Privacy & 2FA'
                : sc.id === 'course-extension-request'
                  ? 'Deadline Extension'
                  : 'Remote Netiquette';
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setScenarioId(sc.id);
                  setRubricRan(false);
                }}
                className={`h-8 px-3 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  sc.id === scenario.id
                    ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)]'
                    : 'bg-[var(--bg-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scenario Brief */}
      <div className="rounded-2xl bg-[var(--bg-well)] p-5 space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-base font-semibold text-[var(--text-primary)]">{scenario.title}</h4>
          <span className="text-xs font-mono-data text-[var(--text-muted)]">
            To: {scenario.recipient}
          </span>
        </div>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{scenario.context}</p>
        <p className="text-xs font-medium text-[var(--brand-fg)]">{scenario.goal}</p>
      </div>

      {/* Two-Column Composer + Live Structural Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="email-subject"
              className="block text-xs font-semibold text-[var(--text-secondary)]"
            >
              Subject line
            </label>
            <input
              id="email-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Action Required: Two-Factor Authentication and Privacy Guidelines"
              className="w-full h-11 px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="email-body"
                className="text-xs font-semibold text-[var(--text-secondary)]"
              >
                Email body
              </label>
              <span
                className={`font-mono-data text-xs font-semibold ${
                  wordCount >= scenario.minWords
                    ? 'text-[var(--success)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {wordCount} / {scenario.minWords}+ words
              </span>
            </div>
            <textarea
              id="email-body"
              rows={9}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Dear Colleagues,&#10;&#10;I am writing to inform everyone about..."
              className="w-full p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] leading-relaxed resize-y"
            />
          </div>

          {/* Clickable Phrase Starters */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              Click to insert B2 phrase prompts:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {scenario.suggestedPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => insertPrompt(prompt)}
                  className="px-3 py-1.5 rounded-xl bg-[var(--bg-well)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand-fg)] text-xs font-medium text-[var(--text-secondary)] cursor-pointer transition-colors text-left"
                >
                  + {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Structural Checklist Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-[var(--bg-well)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h5 className="text-sm font-semibold text-[var(--text-primary)]">
                Live structural checklist
              </h5>
              <span className="font-mono-data text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--bg-surface)] text-[var(--brand-fg)]">
                {passedChecksCount}/{checks.length}
              </span>
            </div>

            <ul className="space-y-2.5">
              {checks.map((item) => (
                <li key={item.id} className="flex items-start gap-2.5 text-xs sm:text-sm">
                  {item.passed ? (
                    <CheckCircle2
                      size={17}
                      strokeWidth={2}
                      className="text-[var(--success)] shrink-0 mt-0.5"
                    />
                  ) : (
                    <Circle
                      size={17}
                      strokeWidth={1.75}
                      className="text-[var(--text-muted)] shrink-0 mt-0.5"
                    />
                  )}
                  <div>
                    <p
                      className={`font-medium ${
                        item.passed ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {item.label}
                    </p>
                    {!item.passed && (
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">{item.hint}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            {informalFlag && (
              <div className="rounded-xl bg-[var(--error-soft)] text-[var(--error-fg)] p-3 text-xs font-medium">
                Register warning: Informal slang detected (e.g. "hey guys", "gonna", "bro"). Replace with formal vocabulary.
              </div>
            )}

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={handleRunRubric}
                className="h-11 px-5 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold cursor-pointer transition-colors inline-flex items-center justify-center gap-2"
              >
                <FileText size={16} strokeWidth={1.75} />
                Run automated rubric check
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowModel((m) => !m)}
                  className="flex-1 h-10 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  {showModel ? <EyeOff size={14} /> : <Eye size={14} />}
                  {showModel ? 'Hide model' : 'Inspect model'}
                </button>
                <button
                  type="button"
                  onClick={handleLoadModelIntoDraft}
                  className="flex-1 h-10 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--brand-fg)] hover:bg-[var(--brand-soft)] cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={14} />
                  Load sample draft
                </button>
              </div>
            </div>
          </div>

          {/* Automated Rubric Feedback */}
          {rubricRan && (
            <div
              role="status"
              className={`rounded-2xl p-5 space-y-2 animate-enter ${
                passedChecksCount >= 5 && !informalFlag
                  ? 'bg-[var(--success-soft)] text-[var(--success-fg)]'
                  : 'bg-[var(--amber-soft)] text-[var(--amber-fg)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">
                  {passedChecksCount >= 5 && !informalFlag
                    ? 'B2 Formal Writing Rubric Passed'
                    : 'Revision recommended before sending'}
                </span>
                <span className="font-mono-data font-bold text-base">{rubricScore}%</span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {passedChecksCount >= 5 && !informalFlag
                  ? 'Strong structural discipline: clear subject, formal register, indefinite pronoun precision, and well-calibrated advice modals.'
                  : `Complete at least 5 of 6 checklist criteria without informal slang to pass. Missing: ${checks
                      .filter((c) => !c.passed)
                      .map((c) => c.label.split('(')[0].trim())
                      .join(', ')}.`}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Model Reference Drawer */}
      {showModel && (
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-5 space-y-2.5 animate-enter">
          <p className="text-xs font-semibold text-[var(--brand-fg)]">
            B2+ Reference Model Email
          </p>
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Subject: {scenario.modelSubject}
          </p>
          <pre className="whitespace-pre-wrap font-sans text-sm text-[var(--text-secondary)] leading-relaxed">
            {scenario.modelBody}
          </pre>
        </div>
      )}
    </div>
  );
};
