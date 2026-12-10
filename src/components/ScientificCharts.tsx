import type { ConfidenceLevel, EvidenceClaim, MetacognitiveMetrics } from '../types/research';

export function confidenceTone(level: ConfidenceLevel): string {
  switch (level) {
    case 'High':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'Moderate':
      return 'text-blue-700 dark:text-blue-400';
    case 'Low':
      return 'text-amber-700 dark:text-amber-400';
    case 'Speculative':
      return 'text-rose-700 dark:text-rose-400';
  }
}

export function verdictTone(verdict: MetacognitiveMetrics['verdict']): string {
  switch (verdict) {
    case 'Proceed':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'Ready for Pilot Execution':
      return 'text-sky-700 dark:text-sky-400';
    case 'Gather More Evidence':
      return 'text-blue-700 dark:text-blue-400';
    case 'Revise Speculation':
      return 'text-amber-700 dark:text-amber-400';
    case 'Abstain':
      return 'text-rose-700 dark:text-rose-400';
  }
}

interface RadarProps {
  metrics: MetacognitiveMetrics;
}

export function MetacognitiveRadarChart({ metrics }: RadarProps) {
  const axes = [
    { label: 'Evidence', value: metrics.evidenceSufficiency },
    { label: 'Contradictions', value: metrics.contradictionCoverage },
    { label: 'Speculation', value: metrics.speculationControl },
    { label: 'Falsifiability', value: metrics.falsifiabilityCoverage },
    { label: 'Memory Gate', value: metrics.memoryVerificationRate },
    { label: 'Compute Plan', value: metrics.computeJustification },
  ];

  const viewW = 430;
  const viewH = 260;
  const cx = viewW / 2;
  const cy = viewH / 2;
  const maxR = 70;
  const levels = [0.25, 0.5, 0.75, 1];

  const pointAt = (index: number, ratio: number) => {
    const angle = (Math.PI * 2 * index) / axes.length - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
      angle,
    };
  };

  const dataPoints = axes
    .map((a, i) => {
      const p = pointAt(i, Math.max(0.05, a.value / 100));
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${viewW} ${viewH}`}
      className="w-full max-w-[430px] h-auto mx-auto"
      role="img"
      aria-label="Metacognitive controller 6-axis readiness chart"
    >
      {levels.map((lv) => {
        const pts = axes
          .map((_, i) => {
            const p = pointAt(i, lv);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return (
          <polygon
            key={lv}
            points={pts}
            fill="none"
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth={1}
          />
        );
      })}

      {axes.map((axis, i) => {
        const outer = pointAt(i, 1);
        const labelPt = pointAt(i, 1.24);
        const cos = Math.cos(outer.angle);
        const anchor = Math.abs(cos) < 0.15 ? 'middle' : cos > 0 ? 'start' : 'end';
        const dx = Math.abs(cos) < 0.15 ? 0 : cos > 0 ? 4 : -4;
        return (
          <g key={axis.label}>
            <line
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeWidth={1}
            />
            <text
              x={labelPt.x + dx}
              y={labelPt.y}
              textAnchor={anchor}
              dominantBaseline="middle"
              className="fill-slate-600 dark:fill-slate-400 text-[10px] font-mono"
            >
              {axis.label} {axis.value}%
            </text>
          </g>
        );
      })}

      <polygon
        points={dataPoints}
        className="fill-blue-600/15 stroke-blue-600 dark:fill-sky-400/15 dark:stroke-sky-400"
        strokeWidth={1.75}
      />

      {axes.map((axis, i) => {
        const p = pointAt(i, Math.max(0.05, axis.value / 100));
        return (
          <circle
            key={axis.label}
            cx={p.x}
            cy={p.y}
            r={3}
            className="fill-blue-700 dark:fill-sky-300"
          />
        );
      })}
    </svg>
  );
}

interface ConfidenceMatrixProps {
  claims: EvidenceClaim[];
}

const LEVELS: ConfidenceLevel[] = ['Speculative', 'Low', 'Moderate', 'High'];

export function ConfidenceMatrixChart({ claims }: ConfidenceMatrixProps) {
  const counts = new Map<string, EvidenceClaim[]>();
  for (const c of claims) {
    const key = `${c.biologicalConfidence}__${c.aiApplicabilityConfidence}`;
    const list = counts.get(key) || [];
    list.push(c);
    counts.set(key, list);
  }

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[340px]">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
          <span>Rows: Biological evidence confidence</span>
          <span>Columns: AI applicability confidence</span>
        </div>
        <div className="grid grid-cols-5 border-t border-l border-slate-200 dark:border-slate-800 text-xs">
          <div className="p-2 border-r border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 font-mono text-slate-500 dark:text-slate-400">
            Bio \ AI
          </div>
          {LEVELS.map((aiLv) => (
            <div
              key={aiLv}
              className="p-2 border-r border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 font-medium text-slate-700 dark:text-slate-300 text-center"
            >
              {aiLv}
            </div>
          ))}

          {[...LEVELS].reverse().map((bioLv) => (
            <div key={bioLv} className="contents">
              <div className="p-2 border-r border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 font-medium text-slate-700 dark:text-slate-300">
                {bioLv}
              </div>
              {LEVELS.map((aiLv) => {
                const matched = counts.get(`${bioLv}__${aiLv}`) || [];
                const intensity =
                  matched.length === 0
                    ? 'bg-white dark:bg-[#111827]'
                    : matched.length === 1
                    ? 'bg-blue-50 dark:bg-blue-950/50'
                    : 'bg-blue-100 dark:bg-blue-900/60';
                return (
                  <div
                    key={`${bioLv}-${aiLv}`}
                    className={`p-2 border-r border-b border-slate-200 dark:border-slate-800 min-h-[48px] flex flex-col justify-center items-center ${intensity}`}
                    title={matched.map((m) => `${m.code}: ${m.title}`).join('\n')}
                  >
                    <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {matched.length}
                    </span>
                    {matched.length > 0 && (
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate max-w-full">
                        {matched.map((m) => m.code).join(', ')}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
