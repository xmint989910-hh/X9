import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  FileText,
  FolderPlus,
  Play,
  RefreshCw,
  Upload,
  AlertCircle,
  Check,
  Clock,
} from 'lucide-react';
import {
  SCIENTIFIC_DISCIPLINES,
  type EvidenceClaim,
  type ExperimentRecord,
  type HypothesisRecord,
  type MemoryItem,
  type MetacognitiveMetrics,
  type NavSection,
  type ResearchProject,
  type ScientificDiscipline,
} from '../types/research';
import { validateResearchQuestion } from '../utils/researchLogic';
import { ConfidenceMatrixChart, MetacognitiveRadarChart, verdictTone } from './ScientificCharts';

interface DashboardViewProps {
  project: ResearchProject;
  projects: ResearchProject[];
  evidence: EvidenceClaim[];
  hypotheses: HypothesisRecord[];
  experiments: ExperimentRecord[];
  memory: MemoryItem[];
  metrics: MetacognitiveMetrics;
  geminiConfigured: boolean;
  showDemoBadges: boolean;
  onSelectProject: (projectId: string) => Promise<void>;
  onCreateProject: (payload: {
    title: string;
    question: string;
    objective: string;
    disciplines: ScientificDiscipline[];
  }) => Promise<void>;
  onUploadDocument: (payload: {
    name: string;
    mimeType: string;
    sizeBytes: number;
    content: string;
  }) => Promise<void>;
  onRunInvestigation: (payload: {
    question: string;
    objective: string;
    disciplines: ScientificDiscipline[];
  }) => Promise<void>;
  onRunAiMetacognition: () => Promise<{
    critique: string;
    blindSpots: string[];
    shouldAbstain: boolean;
    recommendedNextStep: string;
  }>;
  onNavigate: (section: NavSection) => void;
}

