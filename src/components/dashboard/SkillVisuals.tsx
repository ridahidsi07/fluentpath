import React, { useId, useState } from 'react';
import { STAGES } from '../../data/curriculum';
import type { DailyActivityEntry, SkillKey, UnitProgress } from '../../types/curriculum';

const SKILL_META: Array<{ key: SkillKey; label: string; color: string }> = [
  { key: 'listening', label: 'Listening', color: '#4F46E5' },
  { key: 'speaking', label: 'Speaking', color: '#0EA5E9' },
  { key: 'reading', label: 'Reading', color: '#10B981' },
  { key: 'writing', label: 'Writing', color: '#F59E0B' },
  { key: 'grammar', label: 'Grammar', color: '#EC4899' },
  { key: 'vocabulary', label: 'Vocabulary', color: '#6366F1' },
];

/* ==========================================================================
   1. 6-Skill Mastery Card (Toggle between Hexagonal Radar & Hatched Bars)
   ========================================================================== */
export const SkillMasteryCard: React.FC<{
  skillScores: Record<SkillKey, number>;
}> = ({ skillScores }) => {
  const [view, setView] = useState<'bars' | 'radar'>('bars');
  const patternPrefix = useId().replace(/:/g, '');

  const avgScore = Math.round(
    SKILL_META.reduce((sum, s) => sum + (skillScores[s.key] ?? 0), 0) / SKILL_META.length
  );

  // Hexagonal Radar geometry
  const cx = 130;
  const cy = 112;
  const radius = 74;

  const getPoint = (index: number, ratio: number) => {
    const angle = (Math.PI * 2 * index) / SKILL_META.length - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
    };
  };

  const dataPolygon = SKILL_META.map((s, idx) => {
    const val = Math.max(8, Math.min(100, skillScores[s.key] ?? 10)) / 100;
    const pt = getPoint(idx, val);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  return (
    <div className="bento-card p-6 flex flex-col justify-between gap-4 min-w-0 overflow-hidden">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">
            6-Skill Mastery
          </h3>

          <div
            className="inline-flex items-center p-0.5 rounded-full bg-[var(--bg-well)] shrink-0"
            role="group"
            aria-label="Mastery view toggle"
          >
            <button
              type="button"
              onClick={() => setView('bars')}
              className={`h-7 px-2.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                view === 'bars'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Bars
            </button>
            <button
              type="button"
              onClick={() => setView('radar')}
              className={`h-7 px-2.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                view === 'radar'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Radar
            </button>
          </div>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
            {avgScore}%
          </span>
          <span className="text-xs text-[var(--text-muted)]">Average mastery</span>
        </div>
      </div>

      {view === 'bars' ? (
        <div className="space-y-3 pt-1">
          {SKILL_META.map((skill, idx) => {
            const pct = Math.max(0, Math.min(100, skillScores[skill.key] ?? 0));
            const patId = `${patternPrefix}-hatch-${idx}`;
            return (
              <div key={skill.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-medium text-[var(--text-secondary)]">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: skill.color }}
                    />
                    {skill.label}
                  </span>
                  <span className="font-mono-data font-semibold text-[var(--text-primary)]">
                    {pct}%
                  </span>
                </div>
                <svg
                  className="w-full h-2.5 rounded-full overflow-hidden block"
                  viewBox="0 0 200 10"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <pattern
                      id={patId}
                      width="6"
                      height="6"
                      patternUnits="userSpaceOnUse"
                      patternTransform="rotate(35)"
                    >
                      <rect width="6" height="6" fill={skill.color} />
                      <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="6"
                        stroke="rgba(255,255,255,0.32)"
                        strokeWidth="2.2"
                      />
                    </pattern>
                  </defs>
                  <rect width="200" height="10" rx="5" fill="var(--bg-well)" />
                  <rect
                    width={Math.max(8, pct * 2)}
                    height="10"
                    rx="5"
                    fill={`url(#${patId})`}
                  />
                </svg>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center justify-center py-1">
          <svg
            viewBox="0 0 260 226"
            className="w-full max-w-[260px] h-auto"
            role="img"
            aria-label={`6-skill radar chart averaging ${avgScore}%`}
          >
            {[0.25, 0.5, 0.75, 1].map((ring) => (
              <polygon
                key={ring}
                points={SKILL_META.map((_, idx) => {
                  const pt = getPoint(idx, ring);
                  return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                }).join(' ')}
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="1"
              />
            ))}
            {SKILL_META.map((_, idx) => {
              const outer = getPoint(idx, 1);
              return (
                <line
                  key={idx}
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="var(--border-subtle)"
                  strokeWidth="1"
                />
              );
            })}
            <polygon
              points={dataPolygon}
              fill="rgba(79, 70, 229, 0.22)"
              stroke="var(--brand)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {SKILL_META.map((s, idx) => {
              const val = Math.max(8, Math.min(100, skillScores[s.key] ?? 10)) / 100;
              const pt = getPoint(idx, val);
              const lblPt = getPoint(idx, 1.24);
              return (
                <g key={s.key}>
                  <circle cx={pt.x} cy={pt.y} r="3.5" fill="var(--brand)" />
                  <text
                    x={lblPt.x}
                    y={lblPt.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-[var(--text-secondary)] text-[10px] font-medium"
                  >
                    {s.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   2. CEFR Stage Status Card (Segmented Ring + Hatched Stage Bars)
   ========================================================================== */
export const CefrDonutCard: React.FC<{
  unitProgress: Record<string, UnitProgress>;
}> = ({ unitProgress }) => {
  const patternPrefix = useId().replace(/:/g, '');
  const totalUnits = STAGES.reduce((acc, st) => acc + st.units.length, 0);
  const completedTotal = STAGES.reduce(
    (acc, st) => acc + st.units.filter((u) => unitProgress[u.id]?.completed).length,
    0
  );

  const stageStats = STAGES.map((stage) => {
    const done = stage.units.filter((u) => unitProgress[u.id]?.completed).length;
    return {
      level: stage.level,
      label: `${stage.level} · ${stage.title.split('&')[0].trim()}`,
      done,
      total: stage.units.length,
      color: stage.accentColor,
    };
  });

  // 4-segment ring geometry (radius 54, circumference 339.29)
  const r = 52;
  const circ = 2 * Math.PI * r;
  const gap = 10;
  const segLen = (circ - gap * 4) / 4;

  return (
    <div className="bento-card p-6 flex flex-col justify-between gap-4 min-w-0 overflow-hidden">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">
          CEFR Curriculum Status
        </h3>
        <span className="font-mono-data text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--bg-well)] text-[var(--text-secondary)] shrink-0">
          {Math.round((completedTotal / totalUnits) * 100)}%
        </span>
      </div>

      {/* Multi-Stage Segmented Ring */}
      <div className="flex items-center justify-center py-1">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg viewBox="0 0 132 132" className="w-full h-full -rotate-90" aria-hidden="true">
            {stageStats.map((st, idx) => {
              const offset = -(idx * (segLen + gap));
              const filled = (st.done / st.total) * segLen;
              return (
                <g key={st.level}>
                  <circle
                    cx="66"
                    cy="66"
                    r={r}
                    fill="none"
                    stroke="var(--bg-well)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={`${segLen} ${circ - segLen}`}
                    strokeDashoffset={offset}
                  />
                  {filled > 0 && (
                    <circle
                      cx="66"
                      cy="66"
                      r={r}
                      fill="none"
                      stroke={st.color}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${filled} ${circ - filled}`}
                      strokeDashoffset={offset}
                    />
                  )}
                </g>
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-bold tabular-nums text-[var(--text-primary)] leading-none">
              {completedTotal}/{totalUnits}
            </span>
            <span className="text-[11px] font-medium text-[var(--text-muted)] mt-1">
              units mastered
            </span>
          </div>
        </div>
      </div>

      {/* 4 Stage Rows with Hatched Progress Bars */}
      <div className="space-y-2.5">
        {stageStats.map((st, idx) => {
          const pct = Math.round((st.done / st.total) * 100);
          const patId = `${patternPrefix}-cefr-${idx}`;
          return (
            <div key={st.level} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-secondary)] truncate pr-2">
                  {st.label}
                </span>
                <span className="font-mono-data font-semibold text-[var(--text-primary)] shrink-0">
                  {st.done}/{st.total}
                </span>
              </div>
              <svg
                className="w-full h-2 rounded-full overflow-hidden block"
                viewBox="0 0 200 8"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <pattern
                    id={patId}
                    width="5"
                    height="5"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(35)"
                  >
                    <rect width="5" height="5" fill={st.color} />
                    <line
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="5"
                      stroke="rgba(255,255,255,0.35)"
                      strokeWidth="2"
                    />
                  </pattern>
                </defs>
                <rect width="200" height="8" rx="4" fill="var(--bg-well)" />
                {pct > 0 && (
                  <rect width={pct * 2} height="8" rx="4" fill={`url(#${patId})`} />
                )}
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==========================================================================
   3. Daily XP Goal Ring & 7-Day Activity Curve (Inspired by Productivity Trend)
   ========================================================================== */
export const StudyTrendCard: React.FC<{
  dailyActivity: DailyActivityEntry[];
  todayXp: number;
  dailyXpGoal: number;
  totalXp: number;
  clearedMistakes: number;
}> = ({ dailyActivity, todayXp, dailyXpGoal, totalXp, clearedMistakes }) => {
  const goalPct = Math.min(100, Math.round((todayXp / Math.max(1, dailyXpGoal)) * 100));
  const ringR = 16;
  const ringCirc = 2 * Math.PI * ringR;
  const ringDash = (goalPct / 100) * ringCirc;

  const days = dailyActivity.slice(-7);
  const maxXp = Math.max(dailyXpGoal, ...days.map((d) => d.xp), 40);

  const chartW = 260;
  const chartH = 92;
  const padX = 16;
  const padY = 14;

  const points = days.map((d, i) => {
    const x =
      days.length > 1
        ? padX + (i / (days.length - 1)) * (chartW - padX * 2)
        : chartW / 2;
    const y = chartH - padY - (d.xp / maxXp) * (chartH - padY * 2);
    return { x, y, xp: d.xp, date: d.date };
  });

  // Build smooth SVG path
  const linePath = points
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      const prev = points[i - 1];
      const midX = ((prev.x + pt.x) / 2).toFixed(1);
      return `C ${midX} ${prev.y.toFixed(1)}, ${midX} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${chartH} L ${points[0].x.toFixed(1)} ${chartH} Z`
      : '';

  const dayShortLabel = (iso: string) => {
    const parts = iso.split('-').map(Number);
    const dt = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
    return dt.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2);
  };

  return (
    <div className="bento-card p-6 flex flex-col justify-between gap-4 min-w-0 overflow-hidden">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Daily XP & 7-Day Pace
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Goal: {todayXp} / {dailyXpGoal} XP today
          </p>
        </div>

        {/* Daily XP Goal Ring */}
        <div
          className="relative w-11 h-11 flex items-center justify-center shrink-0"
          title={`Daily XP goal: ${goalPct}%`}
        >
          <svg viewBox="0 0 40 40" className="w-full h-full -rotate-90" aria-hidden="true">
            <circle
              cx="20"
              cy="20"
              r={ringR}
              fill="none"
              stroke="var(--bg-well)"
              strokeWidth="4"
            />
            <circle
              cx="20"
              cy="20"
              r={ringR}
              fill="none"
              stroke={goalPct >= 100 ? 'var(--success)' : 'var(--brand)'}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${ringDash} ${ringCirc}`}
            />
          </svg>
          <span className="absolute font-mono-data text-[10px] font-bold text-[var(--text-primary)]">
            {goalPct}%
          </span>
        </div>
      </div>

      {/* Inset Chart Well (matching Cognify Productivity Trend card) */}
      <div className="rounded-2xl bg-[var(--bg-well)] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--pill-active-bg)] text-[var(--pill-active-fg)] text-[11px] font-semibold tabular-nums">
            <span className="w-1.5 h-1.5 rounded-full bg-[#818CF8]" />
            {todayXp} XP today
          </span>
          <span className="text-[11px] font-medium text-[var(--text-muted)]">
            Target {dailyXpGoal} XP
          </span>
        </div>

        <svg
          viewBox={`0 0 ${chartW} ${chartH}`}
          className="w-full h-24 overflow-visible"
          role="img"
          aria-label="7-day XP activity line chart"
        >
          {/* Reference Goal Dashed Line */}
          <line
            x1={padX}
            y1={chartH - padY - (dailyXpGoal / maxXp) * (chartH - padY * 2)}
            x2={chartW - padX}
            y2={chartH - padY - (dailyXpGoal / maxXp) * (chartH - padY * 2)}
            stroke="var(--border-strong)"
            strokeDasharray="3 4"
            strokeWidth="1"
          />
          {areaPath && (
            <path d={areaPath} fill="rgba(79, 70, 229, 0.1)" />
          )}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="var(--brand)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}
          {points.map((pt, i) => {
            const isToday = i === points.length - 1;
            return (
              <circle
                key={pt.date}
                cx={pt.x}
                cy={pt.y}
                r={isToday ? 4.5 : 2.5}
                fill={isToday ? 'var(--brand)' : 'var(--bg-surface)'}
                stroke="var(--brand)"
                strokeWidth="2"
              />
            );
          })}
        </svg>

        <div className="grid grid-cols-7 gap-0.5 text-center">
          {days.map((d, idx) => {
            const isToday = idx === days.length - 1;
            return (
              <span
                key={d.date}
                className={`text-[10px] py-0.5 rounded-full truncate ${
                  isToday
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold border border-[var(--border-strong)]'
                    : 'text-[var(--text-muted)] font-medium'
                }`}
              >
                {dayShortLabel(d.date)}
              </span>
            );
          })}
        </div>
      </div>

      {/* Bottom Tabular Totals */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <div>
          <p className="text-xs text-[var(--text-muted)]">Total lifetime XP</p>
          <p className="text-xl font-semibold tabular-nums text-[var(--text-primary)] mt-0.5">
            {totalXp.toLocaleString()} XP
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--text-muted)]">Mistakes cleared</p>
          <p className="text-xl font-semibold tabular-nums text-[var(--success)] mt-0.5">
            {clearedMistakes}
          </p>
        </div>
      </div>
    </div>
  );
};
