import { useMemo, useState } from 'react';
import { Copy, Check, Download, Printer } from 'lucide-react';
import type {
  EvidenceClaim,
  ExperimentRecord,
  HypothesisRecord,
  MetacognitiveMetrics,
  ResearchProject,
} from '../types/research';
import { FIFTEEN_MECHANISMS } from '../data/mechanisms';
import { generateMarkdownReport, isExperimentExecuted } from '../utils/researchLogic';
import { confidenceTone, verdictTone } from './ScientificCharts';

interface ReportsViewProps {
  project: ResearchProject;
  evidence: EvidenceClaim[];
  hypotheses: HypothesisRecord[];
  experiments: ExperimentRecord[];
  metrics: MetacognitiveMetrics;
}

export function ReportsView({
  project,
  evidence,
  hypotheses,
  experiments,
  metrics,
}: ReportsViewProps) {
  const [copied, setCopied] = useState(false);

  const markdown = useMemo(
    () =>
      generateMarkdownReport({
        project,
        evidence,
        hypotheses,
        experiments,
        mechanisms: FIFTEEN_MECHANISMS,
        metrics,
      }),
    [project, evidence, hypotheses, experiments, metrics]
  );

  const latestInv = project.investigations[0];
  const linkedMechanisms = FIFTEEN_MECHANISMS.filter(
    (m) =>
      evidence.some((e) => e.mechanismId === m.id) ||
      hypotheses.some((h) => h.mechanismIds.includes(m.id))
  );
  const allRefs = Array.from(
    new Set(evidence.flatMap((e) => [...e.supportingReferences, ...e.contradictoryReferences]))
  );
  const proposedExperiments = experiments.filter((e) => !isExperimentExecuted(e));
  const executedExperiments = experiments.filter((e) => isExperimentExecuted(e));
  const machineSpecs = experiments.filter((e) => Boolean(e.machineSpec)).map((e) => e.machineSpec);

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900 dark:text-slate-50">
            Research Report Generator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Compiled 11-section scientific dossier with provenance, contradictory evidence,
            falsification protocols, and export controls.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadFile(
                `${project.id}-report.md`,
                markdown,
                'text/markdown;charset=utf-8'
              )
            }
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Markdown</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadFile(
                `${project.id}-artifact.json`,
                JSON.stringify({ project, evidence, hypotheses, experiments, metrics }, null, 2),
                'application/json'
              )
            }
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          {machineSpecs.length > 0 && (
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `${project.id}-specs-bundle-v2.json`,
                  JSON.stringify(
                    {
                      schemaVersion: 'crl-exp-spec-bundle/v2',
                      revision: project.revision ?? 'Revision 2',
                      proposedCount: proposedExperiments.length,
                      executedCount: executedExperiments.length,
                      specs: machineSpecs,
                    },
                    null,
                    2
                  ),
                  'application/json'
                )
              }
              className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Specs Bundle</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Printable 11-Section Scientific Report Document */}
      <article className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-10 max-w-4xl space-y-8 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <header className="pb-6 border-b border-slate-200 dark:border-slate-800 space-y-2">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Cognitive Research Lab · Formal Investigation Dossier
            {project.revision ? ` · ${project.revision}` : ''} · {project.updatedAt.slice(0, 10)}
            {project.isDemonstration ? ' · Demonstration Seed Data' : ''}
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-slate-900 dark:text-slate-50">
            {project.title}
          </h2>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Disciplines: {project.disciplines.join(' · ')}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 pt-2">
            Integrity notice: Untested hypotheses are never presented as verified scientific
            discoveries. Biological evidence confidence is evaluated separately from AI
            applicability. This report does not claim that AGI has been achieved.
          </p>
        </header>

        <section className="space-y-2">
          <h3 className="text-base font-serif font-semibold text-slate-900 dark:text-slate-100">
            1. Executive Summary
          </h3>
          <p>
            {latestInv?.executiveSummary ??
              `This report synthesizes ${evidence.length} scientific evidence claims, ${hypotheses.length} hypotheses, and ${experiments.length} controlled experimental designs for ${project.title}.`}
          </p>
        </section>

        {project.auditLog && project.auditLog.length > 0 && (
          <section className="space-y-3">
            <h3 className="text-base font-serif font-semibold text-slate-900 dark:text-slate-100">
              Audit & Correction Log ({project.auditLog.length} entries)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-3 font-medium">Category</th>
                    <th className="py-2 pr-3 font-medium">Previous State (Rev 1)</th>
                    <th className="py-2 pr-3 font-medium">Corrected State (Rev 2)</th>
                    <th className="py-2 font-medium">Verification Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {project.auditLog.map((entry) => (
                    <tr key={entry.id}>
                      <td className="py-2 pr-3 font-mono text-slate-800 dark:text-slate-200 whitespace-nowrap align-top">
                        {entry.category}
                      </td>
                      <td className="py-2 pr-3 text-slate-500 dark:text-slate-400 align-top">
                        {entry.previousState}
                      </td>
                      <td className="py-2 pr-3 text-slate-800 dark:text-slate-200 align-top">
                        {entry.correctedState}
                      </td>
                      <td className="py-2 font-mono text-[11px] text-slate-500 dark:text-slate-400 align-top">
                        {entry.verificationSource}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="space-y-2">
          <h3 className="text-base font-serif font-semibold text-slate-900 dark:text-slate-100">
            2. Research Question
          </h3>
          <p className="font-medium text-slate-900 dark:text-slate-100">{project.question}</p>
          <p className="text-slate-600 dark:text-slate-400">
            <span className="font-medium">Objective:</span> {project.objective}
          </p>
        </section>

        <section className="space-y-3">
          <h3 className="text-base font-serif font-semibold text-slate-900 dark:text-slate-100">
            3. Scientific Evidence ({evidence.length} claims)
          </h3>
          <div className="space-y-3 divide-y divide-slate-100 dark:divide-slate-800">
            {evidence.map((e) => (
              <div key={e.id} className="pt-3 first:pt-0">
                <div className="text-xs text-slate-500 font-mono">
                  {e.code} · {e.discipline} · {e.classification} · Bio: {e.biologicalConfidence} /
                  AI: {e.aiApplicabilityConfidence}
                </div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">{e.title}</div>
                <p className="text-xs mt-1">{e.observation}</p>
                <p className="text-xs text-slate-500 mt-0.5">Limitations: {e.limitations}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-serif font-semibold text-slate-900 dark:text-slate-100">
            4. Mechanistic Analysis
          </h3>
          <p>
            {latestInv?.stage2Mechanistic ??
              'Underlying mechanisms mapped across temporal and spatial scales.'}
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            {linkedMechanisms.map((m) => (
              <li key={m.id}>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {m.number}. {m.name} (Layer {m.layerId}):
                </span>{' '}
                {m.mathematicalProperties} ({m.temporalScale})
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-serif font-semibold text-slate-900 dark:text-slate-100">
            5. Interdisciplinary Connections
          </h3>
          {latestInv?.stage3Synthesis.length ? (
            <ul className="space-y-2 text-xs">
              {latestInv.stage3Synthesis.map((s) => (
                <li key={s.id} className="pb-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {s.sourceDiscipline} ↔ {s.targetDiscipline} ({s.strength}):
                  </span>{' '}
                  {s.sharedPrinciple} <span className="text-slate-500">Differences: {s.keyDifferences}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">No cross-disciplinary links recorded yet.</p>
          )}
        </section>

        <section className="space-y-3">
          <h3 className="text-base font-serif font-semibold text-slate-900 dark:text-slate-100">
            6. AI Hypotheses ({hypotheses.length})
          </h3>
          {hypotheses.map((h) => (
            <div key={h.id} className="pb-3 border-b border-slate-100 dark:border-slate-800 last:border-0">
              <div className="text-xs font-mono text-slate-500">
                {h.code} · {h.status} · Feasibility: {h.feasibility} ·{' '}
                <span className={confidenceTone(h.biologicalConfidence)}>
                  Bio {h.biologicalConfidence}
                </span>{' '}
                /{' '}
                <span className={confidenceTone(h.aiApplicabilityConfidence)}>
                  AI {h.aiApplicabilityConfidence}
                </span>
              </div>
              <div className="font-semibold text-slate-900 dark:text-slate-100">{h.title}</div>
              <p className="text-xs mt-1">{h.statement}</p>
              {(h.primaryMetric || h.successThreshold) && (
                <p className="text-xs font-mono text-slate-600 dark:text-slate-400 mt-1">
                  {h.primaryMetric ? `Metric: ${h.primaryMetric}` : ''}
                  {h.primaryMetric && h.successThreshold ? ' · ' : ''}
                  {h.successThreshold ? `Threshold: ${h.successThreshold}` : ''}
                  {h.linkedExperimentCodes?.length ? ` · Protocols: ${h.linkedExperimentCodes.join(', ')}` : ''}
                </p>
              )}
            </div>
          ))}
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-serif font-semibold text-slate-900 dark:text-slate-100">
            7. Supporting and Contradictory Evidence
          </h3>
          <ul className="space-y-2 text-xs">
            {hypotheses.map((h) => (
              <li key={h.id}>
                <span className="font-mono font-semibold">{h.code}:</span>{' '}
                <span>Supporting: {h.supportingNotes}</span>{' '}
                <span className="text-rose-700 dark:text-rose-400">
                  Contradictory: {h.contradictoryEvidence}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4">
          <h3 className="text-base font-serif font-semibold text-slate-900 dark:text-slate-100">
            8. Experimental Designs ({proposedExperiments.length} Proposed · {executedExperiments.length} Executed)
          </h3>

          <div className="space-y-3">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              8A. Proposed / Pre-Registered Protocols ({proposedExperiments.length})
            </h4>
            {proposedExperiments.map((exp) => (
              <div key={exp.id} className="pb-3 border-b border-slate-100 dark:border-slate-800 last:border-0 text-xs space-y-1">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  {exp.code}: {exp.title} ({exp.status})
                </div>
                <p>{exp.objective}</p>
                <p>
                  <span className="font-medium">Compute:</span> {exp.computeBudget} ·{' '}
                  <span className="font-medium">Stats:</span> {exp.statisticalPlan}
                </p>
                {exp.equivalenceTestPlan && (
                  <p className="text-blue-700 dark:text-sky-400">
                    <span className="font-medium">Equivalence (TOST):</span> {exp.equivalenceTestPlan}
                  </p>
                )}
                <p className="text-rose-700 dark:text-rose-400">
                  <span className="font-medium">Falsification:</span> {exp.falsificationCriteria}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              8B. Executed Experiments ({executedExperiments.length})
            </h4>
            {executedExperiments.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                None executed yet. No empirical benchmark outcomes have been fabricated.
              </p>
            ) : (
              executedExperiments.map((exp) => (
                <div key={exp.id} className="pb-2 border-b border-slate-100 dark:border-slate-800 last:border-0 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {exp.code}: {exp.title} ({exp.status})
                  </span>
                  {exp.observedOutcome && <p className="mt-0.5">{exp.observedOutcome}</p>}
                </div>
              ))
            )}
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-base font-serif font-semibold text-slate-900 dark:text-slate-100">
            9. Transparent Readiness & Confidence Assessments
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs tabular-nums py-2 border-y border-slate-100 dark:border-slate-800">
            <div>
              Verdict:{' '}
              <span className={`font-semibold ${verdictTone(metrics.verdict)}`}>
                {metrics.verdict}
              </span>
            </div>
            <div>Overall: {metrics.compositeReadiness}%</div>
            <div>Protocol (40%): {metrics.protocolReadiness}%</div>
            <div>Empirical (60%): {metrics.empiricalVerification}%</div>
          </div>
          <p className="text-xs">{metrics.rationale}</p>
          {metrics.breakdown && metrics.breakdown.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-1.5 pr-3 font-medium">Criterion</th>
                    <th className="py-1.5 pr-3 font-medium text-right">Weight</th>
                    <th className="py-1.5 pr-3 font-medium text-right">Raw Count</th>
                    <th className="py-1.5 pr-3 font-medium text-right">Score</th>
                    <th className="py-1.5 font-medium">Formula</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {metrics.breakdown.map((row) => (
                    <tr key={row.key}>
                      <td className="py-1.5 pr-3 font-sans text-slate-800 dark:text-slate-200">
                        {row.label}
                      </td>
                      <td className="py-1.5 pr-3 text-right">{Math.round(row.weight * 100)}%</td>
                      <td className="py-1.5 pr-3 text-right">
                        {row.numerator}/{row.denominator}
                      </td>
                      <td className="py-1.5 pr-3 text-right font-semibold">{row.score}%</td>
                      <td className="py-1.5 font-sans text-slate-500 dark:text-slate-400">
                        {row.formulaNote}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Formula: Overall Scientific Readiness = round(0.40 × Protocol Readiness + 0.60 × Empirical Verification). Unexecuted dossiers cannot exceed 40%.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-serif font-semibold text-slate-900 dark:text-slate-100">
            10. Research Roadmap
          </h3>
          <ol className="list-decimal pl-5 space-y-1 text-xs">
            {project.roadmap.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-serif font-semibold text-slate-900 dark:text-slate-100">
            11. References ({allRefs.length})
          </h3>
          <ol className="list-decimal pl-5 space-y-1 text-xs font-mono text-slate-600 dark:text-slate-400">
            {allRefs.map((ref) => (
              <li key={ref}>{ref}</li>
            ))}
          </ol>
        </section>
      </article>
    </div>
  );
}