export function DashboardView({
  project,
  projects,
  evidence,
  hypotheses,
  experiments,
  memory,
  metrics,
  geminiConfigured,
  showDemoBadges,
  onSelectProject,
  onCreateProject,
  onUploadDocument,
  onRunInvestigation,
  onRunAiMetacognition,
  onNavigate,
}: DashboardViewProps) {
  const [question, setQuestion] = useState(project.question);
  const [objective, setObjective] = useState(project.objective);
  const [selectedDisciplines, setSelectedDisciplines] = useState<ScientificDiscipline[]>(
    project.disciplines
  );
  const [activeStageTab, setActiveStageTab] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [runningAi, setRunningAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [showNewProjectForm, setShowNewProjectForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [newObjective, setNewObjective] = useState('');
  const [newFormError, setNewFormError] = useState<string | null>(null);
  const [creatingProject, setCreatingProject] = useState(false);

  const [auditing, setAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<{
    critique: string;
    blindSpots: string[];
    shouldAbstain: boolean;
    recommendedNextStep: string;
  } | null>(null);

  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const latestInv = project.investigations[0];

  const toggleDiscipline = (disc: ScientificDiscipline) => {
    setSelectedDisciplines((prev) =>
      prev.includes(disc) ? prev.filter((d) => d !== disc) : [...prev, disc]
    );
  };

  const handleRunInvestigation = async (e: FormEvent) => {
    e.preventDefault();
    setAiError(null);
    const check = validateResearchQuestion(question, objective, selectedDisciplines);
    if (!check.valid) {
      setValidationError(check.errors.join(' '));
      return;
    }
    setValidationError(null);
    setRunningAi(true);
    try {
      await onRunInvestigation({ question, objective, disciplines: selectedDisciplines });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Investigation failed.');
    } finally {
      setRunningAi(false);
    }
  };

  const handleCreateProject = async (e: FormEvent) => {
    e.preventDefault();
    setNewFormError(null);
    if (newTitle.trim().length < 4) {
      setNewFormError('Project title must be at least 4 characters.');
      return;
    }
    const check = validateResearchQuestion(
      newQuestion,
      newObjective,
      selectedDisciplines.length ? selectedDisciplines : ['Neuroscience', 'Computer Science']
    );
    if (!check.valid) {
      setNewFormError(check.errors.join(' '));
      return;
    }
    setCreatingProject(true);
    try {
      await onCreateProject({
        title: newTitle.trim(),
        question: newQuestion.trim(),
        objective: newObjective.trim(),
        disciplines: selectedDisciplines.length
          ? selectedDisciplines
          : ['Neuroscience', 'Computer Science'],
      });
      setQuestion(newQuestion.trim());
      setObjective(newObjective.trim());
      setNewTitle('');
      setNewQuestion('');
      setNewObjective('');
      setShowNewProjectForm(false);
    } catch (err) {
      setNewFormError(err instanceof Error ? err.message : 'Could not create project.');
    } finally {
      setCreatingProject(false);
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadNotice(null);
    if (file.size > 2_000_000) {
      setUploadNotice('File exceeds 2 MB limit for excerpt ingestion.');
      return;
    }
    try {
      const isText = file.type.startsWith('text/') || /\.(md|txt|csv|json|bib|tex)$/i.test(file.name);
      const content = isText ? await file.text() : '';
      await onUploadDocument({
        name: file.name,
        mimeType: file.type || 'text/plain',
        sizeBytes: file.size,
        content,
      });
      setUploadNotice(
        isText
          ? `Attached "${file.name}" and extracted text for investigations.`
          : `Attached "${file.name}" metadata. Binary PDF/DOCX text extraction is unavailable locally.`
      );
      e.target.value = '';
    } catch (err) {
      setUploadNotice(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const handleAudit = async () => {
    setAuditing(true);
    setAiError(null);
    try {
      const res = await onRunAiMetacognition();
      setAuditResult(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Metacognitive audit failed.');
    } finally {
      setAuditing(false);
    }
  };

  const semanticVerified = memory.filter((m) => m.system === 'semantic' && m.isVerified).length;

  return (
    <div className="space-y-8">
      {/* Header & Project Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>Research Command Center</span>
            <span aria-hidden="true">·</span>
            <span>{project.status}</span>
            {project.revision && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-medium text-slate-700 dark:text-slate-200">
                  {project.revision}
                </span>
              </>
            )}
            {showDemoBadges && project.isDemonstration && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-blue-700 dark:text-sky-400">
                  Demonstration seed data
                </span>
              </>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            {project.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Interdisciplinary inquiry platform transforming scientific mechanisms into falsifiable
            AI hypotheses and controlled experimental protocols. Does not claim AGI has been achieved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <label htmlFor="project-switcher" className="text-xs text-slate-500 dark:text-slate-400">
              Project
            </label>
            <select
              id="project-switcher"
              value={project.id}
              onChange={(e) => {
                const chosen = projects.find((p) => p.id === e.target.value);
                if (chosen) {
                  setQuestion(chosen.question);
                  setObjective(chosen.objective);
                  setSelectedDisciplines(chosen.disciplines);
                }
                void onSelectProject(e.target.value);
              }}
              className="h-9 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 max-w-[240px]"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => setShowNewProjectForm((v) => !v)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 text-sm font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <FolderPlus className="w-4 h-4" />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* New Project Form */}
      {showNewProjectForm && (
        <form
          onSubmit={handleCreateProject}
          className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Create Research Project
            </h2>
            <button
              type="button"
              onClick={() => setShowNewProjectForm(false)}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Cancel
            </button>
          </div>
          {newFormError && (
            <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">
              {newFormError}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="new-proj-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Project Title
              </label>
              <input
                id="new-proj-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Bio-Inspired Spatial Memory Consolidation"
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              />
            </div>
            <div>
              <label htmlFor="new-proj-obj" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Research Objective
              </label>
              <input
                id="new-proj-obj"
                type="text"
                value={newObjective}
                onChange={(e) => setNewObjective(e.target.value)}
                placeholder="Measurable goal of this investigation"
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              />
            </div>
          </div>
          <div>
            <label htmlFor="new-proj-question" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Primary Research Question
            </label>
            <textarea
              id="new-proj-question"
              rows={2}
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Formulate a testable, interdisciplinary research question..."
              className="w-full p-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewProjectForm(false)}
              className="px-4 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingProject}
              className="px-4 py-2 text-sm font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50"
            >
              {creatingProject ? 'Creating...' : 'Save Project'}
            </button>
          </div>
        </form>
      )}

      {/* Key Quantitative Strip (clean hairline grid, tabular figures) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#111827] overflow-hidden">
        <button
          type="button"
          onClick={() => onNavigate('evidence')}
          className="p-5 text-left border-b lg:border-b-0 border-r border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
        >
          <div className="text-xs text-slate-500 dark:text-slate-400">Evidence claims</div>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-50">
              {evidence.length}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {metrics.contradictionCoverage}% counter-evidence
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('hypotheses')}
          className="p-5 text-left border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
        >
          <div className="text-xs text-slate-500 dark:text-slate-400">AI hypotheses</div>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-50">
              {hypotheses.length}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {metrics.falsifiabilityCoverage}% falsifiable
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('experiments')}
          className="p-5 text-left border-r border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
        >
          <div className="text-xs text-slate-500 dark:text-slate-400">Controlled experiments</div>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-50">
              {experiments.length}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {metrics.proposedExperimentCount} proposed · {metrics.executedExperimentCount} executed
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('memory')}
          className="p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
        >
          <div className="text-xs text-slate-500 dark:text-slate-400">Verified semantic memory</div>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-50">
              {semanticVerified}
            </span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              of {memory.length} total traces
            </span>
          </div>
        </button>
      </div>

      {/* Main Split: Investigation Console + Metacognitive Research Controller */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Interdisciplinary Investigation Console */}
        <section className="xl:col-span-7 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Interdisciplinary Research Engine
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Runs the six-stage methodology and thirteen-step reasoning pipeline using structured server-side Gemini synthesis.
              </p>
            </div>
          </div>

          <form onSubmit={handleRunInvestigation} className="space-y-4">
            <div>
              <label
                htmlFor="cmd-question"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Research Question
              </label>
              <textarea
                id="cmd-question"
                rows={3}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="w-full p-3 text-sm leading-relaxed rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              />
            </div>

            <div>
              <label
                htmlFor="cmd-objective"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Research Objective
              </label>
              <input
                id="cmd-objective"
                type="text"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Target Scientific Disciplines ({selectedDisciplines.length} selected)
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SCIENTIFIC_DISCIPLINES.map((disc) => {
                  const active = selectedDisciplines.includes(disc);
                  return (
                    <button
                      key={disc}
                      type="button"
                      onClick={() => toggleDiscipline(disc)}
                      aria-pressed={active}
                      className={`px-2.5 py-1 text-xs rounded-md border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-blue-700 text-white border-blue-700 dark:bg-sky-600 dark:border-sky-600'
                          : 'bg-white dark:bg-[#0B0F17] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      {disc}
                    </button>
                  );
                })}
              </div>
            </div>

            {validationError && (
              <div role="alert" className="flex items-start gap-2 text-sm text-rose-700 dark:text-rose-400">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {aiError && (
              <div role="alert" className="p-3 rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-sm text-rose-800 dark:text-rose-300">
                {aiError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {geminiConfigured
                  ? 'Live Gemini reasoning available via server proxy.'
                  : 'GEMINI_API_KEY not detected — configure in Secrets for live synthesis.'}
              </div>
              <button
                type="submit"
                disabled={runningAi}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {runningAi ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Running 6-Stage Pipeline...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Run Investigation</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Attached Research Documents */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Project Documents ({project.documents.length})
              </h3>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Source</span>
                <input
                  type="file"
                  accept=".txt,.md,.csv,.json,.bib,.tex,.pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>
            {uploadNotice && (
              <p className="text-xs text-blue-700 dark:text-sky-400">{uploadNotice}</p>
            )}
            {project.documents.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No source files attached yet. Upload Markdown, plain text, BibTeX, CSV, or JSON excerpts to ground investigations.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {project.documents.map((doc) => (
                  <li key={doc.id} className="py-2.5 flex items-start gap-2.5">
                    <FileText className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                          {doc.name}
                        </span>
                        <span className="font-mono text-slate-400 shrink-0">
                          {(doc.sizeBytes / 1024).toFixed(1)} KB
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                        {doc.excerpt}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Right: Metacognitive Research Controller */}
        <section className="xl:col-span-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Metacognitive Controller
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Separates empirical verification from model-generated confidence.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAudit}
              disabled={auditing}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {auditing ? 'Auditing...' : 'Run AI Audit'}
            </button>
          </div>

          <div className="space-y-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Controller verdict</div>
                <div className={`text-lg font-semibold mt-0.5 ${verdictTone(metrics.verdict)}`}>
                  {metrics.verdict}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500 dark:text-slate-400">Overall scientific readiness</div>
                <div className="text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                  {metrics.compositeReadiness}%
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Protocol readiness (40% wt)</span>
                <div className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {metrics.protocolReadiness}%
                </div>
              </div>
              <div className="text-right">
                <span className="text-slate-500 dark:text-slate-400">Empirical verification (60% wt)</span>
                <div className="font-mono font-semibold tabular-nums text-amber-700 dark:text-amber-400 mt-0.5">
                  {metrics.empiricalVerification}% ({metrics.executedExperimentCount}/{metrics.proposedExperimentCount + metrics.executedExperimentCount} run)
                </div>
              </div>
            </div>
          </div>

          <MetacognitiveRadarChart metrics={metrics} />

          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {metrics.rationale}
          </p>

          {metrics.breakdown && metrics.breakdown.length > 0 && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-medium text-slate-800 dark:text-slate-200 mb-1.5">
                Transparent protocol readiness breakdown
              </div>
              <table className="w-full text-[11px] font-mono tabular-nums border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-left">
                    <th className="py-1 pr-2 font-normal">Criterion</th>
                    <th className="py-1 pr-2 font-normal text-right">Wt</th>
                    <th className="py-1 pr-2 font-normal text-right">Raw</th>
                    <th className="py-1 font-normal text-right">Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-slate-700 dark:text-slate-300">
                  {metrics.breakdown.map((row) => (
                    <tr key={row.key} title={row.formulaNote}>
                      <td className="py-1 pr-2 font-sans text-slate-700 dark:text-slate-300">
                        {row.label}
                      </td>
                      <td className="py-1 pr-2 text-right text-slate-500 dark:text-slate-400">
                        {Math.round(row.weight * 100)}%
                      </td>
                      <td className="py-1 pr-2 text-right text-slate-500 dark:text-slate-400">
                        {row.numerator}/{row.denominator}
                      </td>
                      <td className="py-1 text-right font-semibold text-slate-900 dark:text-slate-100">
                        {row.score}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {metrics.recommendedActions.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                Required controller actions
              </div>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
                {metrics.recommendedActions.map((act) => (
                  <li key={act}>{act}</li>
                ))}
              </ul>
            </div>
          )}

          {auditResult && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="font-medium text-slate-900 dark:text-slate-100">
                Live AI Metacognitive Critique · Abstain recommended:{' '}
                <span className="font-mono">{auditResult.shouldAbstain ? 'Yes' : 'No'}</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {auditResult.critique}
              </p>
              {auditResult.blindSpots.length > 0 && (
                <ul className="list-disc pl-4 text-slate-500 dark:text-slate-400 space-y-0.5">
                  {auditResult.blindSpots.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Six-Stage Scientific Research Methodology Output */}
      {latestInv ? (
        <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Latest Six-Stage Investigation
              </h2>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                <span>{latestInv.sourceLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{latestInv.createdAt.slice(0, 10)}</span>
                <span aria-hidden="true">·</span>
                <span>{project.investigations.length} recorded run(s)</span>
              </div>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Six scientific investigation stages"
            className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-[#0B0F17] rounded-md"
          >
            {(
              [
                [1, '1. Empirical'],
                [2, '2. Mechanistic'],
                [3, '3. Synthesis'],
                [4, '4. Hypotheses'],
                [5, '5. Confidence'],
                [6, '6. Validation'],
              ] as const
            ).map(([stageNum, label]) => (
              <button
                key={stageNum}
                type="button"
                role="tab"
                aria-selected={activeStageTab === stageNum}
                onClick={() => setActiveStageTab(stageNum)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  activeStageTab === stageNum
                    ? 'bg-white dark:bg-[#1F2937] text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 space-y-4">
            {activeStageTab === 1 && (
              <>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  Stage 1 — Empirical Evidence Summary
                </p>
                <p>{latestInv.stage1Empirical}</p>
              </>
            )}
            {activeStageTab === 2 && (
              <>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  Stage 2 — Mechanistic Analysis
                </p>
                <p>{latestInv.stage2Mechanistic}</p>
              </>
            )}
            {activeStageTab === 3 && (
              <div className="space-y-3">
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  Stage 3 — Cross-Disciplinary Synthesis & Analogy Validation
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2 pr-4 font-medium">Disciplines</th>
                        <th className="py-2 pr-4 font-medium">Strength</th>
                        <th className="py-2 pr-4 font-medium">Shared Principle</th>
                        <th className="py-2 font-medium">Important Differences</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {latestInv.stage3Synthesis.map((link) => (
                        <tr key={link.id}>
                          <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {link.sourceDiscipline} ↔ {link.targetDiscipline}
                          </td>
                          <td className="py-3 pr-4 font-mono whitespace-nowrap">
                            <span
                              className={
                                link.strength === 'Strong'
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : link.strength === 'Partial'
                                  ? 'text-blue-700 dark:text-blue-400'
                                  : 'text-amber-700 dark:text-amber-400'
                              }
                            >
                              {link.strength}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">
                            {link.sharedPrinciple}
                          </td>
                          <td className="py-3 text-slate-500 dark:text-slate-400">
                            {link.keyDifferences}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {activeStageTab === 4 && (
              <>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  Stage 4 — AI Hypothesis Development
                </p>
                <p>{latestInv.stage4HypothesisSummary}</p>
              </>
            )}
            {activeStageTab === 5 && (
              <div className="space-y-4">
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  Stage 5 — Dual-Axis Confidence Assessment
                </p>
                <p>{latestInv.stage5ConfidenceNote}</p>
                <ConfidenceMatrixChart claims={evidence} />
              </div>
            )}
            {activeStageTab === 6 && (
              <>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  Stage 6 — Experimental Validation & Falsification
                </p>
                <p>{latestInv.stage6ValidationNote}</p>
              </>
            )}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">
            Disclosure: {latestInv.limitationsDisclosure}
          </p>
        </section>
      ) : (
        <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 text-sm text-slate-500 dark:text-slate-400">
          No six-stage investigation has been executed for this project yet. Use the Research Engine above to generate one, or add empirical claims manually in Scientific Evidence.
        </section>
      )}

      {/* 13-Step Research Reasoning Pipeline Trace */}
      {latestInv && (
        <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Thirteen-Step Reasoning Pipeline Trace
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3 text-xs">
            {latestInv.pipelineTrace.map((item, idx) => (
              <li
                key={item.step}
                className="flex items-start gap-2.5 py-2 border-b border-slate-100 dark:border-slate-800/80"
              >
                <span className="font-mono text-slate-400 tabular-nums w-5 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {item.step}
                    </span>
                    {item.status === 'completed' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">{item.summary}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
