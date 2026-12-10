import { useState, type FormEvent } from 'react';
import { Plus, RefreshCw, Table as TableIcon, LayoutList, Download, Code2 } from 'lucide-react';
import type { ExperimentRecord, ExperimentStatus, HypothesisRecord } from '../types/research';
import { isExperimentExecuted } from '../utils/researchLogic';

interface ExperimentsViewProps {
  projectId: string;
  experiments: ExperimentRecord[];
  hypotheses: HypothesisRecord[];
  preselectedHypothesisId: string | null;
  showDemoBadges: boolean;
  onClearPreselected: () => void;
  onCreateExperiment: (payload: Partial<ExperimentRecord>) => Promise<void>;
  onUpdateExperiment: (
    id: string,
    payload: { status?: ExperimentStatus; observedOutcome?: string }
  ) => Promise<void>;
  onGenerateAiExperiment: (payload: {
    hypothesisId: string;
    constraints: string;
  }) => Promise<void>;
}

const EXP_STATUSES: ExperimentStatus[] = [
  'Designed',
  'Simulated',
  'In Progress',
  'Completed',
  'Negative Result',
  'Falsified',
];

export function ExperimentsView({
  projectId,
  experiments,
  hypotheses,
  preselectedHypothesisId,
  showDemoBadges,
  onClearPreselected,
  onCreateExperiment,
  onUpdateExperiment,
  onGenerateAiExperiment,
}: ExperimentsViewProps) {
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [showAddForm, setShowAddForm] = useState(Boolean(preselectedHypothesisId));
  const [openSpecId, setOpenSpecId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [hypothesisId, setHypothesisId] = useState(
    preselectedHypothesisId || hypotheses[0]?.id || ''
  );
  const [objective, setObjective] = useState('');
  const [ivText, setIvText] = useState('');
  const [dvText, setDvText] = useState('');
  const [baselinesText, setBaselinesText] = useState('');
  const [ablationsText, setAblationsText] = useState('');
  const [controlsText, setControlsText] = useState('');
  const [computeBudget, setComputeBudget] = useState('');
  const [statisticalPlan, setStatisticalPlan] = useState('');
  const [falsificationCriteria, setFalsificationCriteria] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [aiHypId, setAiHypId] = useState(preselectedHypothesisId || hypotheses[0]?.id || '');
  const [aiConstraints, setAiConstraints] = useState('');
  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const splitLines = (s: string) =>
    s
      .split('\n')
      .map((x) => x.trim())
      .filter(Boolean);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (title.trim().length < 6) {
      setFormError('Experiment title must be at least 6 characters.');
      return;
    }
    if (falsificationCriteria.trim().length < 15) {
      setFormError('Specify concrete falsification criteria (at least 15 characters).');
      return;
    }
    setSaving(true);
    try {
      await onCreateExperiment({
        projectId,
        hypothesisId,
        title: title.trim(),
        objective: objective.trim(),
        independentVariables: splitLines(ivText),
        dependentVariables: splitLines(dvText),
        controlGroups: splitLines(controlsText),
        baselineModels: splitLines(baselinesText),
        ablationStudies: splitLines(ablationsText),
        evaluationMetrics: splitLines(dvText),
        computeBudget: computeBudget.trim(),
        statisticalPlan: statisticalPlan.trim(),
        falsificationCriteria: falsificationCriteria.trim(),
      });
      setTitle('');
      setObjective('');
      setIvText('');
      setDvText('');
      setBaselinesText('');
      setAblationsText('');
      setControlsText('');
      setComputeBudget('');
      setStatisticalPlan('');
      setFalsificationCriteria('');
      onClearPreselected();
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create experiment.');
    } finally {
      setSaving(false);
    }
  };

  const handleAiGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setAiError(null);
    if (!aiHypId) {
      setAiError('Select a hypothesis first.');
      return;
    }
    setGeneratingAi(true);
    try {
      await onGenerateAiExperiment({ hypothesisId: aiHypId, constraints: aiConstraints.trim() });
      setAiConstraints('');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Could not generate experiment.');
    } finally {
      setGeneratingAi(false);
    }
  };

  const hypLabel = (exp: ExperimentRecord) => {
    const ids = exp.linkedHypothesisIds?.length ? exp.linkedHypothesisIds : [exp.hypothesisId];
    const labels = ids
      .map((id) => hypotheses.find((x) => x.id === id))
      .filter((h): h is HypothesisRecord => Boolean(h));
    if (labels.length === 0) return 'Unlinked';
    if (labels.length === 1) return `${labels[0].code}: ${labels[0].title}`;
    return `${labels.map((h) => h.code).join(' + ')} (Integrated)`;
  };

  const downloadJson = (filename: string, data: unknown) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const specsWithBundle = experiments
    .filter((e) => Boolean(e.machineSpec))
    .map((e) => e.machineSpec);

  const proposedExperiments = experiments.filter((e) => !isExperimentExecuted(e));
  const executedExperiments = experiments.filter((e) => isExperimentExecuted(e));

  const statusTone = (status: ExperimentStatus) => {
    if (status === 'Completed') return 'text-emerald-700 dark:text-emerald-400';
    if (status === 'Falsified' || status === 'Negative Result')
      return 'text-rose-700 dark:text-rose-400';
    if (status === 'In Progress') return 'text-blue-700 dark:text-sky-400';
    return 'text-slate-600 dark:text-slate-400';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900 dark:text-slate-50">
            Experimental Research Laboratory
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Controlled, reproducible protocols engineered to falsify hypotheses under matched
            compute budgets. Negative results are preserved permanently.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {specsWithBundle.length > 0 && (
            <button
              type="button"
              onClick={() =>
                downloadJson(`${projectId}-crl-exp-specs-v2.json`, {
                  schemaVersion: 'crl-exp-spec-bundle/v2',
                  exportedAt: new Date().toISOString(),
                  proposedCount: proposedExperiments.length,
                  executedCount: executedExperiments.length,
                  specs: specsWithBundle,
                })
              }
              className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export All Specs ({specsWithBundle.length})</span>
            </button>
          )}
          <div className="flex items-center p-0.5 bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-md">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-label="Detailed protocol view"
              className={`p-1.5 rounded ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-[#1F2937] text-slate-900 dark:text-slate-50'
                  : 'text-slate-500'
              }`}
            >
              <LayoutList className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Comparison table view"
              className={`p-1.5 rounded ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-[#1F2937] text-slate-900 dark:text-slate-50'
                  : 'text-slate-500'
              }`}
            >
              <TableIcon className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-sm font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Experiment</span>
          </button>
        </div>
      </div>

      {/* Execution Phase Summary Line */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
        <div>
          Proposed / Pre-Registered: <span className="font-semibold text-slate-900 dark:text-slate-100">{proposedExperiments.length}</span>
          <span className="mx-2" aria-hidden="true">·</span>
          Executed: <span className="font-semibold text-amber-700 dark:text-amber-400">{executedExperiments.length}</span>
          <span className="mx-2" aria-hidden="true">·</span>
          Machine Specs (v2): <span className="font-semibold text-slate-900 dark:text-slate-100">{specsWithBundle.length}</span>
        </div>
        <span className="font-sans text-slate-500 dark:text-slate-400">
          Proposed protocols are strictly separated from executed empirical runs. No outcomes are fabricated.
        </span>
      </div>

      {/* Gemini Experiment Protocol Generator */}
      <form
        onSubmit={handleAiGenerate}
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-col lg:flex-row gap-3"
      >
        <select
          aria-label="Select hypothesis for experiment design"
          value={aiHypId}
          onChange={(e) => setAiHypId(e.target.value)}
          className="h-9 px-3 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 lg:w-72"
        >
          <option value="">Select target hypothesis...</option>
          {hypotheses.map((h) => (
            <option key={h.id} value={h.id}>
              {h.code}: {h.title}
            </option>
          ))}
        </select>
        <input
          type="text"
          aria-label="Experiment design constraints"
          value={aiConstraints}
          onChange={(e) => setAiConstraints(e.target.value)}
          placeholder="Optional constraints (e.g., max 16 GPU-hours, 10 seeds, matched FLOPs)..."
          className="flex-1 h-9 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
        />
        <button
          type="submit"
          disabled={generatingAi}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 text-xs font-medium rounded-md border border-blue-700 text-blue-700 dark:border-sky-400 dark:text-sky-400 hover:bg-blue-50 dark:hover:bg-sky-950/40 disabled:opacity-50 whitespace-nowrap"
        >
          {generatingAi && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
          <span>{generatingAi ? 'Designing...' : 'Design via Gemini'}</span>
        </button>
      </form>
      {aiError && (
        <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">
          {aiError}
        </p>
      )}

      {/* Manual Experiment Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Pre-Register Controlled Experiment
          </h2>
          {formError && (
            <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="exp-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Experiment Title
              </label>
              <input
                id="exp-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="exp-hyp" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Target Hypothesis
              </label>
              <select
                id="exp-hyp"
                value={hypothesisId}
                onChange={(e) => setHypothesisId(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                <option value="">None</option>
                {hypotheses.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.code}: {h.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="exp-obj" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Objective
            </label>
            <input
              id="exp-obj"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="exp-iv" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Independent Variables (1 per line)
              </label>
              <textarea
                id="exp-iv"
                rows={3}
                value={ivText}
                onChange={(e) => setIvText(e.target.value)}
                className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="exp-dv" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Dependent Variables / Metrics
              </label>
              <textarea
                id="exp-dv"
                rows={3}
                value={dvText}
                onChange={(e) => setDvText(e.target.value)}
                className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="exp-ctrl" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Control Groups
              </label>
              <textarea
                id="exp-ctrl"
                rows={3}
                value={controlsText}
                onChange={(e) => setControlsText(e.target.value)}
                className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="exp-base" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Baseline Models (1 per line)
              </label>
              <textarea
                id="exp-base"
                rows={2}
                value={baselinesText}
                onChange={(e) => setBaselinesText(e.target.value)}
                className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="exp-abl" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Ablation Studies (1 per line)
              </label>
              <textarea
                id="exp-abl"
                rows={2}
                value={ablationsText}
                onChange={(e) => setAblationsText(e.target.value)}
                className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="exp-budget" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Compute Budget
              </label>
              <input
                id="exp-budget"
                value={computeBudget}
                onChange={(e) => setComputeBudget(e.target.value)}
                placeholder="e.g., 24 GPU-hours, matched FLOPs"
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="exp-stat" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Statistical Evaluation Plan
              </label>
              <input
                id="exp-stat"
                value={statisticalPlan}
                onChange={(e) => setStatisticalPlan(e.target.value)}
                placeholder="e.g., 10 seeds, Welch t-test, α = 0.01"
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div>
            <label htmlFor="exp-falsify" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Explicit Falsification Criteria (Required)
            </label>
            <textarea
              id="exp-falsify"
              rows={2}
              value={falsificationCriteria}
              onChange={(e) => setFalsificationCriteria(e.target.value)}
              placeholder="Define the exact quantitative outcome that refutes the hypothesis..."
              className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowAddForm(false);
                onClearPreselected();
              }}
              className="px-4 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Protocol'}
            </button>
          </div>
        </form>
      )}

      {viewMode === 'table' ? (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0F17] text-slate-500">
                <th className="p-3 font-medium">Code</th>
                <th className="p-3 font-medium">Phase</th>
                <th className="p-3 font-medium">Protocol</th>
                <th className="p-3 font-medium">Hypothesis</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Seeds</th>
                <th className="p-3 font-medium">Compute Budget</th>
                <th className="p-3 font-medium">Spec</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {experiments.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-3 font-mono font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    {exp.code}
                  </td>
                  <td className="p-3 font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {isExperimentExecuted(exp) ? 'Executed' : 'Proposed'}
                  </td>
                  <td className="p-3 font-medium text-slate-900 dark:text-slate-100">
                    {exp.title}
                  </td>
                  <td className="p-3 text-slate-600 dark:text-slate-400">
                    {hypLabel(exp)}
                  </td>
                  <td className={`p-3 font-mono whitespace-nowrap ${statusTone(exp.status)}`}>
                    {exp.status}
                  </td>
                  <td className="p-3 font-mono tabular-nums whitespace-nowrap">
                    {exp.machineSpec ? exp.machineSpec.training.seedCount : '—'}
                  </td>
                  <td className="p-3 text-slate-600 dark:text-slate-400">{exp.computeBudget}</td>
                  <td className="p-3 whitespace-nowrap">
                    {exp.machineSpec ? (
                      <button
                        type="button"
                        onClick={() =>
                          downloadJson(`${exp.code.toLowerCase()}-spec-v2.json`, exp.machineSpec)
                        }
                        className="font-mono text-blue-700 dark:text-sky-400 hover:underline"
                      >
                        .json
                      </button>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-8">
          {(
            [
              {
                key: 'proposed',
                heading: `Proposed / Pre-Registered Protocols (${proposedExperiments.length})`,
                subtitle: 'Frozen experimental designs awaiting execution. Zero empirical claims are derived from these until run.',
                items: proposedExperiments,
                emptyText: 'No pending proposed protocols.',
              },
              {
                key: 'executed',
                heading: `Executed Experiments (${executedExperiments.length})`,
                subtitle: 'Completed, negative, or falsified runs contributing to Empirical Verification readiness.',
                items: executedExperiments,
                emptyText: '0 experiments executed — no empirical outcomes fabricated. Change a protocol status to Completed, Negative Result, or Falsified only after real benchmark runs.',
              },
            ] as const
          ).map((group) => (
            <section key={group.key} className="space-y-4">
              <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {group.heading}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {group.subtitle}
                </p>
              </div>

              {group.items.length === 0 ? (
                <div className="bg-white dark:bg-[#111827] border border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-6 text-xs text-slate-500 dark:text-slate-400">
                  {group.emptyText}
                </div>
              ) : (
                group.items.map((exp) => {
                  const specOpen = openSpecId === exp.id;
                  return (
                    <article
                      key={exp.id}
                      className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                              {exp.code}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">
                              {isExperimentExecuted(exp) ? 'Executed' : 'Proposed (Not Executed)'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{hypLabel(exp)}</span>
                            {showDemoBadges && exp.isDemonstration && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono">Pre-registered Rev 2</span>
                              </>
                            )}
                          </div>
                          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                            {exp.title}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-300">{exp.objective}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {exp.machineSpec && (
                            <>
                              <button
                                type="button"
                                onClick={() => setOpenSpecId(specOpen ? null : exp.id)}
                                className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-mono rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                              >
                                <Code2 className="w-3.5 h-3.5" />
                                <span>{specOpen ? 'Hide JSON' : 'Spec JSON'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  downloadJson(
                                    `${exp.code.toLowerCase()}-spec-v2.json`,
                                    exp.machineSpec
                                  )
                                }
                                className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Download Spec</span>
                              </button>
                            </>
                          )}
                          <select
                            aria-label={`Status for ${exp.code}`}
                            value={exp.status}
                            onChange={(e) =>
                              void onUpdateExperiment(exp.id, {
                                status: e.target.value as ExperimentStatus,
                              })
                            }
                            className="h-8 px-2.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-800 dark:text-slate-200"
                          >
                            {EXP_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {(exp.datasetsAndEnvironments?.length || exp.modelSpecifications?.length) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                          {exp.datasetsAndEnvironments && exp.datasetsAndEnvironments.length > 0 && (
                            <div>
                              <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                                Datasets & Environments
                              </div>
                              <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                                {exp.datasetsAndEnvironments.map((d) => (
                                  <li key={d}>{d}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {exp.modelSpecifications && exp.modelSpecifications.length > 0 && (
                            <div>
                              <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                                Model & Arm Specifications
                              </div>
                              <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                                {exp.modelSpecifications.map((m) => (
                                  <li key={m}>{m}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                        <div>
                          <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                            Independent Variables
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                            {exp.independentVariables.map((v) => (
                              <li key={v}>{v}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                            Dependent Variables & Metrics
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                            {exp.dependentVariables.map((v) => (
                              <li key={v}>{v}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                            Baselines & Ablations
                          </div>
                          <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                            {exp.baselineModels.map((v) => (
                              <li key={v}>Baseline: {v}</li>
                            ))}
                            {exp.ablationStudies.map((v) => (
                              <li key={v}>Ablation: {v}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs leading-relaxed">
                        <div className="space-y-1.5">
                          {exp.randomSeeds && (
                            <div>
                              <span className="font-semibold text-slate-800 dark:text-slate-200">
                                Random Seeds:{' '}
                              </span>
                              <span className="font-mono text-slate-600 dark:text-slate-300">
                                {exp.randomSeeds}
                              </span>
                            </div>
                          )}
                          <div>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              Statistical Plan:{' '}
                            </span>
                            <span className="text-slate-600 dark:text-slate-300">{exp.statisticalPlan}</span>
                          </div>
                          {exp.confidenceIntervalMethod && (
                            <div>
                              <span className="font-semibold text-slate-800 dark:text-slate-200">
                                Confidence Intervals:{' '}
                              </span>
                              <span className="text-slate-600 dark:text-slate-300">
                                {exp.confidenceIntervalMethod}
                              </span>
                            </div>
                          )}
                          {exp.equivalenceTestPlan && (
                            <div>
                              <span className="font-semibold text-blue-700 dark:text-sky-400">
                                Equivalence Test (TOST):{' '}
                              </span>
                              <span className="text-slate-700 dark:text-slate-200">
                                {exp.equivalenceTestPlan}
                              </span>
                            </div>
                          )}
                          <div>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              Compute Budget:{' '}
                            </span>
                            <span className="text-slate-600 dark:text-slate-300">{exp.computeBudget}</span>
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <div>
                            <span className="font-semibold text-rose-700 dark:text-rose-400">
                              Falsification Criteria:{' '}
                            </span>
                            <span className="text-slate-700 dark:text-slate-200">
                              {exp.falsificationCriteria}
                            </span>
                          </div>
                          {exp.stoppingCriteria && (
                            <div>
                              <span className="font-semibold text-slate-800 dark:text-slate-200">
                                Stopping Criteria:{' '}
                              </span>
                              <span className="text-slate-600 dark:text-slate-300">
                                {exp.stoppingCriteria}
                              </span>
                            </div>
                          )}
                          <div>
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              Reproducibility:{' '}
                            </span>
                            <span className="text-slate-600 dark:text-slate-300">
                              {exp.reproducibilityRequirements}
                            </span>
                          </div>
                          {exp.observedOutcome && (
                            <div className="text-slate-500 dark:text-slate-400 pt-1">
                              Execution record: {exp.observedOutcome}
                            </div>
                          )}
                        </div>
                      </div>

                      {specOpen && exp.machineSpec && (
                        <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                          <div className="flex items-center justify-between mb-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            <span>Machine-readable specification ({exp.machineSpec.schemaVersion})</span>
                            <span>{exp.machineSpec.executionState}</span>
                          </div>
                          <pre className="p-3 rounded-md bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-800 dark:text-slate-200 overflow-x-auto max-h-80">
                            {JSON.stringify(exp.machineSpec, null, 2)}
                          </pre>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
