import { useState, type FormEvent } from 'react';
import { Columns2, Plus, RefreshCw, History } from 'lucide-react';
import type {
  ConfidenceLevel,
  HypothesisRecord,
  HypothesisStatus,
  MechanismRecord,
} from '../types/research';
import { FIFTEEN_MECHANISMS } from '../data/mechanisms';
import { confidenceTone } from './ScientificCharts';

interface HypothesesViewProps {
  projectId: string;
  hypotheses: HypothesisRecord[];
  showDemoBadges: boolean;
  preselectedMechanism: MechanismRecord | null;
  onClearPreselectedMechanism: () => void;
  onCreateHypothesis: (payload: Partial<HypothesisRecord>) => Promise<void>;
  onUpdateHypothesis: (
    id: string,
    payload: {
      status?: HypothesisStatus;
      revisionNote?: string;
      aiApplicabilityConfidence?: ConfidenceLevel;
    }
  ) => Promise<void>;
  onGenerateAiHypothesis: (payload: {
    promptFocus: string;
    mechanismName?: string;
  }) => Promise<void>;
  onDesignExperimentFor: (hypothesisId: string) => void;
}

const STATUSES: HypothesisStatus[] = [
  'Proposed',
  'Under Review',
  'Experimental',
  'Partially Supported',
  'Falsified',
  'Abstained',
];

const CONF_LEVELS: ConfidenceLevel[] = ['High', 'Moderate', 'Low', 'Speculative'];

