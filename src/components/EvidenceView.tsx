import { useMemo, useState, type FormEvent } from 'react';
import { Plus, Search, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import {
  SCIENTIFIC_DISCIPLINES,
  type ConfidenceLevel,
  type EvidenceClaim,
  type EvidenceClassification,
  type ScientificDiscipline,
} from '../types/research';
import { FIFTEEN_MECHANISMS } from '../data/mechanisms';
import { ConfidenceMatrixChart, confidenceTone } from './ScientificCharts';

interface EvidenceViewProps {
  projectId: string;
  claims: EvidenceClaim[];
  showDemoBadges: boolean;
  onCreateClaim: (payload: Partial<EvidenceClaim>) => Promise<void>;
  onDeleteClaim: (id: string) => Promise<void>;
}

const CLASSIFICATIONS: EvidenceClassification[] = [
  'Empirical Fact',
  'Formal Mathematical Result',
  'Mechanistic Model',
  'Theoretical Interpretation',
  'Speculative Interpretation',
  'Cross-Disciplinary Analogy',
  'Contradictory Finding',
];

const CONFIDENCE_LEVELS: ConfidenceLevel[] = ['High', 'Moderate', 'Low', 'Speculative'];

export function EvidenceView({
  projectId,
  claims,
  showDemoBadges,
  onCreateClaim,
  onDeleteClaim,
}: EvidenceViewProps) {
  const [search, setSearch] = useState('');
  const [disciplineFilter, setDisciplineFilter] = useState<string>('All');
  const [classFilter, setClassFilter] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(claims[0]?.id ?? null);
  const [showMatrix, setShowMatrix] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [discipline, setDiscipline] = useState<ScientificDiscipline>('Neuroscience');
  const [classification, setClassification] = useState<EvidenceClassification>('Empirical Fact');
  const [mechanismId, setMechanismId] = useState('');
  const [observation, setObservation] = useState('');
  const [underlyingMechanism, setUnderlyingMechanism] = useState('');
  const [supportingRef, setSupportingRef] = useState('');
  const [contradictoryRef, setContradictoryRef] = useState('');
  const [bioConfidence, setBioConfidence] = useState<ConfidenceLevel>('Moderate');
  const [aiConfidence, setAiConfidence] = useState<ConfidenceLevel>('Low');
  const [limitations, setLimitations] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return claims.filter((c) => {
      if (disciplineFilter !== 'All' && c.discipline !== disciplineFilter) return false;
      if (classFilter !== 'All' && c.classification !== classFilter) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.observation.toLowerCase().includes(q) ||
        c.supportingReferences.some((r) => r.toLowerCase().includes(q)) ||
        c.contradictoryReferences.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [claims, search, disciplineFilter, classFilter]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (title.trim().length < 6) {
      setFormError('Claim title must be at least 6 characters.');
      return;
    }
    if (observation.trim().length < 15) {
      setFormError('Scientific observation must be at least 15 characters.');
      return;
    }
    setSaving(true);
    try {
      await onCreateClaim({
        projectId,
        title: title.trim(),
        discipline,
        classification,
        mechanismId: mechanismId || undefined,
        observation: observation.trim(),
        underlyingMechanism: underlyingMechanism.trim(),
        supportingReferences: supportingRef
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        contradictoryReferences: contradictoryRef
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        biologicalConfidence: bioConfidence,
        aiApplicabilityConfidence: aiConfidence,
        limitations: limitations.trim(),
        provenance: 'Manual researcher citation entry',
      });
      setTitle('');
      setObservation('');
      setUnderlyingMechanism('');
      setSupportingRef('');
      setContradictoryRef('');
      setLimitations('');
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save evidence claim.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900 dark:text-slate-50">
            Scientific Evidence Explorer
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Searchable repository separating empirical facts, mechanistic models, interpretations,
            and contradictory findings with dual confidence ratings.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowMatrix((v) => !v)}
            className="h-9 px-3 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {showMatrix ? 'Hide Matrix' : 'Confidence Matrix'}
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-sm font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Claim</span>
          </button>
        </div>
      </div>

      {showMatrix && (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            Biological vs. AI Applicability Confidence Distribution
          </h2>
          <ConfidenceMatrixChart claims={claims} />
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Record Scientific Evidence Claim
          </h2>
          {formError && (
            <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="ev-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Claim Title
              </label>
              <input
                id="ev-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Concise summary of the empirical finding"
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="ev-disc" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Discipline
              </label>
              <select
                id="ev-disc"
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value as ScientificDiscipline)}
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                {SCIENTIFIC_DISCIPLINES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="ev-class" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Classification
              </label>
              <select
                id="ev-class"
                value={classification}
                onChange={(e) => setClassification(e.target.value as EvidenceClassification)}
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                {CLASSIFICATIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ev-mech" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Linked Mechanism (optional)
              </label>
              <select
                id="ev-mech"
                value={mechanismId}
                onChange={(e) => setMechanismId(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                <option value="">None</option>
                {FIFTEEN_MECHANISMS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.number}. {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ev-bio" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Biological Confidence
              </label>
              <select
                id="ev-bio"
                value={bioConfidence}
                onChange={(e) => setBioConfidence(e.target.value as ConfidenceLevel)}
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                {CONFIDENCE_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ev-ai" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                AI Applicability Confidence
              </label>
              <select
                id="ev-ai"
                value={aiConfidence}
                onChange={(e) => setAiConfidence(e.target.value as ConfidenceLevel)}
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                {CONFIDENCE_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ev-obs" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Scientific Observation
              </label>
              <textarea
                id="ev-obs"
                rows={3}
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="ev-mech-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Underlying Mechanism
              </label>
              <textarea
                id="ev-mech-desc"
                rows={3}
                value={underlyingMechanism}
                onChange={(e) => setUnderlyingMechanism(e.target.value)}
                className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ev-supp" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Supporting Primary References (one per line)
              </label>
              <textarea
                id="ev-supp"
                rows={2}
                value={supportingRef}
                onChange={(e) => setSupportingRef(e.target.value)}
                placeholder="Author (Year). Journal."
                className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="ev-contra" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Contradictory References / Limitations (one per line)
              </label>
              <textarea
                id="ev-contra"
                rows={2}
                value={contradictoryRef}
                onChange={(e) => setContradictoryRef(e.target.value)}
                placeholder="Counter-evidence or failed replications"
                className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ev-lim" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Known Limitations
            </label>
            <input
              id="ev-lim"
              value={limitations}
              onChange={(e) => setLimitations(e.target.value)}
              placeholder="Sample scope, species constraints, replication gaps..."
              className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Claim'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search evidence claims"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search claims, mechanisms, or citations..."
            className="w-full h-10 pl-9 pr-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100"
          />
        </div>
        <select
          aria-label="Filter by discipline"
          value={disciplineFilter}
          onChange={(e) => setDisciplineFilter(e.target.value)}
          className="h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100"
        >
          <option value="All">All Disciplines</option>
          {SCIENTIFIC_DISCIPLINES.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by classification"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100"
        >
          <option value="All">All Classifications</option>
          {CLASSIFICATIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Claims List */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No evidence claims match the active filter.
          </div>
        ) : (
          filtered.map((claim) => {
            const expanded = expandedId === claim.id;
            return (
              <article key={claim.id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {claim.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{claim.discipline}</span>
                      <span aria-hidden="true">·</span>
                      <span>{claim.classification}</span>
                      <span aria-hidden="true">·</span>
                      <span className={confidenceTone(claim.biologicalConfidence)}>
                        Bio: {claim.biologicalConfidence}
                      </span>
                      <span aria-hidden="true">/</span>
                      <span className={confidenceTone(claim.aiApplicabilityConfidence)}>
                        AI: {claim.aiApplicabilityConfidence}
                      </span>
                      {claim.referenceVerificationStatus && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-emerald-700 dark:text-emerald-400">
                            {claim.referenceVerificationStatus}
                          </span>
                        </>
                      )}
                      {showDemoBadges && claim.isDemonstration && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">Demo seed</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {claim.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {claim.observation}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : claim.id)}
                      aria-expanded={expanded}
                      aria-label={`${expanded ? 'Collapse' : 'Expand'} ${claim.code}`}
                      className="p-2 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDeleteClaim(claim.id)}
                      aria-label={`Delete ${claim.code}`}
                      className="p-2 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
                    <div className="space-y-2">
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          Underlying Mechanism:{' '}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {claim.underlyingMechanism}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          Experimental Evidence:{' '}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {claim.experimentalEvidence}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          Known Limitations:{' '}
                        </span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {claim.limitations}
                        </span>
                      </div>
                      <div className="text-slate-500 dark:text-slate-400">
                        Provenance: {claim.provenance}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                          Supporting References ({claim.supportingReferences.length})
                        </div>
                        {claim.supportingReferences.length === 0 ? (
                          <p className="text-slate-500">None recorded yet.</p>
                        ) : (
                          <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                            {claim.supportingReferences.map((r) => (
                              <li key={r}>{r}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-rose-700 dark:text-rose-400 mb-1">
                          Contradictory Evidence & Caveats ({claim.contradictoryReferences.length})
                        </div>
                        {claim.contradictoryReferences.length === 0 ? (
                          <p className="text-slate-500">No contradictory findings recorded — audit recommended.</p>
                        ) : (
                          <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                            {claim.contradictoryReferences.map((r) => (
                              <li key={r}>{r}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
