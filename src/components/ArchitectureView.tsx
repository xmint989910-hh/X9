import { useMemo, useState, type FormEvent } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import {
  ARCHITECTURE_PRESETS,
  COGNITIVE_LAYERS,
  FIFTEEN_MECHANISMS,
} from '../data/mechanisms';
import type { ArchitectureConnection, MechanismRecord } from '../types/research';
import { generateArchitectureMermaid } from '../utils/researchLogic';
import { confidenceTone } from './ScientificCharts';

interface ArchitectureViewProps {
  projectId: string;
  connections: ArchitectureConnection[];
  onCreateConnection: (payload: Partial<ArchitectureConnection>) => Promise<void>;
  onDeleteConnection: (id: string) => Promise<void>;
}

export function ArchitectureView({
  projectId,
  connections,
  onCreateConnection,
  onDeleteConnection,
}: ArchitectureViewProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(ARCHITECTURE_PRESETS[0].id);
  const [selectedMechId, setSelectedMechId] = useState<string>('mech-05');
  const [fromId, setFromId] = useState('mech-04');
  const [toId, setToId] = useState('mech-08');
  const [signalType, setSignalType] = useState<ArchitectureConnection['signalType']>('Feedforward');
  const [label, setLabel] = useState('');
  const [rationale, setRationale] = useState('');
  const [connError, setConnError] = useState<string | null>(null);
  const [showMermaid, setShowMermaid] = useState(false);

  const preset = ARCHITECTURE_PRESETS.find((p) => p.id === selectedPresetId)!;
  const activeSet = useMemo(() => new Set(preset.includedMechanismIds), [preset]);
  const selectedMech: MechanismRecord =
    FIFTEEN_MECHANISMS.find((m) => m.id === selectedMechId) || FIFTEEN_MECHANISMS[0];

  // Deterministic SVG node coordinates across 5 horizontal layers (L5 top -> L1 bottom)
  const nodePositions = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    const svgW = 920;
    const rowH = 92;
    const topPad = 48;
    for (const layer of COGNITIVE_LAYERS) {
      const rowIndex = 5 - layer.id; // L5 at top, L1 at bottom
      const y = topPad + rowIndex * rowH;
      const mechs = FIFTEEN_MECHANISMS.filter((m) => m.layerId === layer.id);
      const usableW = svgW - 220;
      mechs.forEach((m, i) => {
        const x = 195 + ((i + 0.5) * usableW) / mechs.length;
        map.set(m.id, { x, y });
      });
    }
    return map;
  }, []);

  const mermaidSpec = useMemo(
    () => generateArchitectureMermaid(COGNITIVE_LAYERS, FIFTEEN_MECHANISMS, connections),
    [connections]
  );

  const handleAddConnection = async (e: FormEvent) => {
    e.preventDefault();
    setConnError(null);
    if (fromId === toId) {
      setConnError('Source and target mechanisms must be different.');
      return;
    }
    if (label.trim().length < 3) {
      setConnError('Provide a short signal label (at least 3 characters).');
      return;
    }
    try {
      await onCreateConnection({
        projectId,
        fromMechanismId: fromId,
        toMechanismId: toId,
        signalType,
        label: label.trim(),
        rationale: rationale.trim(),
      });
      setLabel('');
      setRationale('');
    } catch (err) {
      setConnError(err instanceof Error ? err.message : 'Failed to create connection.');
    }
  };

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const signalStroke = (type: ArchitectureConnection['signalType']) => {
    if (type === 'Memory Replay') return 'stroke-emerald-600 dark:stroke-emerald-400';
    if (type === 'Modulatory') return 'stroke-amber-600 dark:stroke-amber-400';
    if (type === 'Feedback') return 'stroke-rose-600 dark:stroke-rose-400';
    return 'stroke-blue-600 dark:stroke-sky-400';
  };

  const mechName = (id: string) => FIFTEEN_MECHANISMS.find((m) => m.id === id)?.name || id;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900 dark:text-slate-50">
            Cognitive Architecture Designer
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Interactive five-layer blueprint mapping continuous feedforward, feedback, modulatory,
            and offline memory replay pathways.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowMermaid((v) => !v)}
            className="h-9 px-3 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200 whitespace-nowrap"
          >
            {showMermaid ? 'Hide Mermaid Spec' : 'View Mermaid Spec'}
          </button>
          <button
            type="button"
            onClick={() =>
              downloadFile(
                'crl-architecture-spec.json',
                JSON.stringify({ preset, layers: COGNITIVE_LAYERS, connections }, null, 2),
                'application/json'
              )
            }
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON Spec</span>
          </button>
        </div>
      </div>

      {/* Preset Comparison Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-md">
          {ARCHITECTURE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedPresetId(p.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                selectedPresetId === p.id
                  ? 'bg-white dark:bg-[#1F2937] text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
          {preset.includedMechanismIds.length}/15 mechanisms · {connections.length} active links ·
          Complexity: {preset.estimatedComplexity}
        </div>
      </div>

      {/* Interactive 5-Layer SVG Blueprint */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
          <span>Click any mechanism node to inspect connections and scale.</span>
          <div className="flex flex-wrap items-center gap-4 font-mono">
            <span className="text-blue-700 dark:text-sky-400">— Feedforward</span>
            <span className="text-rose-700 dark:text-rose-400">- - Feedback</span>
            <span className="text-amber-700 dark:text-amber-400">··· Modulatory</span>
            <span className="text-emerald-700 dark:text-emerald-400">- - Memory Replay</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 920 480"
            className="w-full min-w-[720px] h-auto"
            role="img"
            aria-label="Interactive five-layer cognitive architecture diagram"
          >
            {/* Layer bands */}
            {COGNITIVE_LAYERS.map((layer) => {
              const rowIndex = 5 - layer.id;
              const y = 10 + rowIndex * 92;
              return (
                <g key={layer.id}>
                  <rect
                    x={8}
                    y={y}
                    width={904}
                    height={80}
                    rx={6}
                    className="fill-slate-50 dark:fill-[#0B0F17] stroke-slate-200 dark:stroke-slate-800"
                    strokeWidth={1}
                  />
                  <text
                    x={22}
                    y={y + 30}
                    className="fill-slate-900 dark:fill-slate-100 text-[11px] font-mono font-semibold"
                  >
                    LAYER {layer.id}
                  </text>
                  <text
                    x={22}
                    y={y + 47}
                    className="fill-slate-600 dark:fill-slate-400 text-[10px]"
                  >
                    {layer.shortName.replace(/^L\d · /, '')}
                  </text>
                  <text
                    x={22}
                    y={y + 62}
                    className="fill-slate-400 dark:fill-slate-500 text-[9px] font-mono"
                  >
                    {layer.temporalScale}
                  </text>
                </g>
              );
            })}

            {/* Connections */}
            {connections.map((conn) => {
              const from = nodePositions.get(conn.fromMechanismId);
              const to = nodePositions.get(conn.toMechanismId);
              if (!from || !to) return null;
              const highlighted =
                conn.fromMechanismId === selectedMechId || conn.toMechanismId === selectedMechId;
              const midX = (from.x + to.x) / 2 + (from.x === to.x ? 45 : 0);
              const midY = (from.y + to.y) / 2;
              const dash =
                conn.signalType === 'Feedback' || conn.signalType === 'Memory Replay'
                  ? '5 4'
                  : conn.signalType === 'Modulatory'
                  ? '2 3'
                  : undefined;
              return (
                <path
                  key={conn.id}
                  d={`M ${from.x} ${from.y} Q ${midX} ${midY - 14} ${to.x} ${to.y}`}
                  fill="none"
                  className={signalStroke(conn.signalType)}
                  strokeWidth={highlighted ? 2.4 : 1.25}
                  strokeOpacity={highlighted ? 0.95 : 0.4}
                  strokeDasharray={dash}
                />
              );
            })}

            {/* Mechanism Nodes */}
            {FIFTEEN_MECHANISMS.map((m) => {
              const pos = nodePositions.get(m.id);
              if (!pos) return null;
              const inPreset = activeSet.has(m.id);
              const isSelected = m.id === selectedMechId;
              const w = 158;
              const h = 44;
              const shortTitle = m.name.length > 22 ? `${m.name.slice(0, 21)}…` : m.name;
              return (
                <g
                  key={m.id}
                  transform={`translate(${pos.x - w / 2}, ${pos.y - h / 2})`}
                  onClick={() => setSelectedMechId(m.id)}
                  className="cursor-pointer"
                >
                  <title>{`M${String(m.number).padStart(2, '0')}: ${m.name} (Layer ${m.layerId})`}</title>
                  <rect
                    width={w}
                    height={h}
                    rx={5}
                    className={
                      isSelected
                        ? 'fill-blue-700 dark:fill-sky-600 stroke-blue-900 dark:stroke-sky-300'
                        : inPreset
                        ? 'fill-white dark:fill-[#161F2E] stroke-blue-600/60 dark:stroke-sky-400/60'
                        : 'fill-slate-100/80 dark:fill-[#111827] stroke-slate-300 dark:stroke-slate-700'
                    }
                    strokeWidth={isSelected ? 1.8 : 1}
                  />
                  <text
                    x={10}
                    y={17}
                    className={`text-[9.5px] font-mono ${
                      isSelected
                        ? 'fill-blue-100'
                        : inPreset
                        ? 'fill-blue-700 dark:fill-sky-400'
                        : 'fill-slate-400'
                    }`}
                  >
                    M{String(m.number).padStart(2, '0')} · {inPreset ? 'ACTIVE' : 'OPTIONAL'}
                  </text>
                  <text
                    x={10}
                    y={32}
                    className={`text-[10.5px] font-medium ${
                      isSelected
                        ? 'fill-white'
                        : inPreset
                        ? 'fill-slate-900 dark:fill-slate-100'
                        : 'fill-slate-500 dark:fill-slate-400'
                    }`}
                  >
                    {shortTitle}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {showMermaid && (
        <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Mermaid Diagram Specification
            </h2>
            <button
              type="button"
              onClick={() => downloadFile('crl-architecture.mmd', mermaidSpec, 'text/plain')}
              className="text-xs text-blue-700 dark:text-sky-400 hover:underline"
            >
              Download .mmd
            </button>
          </div>
          <pre className="text-xs font-mono bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 rounded p-3 overflow-x-auto text-slate-700 dark:text-slate-300">
            {mermaidSpec}
          </pre>
        </section>
      )}

      {/* Inspector + Add Connection Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="text-xs font-mono text-slate-500">
              Selected Node · M{String(selectedMech.number).padStart(2, '0')} · Layer{' '}
              {selectedMech.layerId}
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {selectedMech.name}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {selectedMech.computationalInterpretation}
            </p>
            <div className="mt-2 text-xs text-slate-500">
              <span className={confidenceTone(selectedMech.biologicalConfidence)}>
                Bio: {selectedMech.biologicalConfidence}
              </span>
              {' · '}
              <span className={confidenceTone(selectedMech.aiApplicabilityConfidence)}>
                AI: {selectedMech.aiApplicabilityConfidence}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Preset Missing Capabilities ({preset.name})
            </h3>
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-400">
              {preset.missingCapabilities.map((cap) => (
                <li key={cap}>{cap}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Active Inter-Layer Connections ({connections.length})
            </h3>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto text-xs">
              {connections.map((c) => (
                <li key={c.id} className="py-2 flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium text-slate-800 dark:text-slate-200">
                      {mechName(c.fromMechanismId)} → {mechName(c.toMechanismId)}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      <span className="font-mono">{c.signalType}</span> · {c.label}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onDeleteConnection(c.id)}
                    aria-label={`Remove connection ${c.label}`}
                    className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <form
          onSubmit={handleAddConnection}
          className="lg:col-span-6 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Connect Computational Components
          </h2>
          {connError && (
            <p role="alert" className="text-xs text-rose-700 dark:text-rose-400">
              {connError}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="conn-from" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                From Mechanism
              </label>
              <select
                id="conn-from"
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                className="w-full h-9 px-2.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                {FIFTEEN_MECHANISMS.map((m) => (
                  <option key={m.id} value={m.id}>
                    L{m.layerId} · M{m.number}: {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="conn-to" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                To Mechanism
              </label>
              <select
                id="conn-to"
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="w-full h-9 px-2.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                {FIFTEEN_MECHANISMS.map((m) => (
                  <option key={m.id} value={m.id}>
                    L{m.layerId} · M{m.number}: {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="conn-type" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Signal Type
              </label>
              <select
                id="conn-type"
                value={signalType}
                onChange={(e) =>
                  setSignalType(e.target.value as ArchitectureConnection['signalType'])
                }
                className="w-full h-9 px-2.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              >
                <option value="Feedforward">Feedforward</option>
                <option value="Feedback">Feedback</option>
                <option value="Modulatory">Modulatory</option>
                <option value="Memory Replay">Memory Replay</option>
              </select>
            </div>
            <div>
              <label htmlFor="conn-label" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Signal Label
              </label>
              <input
                id="conn-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g., Uncertainty gain modulation"
                className="w-full h-9 px-3 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label htmlFor="conn-rationale" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Mechanistic Rationale
            </label>
            <textarea
              id="conn-rationale"
              rows={2}
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              placeholder="Explain why these modules exchange information and what happens if ablated..."
              className="w-full p-2.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Connection</span>
          </button>
        </form>
      </div>
    </div>
  );
}