export function HypothesesView({
  projectId,
  hypotheses,
  showDemoBadges,
  preselectedMechanism,
  onClearPreselectedMechanism,
  onCreateHypothesis,
  onUpdateHypothesis,
  onGenerateAiHypothesis,
  onDesignExperimentFor,
}: HypothesesViewProps) {
  const [showCreateForm, setShowCreateForm] = useState(Boolean(preselectedMechanism));
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareMode, setCompareMode] = useState(false);

  const [title, setTitle] = useState(
    preselectedMechanism ? `${preselectedMechanism.name} improves continual transfer` : ''
  );
  const [researchQuestion, setResearchQuestion] = useState('');
  const [statement, setStatement] = useState('');
  const [proposedAiMechanism, setProposedAiMechanism] = useState(
    preselectedMechanism ? preselectedMechanism.computationalInterpretation : ''
  );
  const [contradictoryEvidence, setContradictoryEvidence] = useState(
    preselectedMechanism ? preselectedMechanism.contradictoryEvidence[0] || '' : ''
  );
  const [alternativeExplanations, setAlternativeExplanations] = useState('');
  const [missingEvidence, setMissingEvidence] = useState('');
  const [feasibility, setFeasibility] = useState<'High' | 'Moderate' | 'Low'>('Moderate');
  const [bioConf, setBioConf] = useState<ConfidenceLevel>(
    preselectedMechanism?.biologicalConfidence ?? 'Moderate'
  );
  const [aiConf, setAiConf] = useState<ConfidenceLevel>(
    preselectedMechanism?.aiApplicabilityConfidence ?? 'Low'
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [aiPrompt, setAiPrompt] = useState('');
  const [aiMechanismId, setAiMechanismId] = useState(preselectedMechanism?.id ?? '');
  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [openHistoryId, setOpenHistoryId] = useState<string | null>(null);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (title.trim().length < 6) {
      setFormError('Hypothesis title must be at least 6 characters.');
      return;
    }
    if (statement.trim().length < 18) {
      setFormError('Provide a concrete, falsifiable hypothesis statement (at least 18 characters).');
      return;
    }
    setSaving(true);
    try {
      await onCreateHypothesis({
        projectId,
        title: title.trim(),
        researchQuestion: researchQuestion.trim() || title.trim(),
        statement: statement.trim(),
        proposedAiMechanism: proposedAiMechanism.trim(),
        contradictoryEvidence: contradictoryEvidence.trim(),
        alternativeExplanations: alternativeExplanations.trim(),
        missingEvidence: missingEvidence.trim(),
        feasibility,
        biologicalConfidence: bioConf,
        aiApplicabilityConfidence: aiConf,
        mechanismIds: preselectedMechanism ? [preselectedMechanism.id] : [],
      });
      setTitle('');
      setResearchQuestion('');
      setStatement('');
      setProposedAiMechanism('');
      setContradictoryEvidence('');
      setAlternativeExplanations('');
      setMissingEvidence('');
      onClearPreselectedMechanism();
      setShowCreateForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create hypothesis.');
    } finally {
      setSaving(false);
    }
  };

  const handleAiGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setAiError(null);
    if (aiPrompt.trim().length < 8) {
      setAiError('Enter a focus prompt of at least 8 characters.');
      return;
    }
    setGeneratingAi(true);
    try {
      const mech = FIFTEEN_MECHANISMS.find((m) => m.id === aiMechanismId);
      await onGenerateAiHypothesis({
        promptFocus: aiPrompt.trim(),
        mechanismName: mech?.name,
      });
      setAiPrompt('');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI generation failed.');
    } finally {
      setGeneratingAi(false);
    }
  };

  const compared = hypotheses.filter((h) => compareIds.includes(h.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900 dark:text-slate-50">
            AI Hypothesis Laboratory
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Translate validated mechanisms into falsifiable computational hypotheses. Never present
            an untested hypothesis as a scientific discovery.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCompareMode((v) => !v)}
            disabled={compareIds.length < 2 && !compareMode}
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 disabled:opacity-40 whitespace-nowrap"
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span>
              {compareMode ? 'Exit Compare' : `Compare (${compareIds.length})`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-sm font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Hypothesis</span>
          </button>
        </div>
      </div>

      {/* Gemini Synthesis Bar */}
      <form
        onSubmit={handleAiGenerate}
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center"
      >
        <input
          type="text"
          aria-label="Hypothesis focus prompt for AI generation"
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
          placeholder="Generate a falsifiable hypothesis with Gemini (e.g., toroidal routing for compositional generalization)..."
          className="flex-1 h-9 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
        />
        <select
          aria-label="Anchor mechanism"
          value={aiMechanismId}
          onChange={(e) => setAiMechanismId(e.target.value)}
          className="h-9 px-3 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-800 dark:text-slate-200"
        >
          <option value="">Any mechanism</option>
          {FIFTEEN_MECHANISMS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.number}. {m.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={generatingAi}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 text-xs font-medium rounded-md border border-blue-700 text-blue-700 dark:border-sky-400 dark:text-sky-400 hover:bg-blue-50 dark:hover:bg-sky-950/40 disabled:opacity-50 whitespace-nowrap"
        >
          {generatingAi && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
          <span>{generatingAi ? 'Generating...' : 'Generate via Gemini'}</span>
        </button>
      </form>
      {aiError && (
        <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">
          {aiError}
        </p>
      )}

      {/* Manual Hypothesis Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Create Falsifiable AI Hypothesis
          </h2>
          {formError && (
            <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="hyp-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Hypothesis Title
              </label>
              <input
                id="hyp-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Concise title"
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="hyp-rq" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Research Question
              </label>
              <input
                id="hyp-rq"
                value={researchQuestion}
                onChange={(e) => setResearchQuestion(e.target.value)}
                placeholder="Specific question addressed"
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div>
            <label htmlFor="hyp-stmt" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Hypothesis Statement (must be testable & falsifiable)
            </label>
            <textarea
              id="hyp-stmt"
              rows={2}
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              placeholder="If mechanism X is integrated under matched FLOPs, then metric Y will improve by >= Z% compared to baseline B..."
              className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="hyp-mech" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Proposed AI Mechanism
              </label>
              <textarea
                id="hyp-mech"
                rows={2}
                value={proposedAiMechanism}
                onChange={(e) => setProposedAiMechanism(e.target.value)}
                className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="hyp-contra" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Contradictory Evidence & Failure Modes
              </label>
              <textarea
                id="hyp-contra"
                rows={2}
                value={contradictoryEvidence}
                onChange={(e) => setContradictoryEvidence(e.target.value)}
                className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="hyp-alt" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Alternative Explanations
              </label>
              <input
                id="hyp-alt"
                value={alternativeExplanations}
                onChange={(e) => setAlternativeExplanations(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="hyp-miss" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Missing Evidence
              </label>
              <input
                id="hyp-miss"
                value={missingEvidence}
                onChange={(e) => setMissingEvidence(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="hyp-feas" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Technical Feasibility
              </label>
              <select
                id="hyp-feas"
                value={feasibility}
                onChange={(e) => setFeasibility(e.target.value as 'High' | 'Moderate' | 'Low')}
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                <option value="High">High</option>
                <option value="Moderate">Moderate</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div>
              <label htmlFor="hyp-bio" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Biological Confidence
              </label>
              <select
                id="hyp-bio"
                value={bioConf}
                onChange={(e) => setBioConf(e.target.value as ConfidenceLevel)}
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                {CONF_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="hyp-ai" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                AI Applicability Confidence
              </label>
              <select
                id="hyp-ai"
                value={aiConf}
                onChange={(e) => setAiConf(e.target.value as ConfidenceLevel)}
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                {CONF_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowCreateForm(false);
                onClearPreselectedMechanism();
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
              {saving ? 'Saving...' : 'Save Hypothesis'}
            </button>
          </div>
        </form>
      )}

      {/* Side-by-Side Comparison View */}
      {compareMode && compared.length >= 2 ? (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0F17]">
                <th className="p-3 font-medium text-slate-500 w-40">Criterion</th>
                {compared.map((h) => (
                  <th key={h.id} className="p-3 font-semibold text-slate-900 dark:text-slate-100">
                    {h.code}: {h.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <tr>
                <td className="p-3 font-medium text-slate-500">Status / Feasibility</td>
                {compared.map((h) => (
                  <td key={h.id} className="p-3 font-mono">
                    {h.status} · {h.feasibility}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-medium text-slate-500">Confidence (Bio / AI)</td>
                {compared.map((h) => (
                  <td key={h.id} className="p-3">
                    <span className={confidenceTone(h.biologicalConfidence)}>
                      {h.biologicalConfidence}
                    </span>
                    {' / '}
                    <span className={confidenceTone(h.aiApplicabilityConfidence)}>
                      {h.aiApplicabilityConfidence}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-medium text-slate-500">Statement</td>
                {compared.map((h) => (
                  <td key={h.id} className="p-3 leading-relaxed text-slate-700 dark:text-slate-300">
                    {h.statement}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-medium text-slate-500">Quantitative Threshold</td>
                {compared.map((h) => (
                  <td key={h.id} className="p-3 font-mono leading-relaxed text-slate-800 dark:text-slate-200">
                    {h.successThreshold ?? h.quantitativePrediction ?? '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-medium text-slate-500">Linked Protocols</td>
                {compared.map((h) => (
                  <td key={h.id} className="p-3 font-mono text-slate-600 dark:text-slate-400">
                    {h.linkedExperimentCodes?.length ? h.linkedExperimentCodes.join(', ') : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-medium text-slate-500">Proposed Mechanism</td>
                {compared.map((h) => (
                  <td key={h.id} className="p-3 leading-relaxed text-slate-700 dark:text-slate-300">
                    {h.proposedAiMechanism}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-medium text-slate-500">Contradictory Evidence</td>
                {compared.map((h) => (
                  <td key={h.id} className="p-3 leading-relaxed text-rose-700 dark:text-rose-400">
                    {h.contradictoryEvidence}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3 font-medium text-slate-500">Missing Evidence</td>
                {compared.map((h) => (
                  <td key={h.id} className="p-3 leading-relaxed text-slate-600 dark:text-slate-400">
                    {h.missingEvidence}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          {hypotheses.length === 0 ? (
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-8 text-center text-sm text-slate-500">
              No hypotheses recorded for this project yet.
            </div>
          ) : (
            hypotheses.map((h) => {
              const isChecked = compareIds.includes(h.id);
              const historyOpen = openHistoryId === h.id;
              return (
                <article
                  key={h.id}
                  className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {h.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Feasibility: {h.feasibility}</span>
                        <span aria-hidden="true">·</span>
                        <span className={confidenceTone(h.biologicalConfidence)}>
                          Bio: {h.biologicalConfidence}
                        </span>
                        <span aria-hidden="true">/</span>
                        <span className={confidenceTone(h.aiApplicabilityConfidence)}>
                          AI: {h.aiApplicabilityConfidence}
                        </span>
                        {h.linkedExperimentCodes && h.linkedExperimentCodes.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-slate-700 dark:text-slate-300">
                              {h.linkedExperimentCodes.join(', ')}
                            </span>
                          </>
                        )}
                        {showDemoBadges && h.isDemonstration && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">Demo seed</span>
                          </>
                        )}
                      </div>
                      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                        {h.title}
                      </h2>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {h.statement}
                      </p>
                      {(h.primaryMetric || h.successThreshold || h.quantitativePrediction) && (
                        <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                          {h.primaryMetric && (
                            <div>
                              <span className="font-medium text-slate-800 dark:text-slate-200">
                                Primary Metric:{' '}
                              </span>
                              <span>{h.primaryMetric}</span>
                            </div>
                          )}
                          {h.successThreshold && (
                            <div>
                              <span className="font-medium text-slate-800 dark:text-slate-200">
                                Success Threshold:{' '}
                              </span>
                              <span className="font-mono text-slate-800 dark:text-slate-200">
                                {h.successThreshold}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer px-2 py-1">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCompare(h.id)}
                          className="rounded border-slate-300"
                        />
                        <span>Compare</span>
                      </label>
                      <select
                        aria-label={`Status for ${h.code}`}
                        value={h.status}
                        onChange={(e) =>
                          void onUpdateHypothesis(h.id, {
                            status: e.target.value as HypothesisStatus,
                          })
                        }
                        className="h-8 px-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-800 dark:text-slate-200"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onDesignExperimentFor(h.id)}
                        className="h-8 px-3 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                      >
                        Design Test
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs leading-relaxed">
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Proposed AI Mechanism:{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">
                        {h.proposedAiMechanism}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-rose-700 dark:text-rose-400">
                        Contradictory Evidence:{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">
                        {h.contradictoryEvidence}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Alternative Explanations:{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">
                        {h.alternativeExplanations}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Missing Evidence:{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">
                        {h.missingEvidence}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <button
                      type="button"
                      onClick={() => setOpenHistoryId(historyOpen ? null : h.id)}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-200"
                    >
                      <History className="w-3.5 h-3.5" />
                      <span>Revision log ({h.revisions.length})</span>
                    </button>
                    <span className="font-mono">Updated {h.updatedAt.slice(0, 10)}</span>
                  </div>

                  {historyOpen && (
                    <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-1 pl-4 list-disc">
                      {h.revisions.map((rev, idx) => (
                        <li key={`${rev.timestamp}-${idx}`}>
                          <span className="font-mono">{rev.timestamp.slice(0, 16).replace('T', ' ')}</span>{' '}
                          — {rev.note} ({rev.author})
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
