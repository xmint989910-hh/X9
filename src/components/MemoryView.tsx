import { useMemo, useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, Plus, RefreshCw, ShieldAlert } from 'lucide-react';
import type { ConfidenceLevel, MemoryItem, MemorySystemType } from '../types/research';
import {
  canPromoteToSemanticMemory,
  sortMemoryByAdaptiveReplay,
} from '../utils/researchLogic';
import { confidenceTone } from './ScientificCharts';

interface MemoryViewProps {
  projectId: string;
  items: MemoryItem[];
  requireIndependentVerification: boolean;
  onCreateMemory: (payload: Partial<MemoryItem>) => Promise<void>;
  onUpdateMemory: (
    id: string,
    payload: {
      isVerified?: boolean;
      promoteToSemantic?: boolean;
      incrementReplay?: boolean;
    }
  ) => Promise<void>;
  onRunAdaptiveReplay: (itemIds: string[]) => Promise<void>;
}

export function MemoryView({
  projectId,
  items,
  requireIndependentVerification,
  onCreateMemory,
  onUpdateMemory,
  onRunAdaptiveReplay,
}: MemoryViewProps) {
  const [activeTab, setActiveTab] = useState<MemorySystemType | 'all'>('all');
  const [gateFeedback, setGateFeedback] = useState<{ type: 'error' | 'ok'; text: string } | null>(
    null
  );
  const [replaying, setReplaying] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [system, setSystem] = useState<MemorySystemType>('episodic');
  const [processTag, setProcessTag] =
    useState<MemoryItem['processTag']>('Episodic consolidation');
  const [provenance, setProvenance] = useState('');
  const [confidence, setConfidence] = useState<ConfidenceLevel>('Moderate');
  const [isVerified, setIsVerified] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const ranked = useMemo(() => sortMemoryByAdaptiveReplay(items), [items]);
  const visible = useMemo(
    () => (activeTab === 'all' ? ranked : ranked.filter((i) => i.system === activeTab)),
    [ranked, activeTab]
  );

  const counts = {
    all: items.length,
    working: items.filter((i) => i.system === 'working').length,
    episodic: items.filter((i) => i.system === 'episodic').length,
    semantic: items.filter((i) => i.system === 'semantic').length,
  };

  const handlePromote = async (item: MemoryItem) => {
    setGateFeedback(null);
    const localCheck = canPromoteToSemanticMemory(item, requireIndependentVerification);
    if (!localCheck.allowed) {
      setGateFeedback({ type: 'error', text: localCheck.reason });
      return;
    }
    try {
      await onUpdateMemory(item.id, { promoteToSemantic: true });
      setGateFeedback({
        type: 'ok',
        text: `Promoted "${item.title}" to validated Semantic Memory.`,
      });
    } catch (err) {
      setGateFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Promotion blocked by integrity gate.',
      });
    }
  };

  const handleReplayTop = async () => {
    setReplaying(true);
    setGateFeedback(null);
    try {
      const topIds = ranked.slice(0, 3).map((i) => i.id);
      await onRunAdaptiveReplay(topIds);
      setGateFeedback({
        type: 'ok',
        text: `Adaptive replay cycled top ${topIds.length} priority memory traces (updated replay counts, prediction error decay, and redundancy weights).`,
      });
    } catch (err) {
      setGateFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Replay failed.',
      });
    } finally {
      setReplaying(false);
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (title.trim().length < 5 || content.trim().length < 10) {
      setFormError('Title (min 5 chars) and content (min 10 chars) are required.');
      return;
    }
    try {
      await onCreateMemory({
        projectId,
        title: title.trim(),
        content: content.trim(),
        system,
        processTag,
        provenance: provenance.trim() || 'Manual lab notebook record',
        confidence,
        isVerified,
      });
      setTitle('');
      setContent('');
      setProvenance('');
      setIsVerified(false);
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not store memory record.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900 dark:text-slate-50">
            Persistent & Adaptive Research Memory
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            Three-tier memory architecture prioritized across relevance, novelty, prediction error,
            uncertainty, information value, transfer potential, and redundancy penalty. Unverified
            hypotheses cannot automatically enter Semantic Memory.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReplayTop}
            disabled={replaying || items.length === 0}
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${replaying ? 'animate-spin' : ''}`} />
            <span>Run Adaptive Replay</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-sm font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Trace</span>
          </button>
        </div>
      </div>

      {/* Segmented System Tabs */}
      <div
        role="tablist"
        aria-label="Memory systems"
        className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-md w-fit"
      >
        {(
          [
            ['all', `All Ranked (${counts.all})`],
            ['working', `Working (${counts.working})`],
            ['episodic', `Episodic (${counts.episodic})`],
            ['semantic', `Semantic (${counts.semantic})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={activeTab === key}
            onClick={() => setActiveTab(key)}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              activeTab === key
                ? 'bg-white dark:bg-[#1F2937] text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {gateFeedback && (
        <div
          role={gateFeedback.type === 'error' ? 'alert' : 'status'}
          className={`p-3.5 rounded-md border text-xs flex items-start gap-2 ${
            gateFeedback.type === 'error'
              ? 'border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300'
              : 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
          }`}
        >
          {gateFeedback.type === 'error' ? (
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{gateFeedback.text}</span>
        </div>
      )}

      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Record Memory Trace
          </h2>
          {formError && (
            <p role="alert" className="text-xs text-rose-700 dark:text-rose-400">
              {formError}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="mem-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Title
              </label>
              <input
                id="mem-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-9 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="mem-sys" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Target Memory System
              </label>
              <select
                id="mem-sys"
                value={system}
                onChange={(e) => setSystem(e.target.value as MemorySystemType)}
                className="w-full h-9 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                <option value="working">Working Memory</option>
                <option value="episodic">Episodic Memory</option>
                <option value="semantic">Semantic Memory (requires gate)</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="mem-content" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Content
            </label>
            <textarea
              id="mem-content"
              rows={2}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-2.5 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="mem-prov" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Provenance / Source
              </label>
              <input
                id="mem-prov"
                value={provenance}
                onChange={(e) => setProvenance(e.target.value)}
                placeholder="Study, experiment, or investigation ID"
                className="w-full h-9 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="mem-proc" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Memory Process
              </label>
              <select
                id="mem-proc"
                value={processTag}
                onChange={(e) => setProcessTag(e.target.value as MemoryItem['processTag'])}
                className="w-full h-9 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                <option value="Episodic consolidation">Episodic consolidation</option>
                <option value="Semantic abstraction">Semantic abstraction</option>
                <option value="Hypothesis revision">Hypothesis revision</option>
                <option value="Research planning">Research planning</option>
              </select>
            </div>
            <div>
              <label htmlFor="mem-conf" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Confidence
              </label>
              <select
                id="mem-conf"
                value={confidence}
                onChange={(e) => setConfidence(e.target.value as ConfidenceLevel)}
                className="w-full h-9 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                <option value="High">High</option>
                <option value="Moderate">Moderate</option>
                <option value="Low">Low</option>
                <option value="Speculative">Speculative</option>
              </select>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isVerified}
              onChange={(e) => setIsVerified(e.target.checked)}
            />
            <span>Independently verified against primary empirical evidence</span>
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white"
            >
              Save Trace
            </button>
          </div>
        </form>
      )}

      {/* Ranked Memory List */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800">
        {visible.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No memory traces in this tier yet.
          </div>
        ) : (
          visible.map((item) => (
            <article key={item.id} className="p-5 space-y-3">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 capitalize">
                      {item.system}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.processTag}</span>
                    <span aria-hidden="true">·</span>
                    <span className={confidenceTone(item.confidence)}>{item.confidence}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        item.isVerified
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }
                    >
                      {item.isVerified ? 'Verified' : 'Unverified'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Replays: {item.replayCount}
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.content}
                  </p>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Provenance: {item.provenance} · {item.verificationNote}
                  </div>
                </div>

                <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
                  <div className="text-right">
                    <div className="text-[11px] text-slate-500">Replay priority</div>
                    <div className="text-lg font-mono font-semibold tabular-nums text-blue-700 dark:text-sky-400">
                      {item.priorityScore.toFixed(3)}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateMemory(item.id, { isVerified: !item.isVerified })
                      }
                      className="h-8 px-2.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                    >
                      {item.isVerified ? 'Revoke Verification' : 'Mark Verified'}
                    </button>
                    {item.system !== 'semantic' && (
                      <button
                        type="button"
                        onClick={() => void handlePromote(item)}
                        className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-medium rounded-md border border-blue-700 text-blue-700 dark:border-sky-400 dark:text-sky-400 hover:bg-blue-50 dark:hover:bg-sky-950/40 whitespace-nowrap"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>Promote to Semantic</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 7-Factor Selective Memory Priority Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                <div>Rel: {item.factors.relevance.toFixed(2)}</div>
                <div>Nov: {item.factors.novelty.toFixed(2)}</div>
                <div>Err: {item.factors.predictionError.toFixed(2)}</div>
                <div>Unc: {item.factors.uncertainty.toFixed(2)}</div>
                <div>Info: {item.factors.infoValue.toFixed(2)}</div>
                <div>Xfer: {item.factors.transferPotential.toFixed(2)}</div>
                <div className="text-rose-600 dark:text-rose-400">
                  Red: −{item.factors.redundancy.toFixed(2)}
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
