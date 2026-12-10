import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { COGNITIVE_LAYERS, FIFTEEN_MECHANISMS } from '../data/mechanisms';
import type { CognitiveLayerId, MechanismRecord } from '../types/research';
import { confidenceTone } from './ScientificCharts';

interface MechanismsViewProps {
  onProposeHypothesisForMechanism: (mechanism: MechanismRecord) => void;
}

export function MechanismsView({ onProposeHypothesisForMechanism }: MechanismsViewProps) {
  const [layerFilter, setLayerFilter] = useState<CognitiveLayerId | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(FIFTEEN_MECHANISMS[0].id);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FIFTEEN_MECHANISMS.filter((m) => {
      if (layerFilter !== 'all' && m.layerId !== layerFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.disciplines.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [layerFilter, search]);

  const selected =
    filtered.find((m) => m.id === selectedId) || filtered[0] || FIFTEEN_MECHANISMS[0];
  const layer = COGNITIVE_LAYERS.find((l) => l.id === selected.layerId)!;

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-serif font-semibold text-slate-900 dark:text-slate-50">
          Fifteen Interdisciplinary Mechanisms
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
          Structured catalog organized across five cognitive layers. Do not assume that all fifteen
          mechanisms must be implemented or that combining them automatically yields AGI.
        </p>
      </div>

      {/* Layer Segmented Control & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-md">
          <button
            type="button"
            onClick={() => setLayerFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              layerFilter === 'all'
                ? 'bg-white dark:bg-[#1F2937] text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            All (15)
          </button>
          {COGNITIVE_LAYERS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLayerFilter(l.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                layerFilter === l.id
                  ? 'bg-white dark:bg-[#1F2937] text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {l.shortName}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search mechanisms"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter mechanisms..."
            className="w-full h-9 pl-9 pr-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Asymmetric Split Console: List + Detailed Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800 max-h-[680px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">No mechanisms match your query.</div>
          ) : (
            filtered.map((mech) => {
              const isSelected = mech.id === selected.id;
              return (
                <button
                  key={mech.id}
                  type="button"
                  onClick={() => setSelectedId(mech.id)}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected
                      ? 'bg-blue-50/70 dark:bg-blue-950/30'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">
                      {String(mech.number).padStart(2, '0')} · Layer {mech.layerId}
                    </span>
                    <span>
                      <span className={confidenceTone(mech.biologicalConfidence)}>
                        Bio {mech.biologicalConfidence}
                      </span>
                      {' / '}
                      <span className={confidenceTone(mech.aiApplicabilityConfidence)}>
                        AI {mech.aiApplicabilityConfidence}
                      </span>
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {mech.name}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {mech.summary}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <article className="lg:col-span-7 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                Mechanism {String(selected.number).padStart(2, '0')} · Layer {layer.id}: {layer.name}
              </div>
              <h2 className="text-xl font-serif font-semibold text-slate-900 dark:text-slate-50 mt-1">
                {selected.name}
              </h2>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {selected.disciplines.join(' · ')}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onProposeHypothesisForMechanism(selected)}
              className="px-3.5 py-2 text-xs font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white whitespace-nowrap shrink-0"
            >
              Draft Hypothesis
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="text-slate-500 dark:text-slate-400">Biological confidence</div>
              <div className={`font-semibold mt-0.5 ${confidenceTone(selected.biologicalConfidence)}`}>
                {selected.biologicalConfidence}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">AI applicability</div>
              <div className={`font-semibold mt-0.5 ${confidenceTone(selected.aiApplicabilityConfidence)}`}>
                {selected.aiApplicabilityConfidence}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">Temporal scale</div>
              <div className="font-mono text-slate-800 dark:text-slate-200 mt-0.5">
                {selected.temporalScale}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">Spatial scale</div>
              <div className="font-mono text-slate-800 dark:text-slate-200 mt-0.5">
                {selected.spatialScale}
              </div>
            </div>
          </div>

          <div className="space-y-4 text-sm leading-relaxed">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                Scientific Foundation
              </h3>
              <p className="text-slate-600 dark:text-slate-300">{selected.scientificFoundation}</p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                Mathematical Properties
              </h3>
              <p className="font-mono text-xs bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 rounded-md p-3 text-slate-800 dark:text-slate-200">
                {selected.mathematicalProperties}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                  Biological Implementation
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selected.biologicalImplementation}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                  Computational Interpretation
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selected.computationalInterpretation}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1.5">
                  Supporting Evidence
                </h3>
                <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {selected.supportingEvidence.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-rose-700 dark:text-rose-400 mb-1.5">
                  Contradictory Evidence & Caveats
                </h3>
                <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {selected.contradictoryEvidence.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                Potential AI Applications & Limitations
              </h3>
              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-300 mb-2">
                {selected.potentialAiApplications.map((app) => (
                  <li key={app}>{app}</li>
                ))}
              </ul>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Known limitation: {selected.limitations}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                Primary References
              </h3>
              <ol className="list-decimal pl-4 space-y-1 text-xs font-mono text-slate-600 dark:text-slate-400">
                {selected.primaryCitations.map((cit) => (
                  <li key={cit}>{cit}</li>
                ))}
              </ol>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
