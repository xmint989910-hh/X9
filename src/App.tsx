import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Cpu,
  FlaskConical,
  TestTubes,
  Network,
  Database,
  FileText,
  Settings,
  Menu,
  X,
  Moon,
  Sun,
} from 'lucide-react';
import type { LabDatabase, MechanismRecord, NavSection } from './types/research';
import { createSeedDatabase } from './data/seedData';
import { labApi, type ServerCapabilities } from './services/api';
import { evaluateMetacognitiveGate } from './utils/researchLogic';
import { DashboardView } from './components/DashboardView';
import { EvidenceView } from './components/EvidenceView';
import { MechanismsView } from './components/MechanismsView';
import { HypothesesView } from './components/HypothesesView';
import { ExperimentsView } from './components/ExperimentsView';
import { ArchitectureView } from './components/ArchitectureView';
import { MemoryView } from './components/MemoryView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Research Dashboard', icon: LayoutDashboard },
  { id: 'evidence', label: 'Scientific Evidence', icon: BookOpen },
  { id: 'mechanisms', label: 'Mechanism Explorer', icon: Cpu },
  { id: 'hypotheses', label: 'Hypothesis Laboratory', icon: FlaskConical },
  { id: 'experiments', label: 'Experiment Designer', icon: TestTubes },
  { id: 'architecture', label: 'Cognitive Architecture', icon: Network },
  { id: 'memory', label: 'Research Memory', icon: Database },
  { id: 'reports', label: 'Research Reports', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const LOCAL_CACHE_KEY = 'crl_database_cache_v2';

function isValidClientDatabase(value: unknown): value is LabDatabase {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<LabDatabase>;
  return (
    Array.isArray(candidate.projects) &&
    candidate.projects.length > 0 &&
    Array.isArray(candidate.evidence) &&
    Array.isArray(candidate.hypotheses) &&
    Array.isArray(candidate.experiments) &&
    Array.isArray(candidate.memory) &&
    Array.isArray(candidate.connections) &&
    typeof candidate.settings === 'object' &&
    candidate.settings !== null
  );
}

function saveLocalCache(db: LabDatabase): void {
  try {
    window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('[CRL Cache] Failed to write localStorage backup:', err);
  }
}

function loadLocalCache(): LabDatabase | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (isValidClientDatabase(parsed)) {
      return parsed;
    }
    window.localStorage.removeItem(LOCAL_CACHE_KEY);
    return null;
  } catch (err) {
    console.error('[CRL Cache] Corrupt localStorage backup ignored:', err);
    try {
      window.localStorage.removeItem(LOCAL_CACHE_KEY);
    } catch {
      // Ignore storage cleanup errors
    }
    return null;
  }
}

export default function App() {
  const [db, setDb] = useState<LabDatabase | null>(null);
  const [capabilities, setCapabilities] = useState<ServerCapabilities>({
    geminiConfigured: false,
    model: 'gemini-4-hydrogen',
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<{
    source: 'localStorage' | 'seed';
    reason: string;
  } | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [section, setSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [preselectedMechanism, setPreselectedMechanism] = useState<MechanismRecord | null>(null);
  const [preselectedHypothesisId, setPreselectedHypothesisId] = useState<string | null>(null);

  const applyServerDb = useCallback((nextDb: LabDatabase) => {
    setDb(nextDb);
    setFallbackNotice(null);
    setLoadError(null);
    saveLocalCache(nextDb);
  }, []);

  const fetchDb = useCallback(async () => {
    setRetrying(true);
    try {
      setLoadError(null);
      const res = await labApi.getDatabase();
      if (!isValidClientDatabase(res?.db)) {
        throw new Error('Server returned an incomplete or corrupted database payload.');
      }
      applyServerDb(res.db);
      if (res.capabilities) {
        setCapabilities(res.capabilities);
      }
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Unable to reach CRL server.';
      console.error('[CRL Frontend] Could not load research database from server:', err);

      const cached = loadLocalCache();
      if (cached) {
        setDb(cached);
        setFallbackNotice({ source: 'localStorage', reason });
        setLoadError(null);
      } else {
        try {
          const seed = createSeedDatabase();
          setDb(seed);
          saveLocalCache(seed);
          setFallbackNotice({ source: 'seed', reason });
          setLoadError(null);
        } catch (seedErr) {
          console.error('[CRL Frontend] Failed to initialize fallback seed database:', seedErr);
          setLoadError(reason);
        }
      }
    } finally {
      setLoading(false);
      setRetrying(false);
    }
  }, [applyServerDb]);

  const handleResetDatabase = useCallback(async () => {
    setResetting(true);
    try {
      const res = await labApi.resetDatabase();
      if (!isValidClientDatabase(res?.db)) {
        throw new Error('Server reset returned an invalid database payload.');
      }
      applyServerDb(res.db);
    } catch (err) {
      const reason = err instanceof Error ? err.message : 'Server reset failed.';
      console.error('[CRL Frontend] Backend database reset failed; resetting local seed copy:', err);
      const seed = createSeedDatabase();
      saveLocalCache(seed);
      setDb(seed);
      setLoadError(null);
      setFallbackNotice({
        source: 'seed',
        reason: `Reset loaded locally because server was unreachable (${reason}).`,
      });
    } finally {
      setLoading(false);
      setResetting(false);
    }
  }, [applyServerDb]);

  useEffect(() => {
    void fetchDb();
  }, [fetchDb]);

  // Synchronize .dark class on <html> with persisted setting
  useEffect(() => {
    if (!db) return;
    const isDark = db.settings.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
  }, [db]);

  const activeProject = useMemo(() => {
    if (!db) return null;
    return db.projects.find((p) => p.id === db.activeProjectId) || db.projects[0] || null;
  }, [db]);

  const projectEvidence = useMemo(
    () => (db && activeProject ? db.evidence.filter((e) => e.projectId === activeProject.id) : []),
    [db, activeProject]
  );
  const projectHypotheses = useMemo(
    () =>
      db && activeProject ? db.hypotheses.filter((h) => h.projectId === activeProject.id) : [],
    [db, activeProject]
  );
  const projectExperiments = useMemo(
    () =>
      db && activeProject ? db.experiments.filter((e) => e.projectId === activeProject.id) : [],
    [db, activeProject]
  );
  const projectMemory = useMemo(
    () => (db && activeProject ? db.memory.filter((m) => m.projectId === activeProject.id) : []),
    [db, activeProject]
  );
  const projectConnections = useMemo(
    () =>
      db && activeProject ? db.connections.filter((c) => c.projectId === activeProject.id) : [],
    [db, activeProject]
  );

  const metrics = useMemo(
    () =>
      evaluateMetacognitiveGate(
        {
          evidence: projectEvidence,
          hypotheses: projectHypotheses,
          experiments: projectExperiments,
          memory: projectMemory,
        },
        db?.settings.abstentionThreshold ?? 0.65
      ),
    [projectEvidence, projectHypotheses, projectExperiments, projectMemory, db]
  );

  const toggleTheme = async () => {
    if (!db) return;
    const next = db.settings.theme === 'dark' ? 'light' : 'dark';
    try {
      const res = await labApi.updateSettings({ theme: next });
      applyServerDb(res.db);
    } catch (err) {
      console.error('[CRL Frontend] Theme update failed on server; applying locally:', err);
      const localNext: LabDatabase = { ...db, settings: { ...db.settings, theme: next } };
      setDb(localNext);
      saveLocalCache(localNext);
    }
  };

  const navigate = (next: NavSection) => {
    setSection(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B0F17] text-slate-600 dark:text-slate-400 text-sm font-mono">
        Loading Cognitive Research Lab...
      </div>
    );
  }

  if (loadError || !db || !activeProject) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B0F17] p-6">
        <div className="max-w-md w-full bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Could not load research database
          </h1>
          <p className="text-sm text-rose-700 dark:text-rose-400">
            {loadError || 'Database state is unavailable.'}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={retrying || resetting}
              onClick={() => {
                setLoading(true);
                void fetchDb();
              }}
              className="px-4 py-2 text-sm font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50"
            >
              {retrying ? 'Retrying...' : 'Retry'}
            </button>
            <button
              type="button"
              disabled={retrying || resetting}
              onClick={() => void handleResetDatabase()}
              className="px-4 py-2 text-sm font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
            >
              {resetting ? 'Resetting...' : 'Reset Database'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentNavLabel = NAV_ITEMS.find((n) => n.id === section)?.label || 'Research Dashboard';

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
      {/* Desktop Persistent Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] sticky top-0 h-screen">
        <div className="h-14 px-5 flex items-center border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap"
          >
            Cognitive Research Lab
          </button>
        </div>

        <nav aria-label="Primary research navigation" className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-100 dark:bg-[#1F2937] text-blue-700 dark:text-sky-400 font-medium'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate" title={activeProject.title}>
            Active: {activeProject.title}
          </div>
          <button
            type="button"
            onClick={() => void toggleTheme()}
            className="w-full flex items-center justify-between px-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <span>{db.settings.theme === 'dark' ? 'Dark theme' : 'Light theme'}</span>
            {db.settings.theme === 'dark' ? (
              <Moon className="w-3.5 h-3.5" />
            ) : (
              <Sun className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-[#111827] h-full border-r border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Cognitive Research Lab
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav aria-label="Mobile research navigation" className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-md ${
                      active
                        ? 'bg-slate-100 dark:bg-[#1F2937] text-blue-700 dark:text-sky-400 font-medium'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Top Header Bar */}
        <header className="no-print h-14 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
              <span className="hidden sm:inline">CRL / </span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {currentNavLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void toggleTheme()}
              aria-label={`Switch to ${db.settings.theme === 'dark' ? 'light' : 'dark'} theme`}
              className="lg:hidden p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {db.settings.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('reports')}
              className="h-8 px-3 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Export Report
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {fallbackNotice && (
            <div
              role="alert"
              className="no-print mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-950 dark:text-amber-200"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="font-semibold">
                  Offline fallback active ({fallbackNotice.source === 'localStorage' ? 'cached browser snapshot' : 'Revision 2 seed data'})
                </div>
                <div className="text-amber-800 dark:text-amber-300 break-words">
                  Could not load live server database: {fallbackNotice.reason}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={retrying || resetting}
                  onClick={() => void fetchDb()}
                  className="h-8 px-3 text-xs font-medium rounded-md bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-50 whitespace-nowrap"
                >
                  {retrying ? 'Retrying...' : 'Retry'}
                </button>
                <button
                  type="button"
                  disabled={retrying || resetting}
                  onClick={() => void handleResetDatabase()}
                  className="h-8 px-3 text-xs font-medium rounded-md border border-amber-400 dark:border-amber-700 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100 hover:bg-amber-100/60 dark:hover:bg-amber-900/40 disabled:opacity-50 whitespace-nowrap"
                >
                  {resetting ? 'Resetting...' : 'Reset Database'}
                </button>
              </div>
            </div>
          )}

          {section === 'dashboard' && (
            <DashboardView
              project={activeProject}
              projects={db.projects}
              evidence={projectEvidence}
              hypotheses={projectHypotheses}
              experiments={projectExperiments}
              memory={projectMemory}
              metrics={metrics}
              geminiConfigured={capabilities.geminiConfigured}
              showDemoBadges={db.settings.showDemonstrationBadges}
              onSelectProject={async (projectId) => {
                const res = await labApi.setActiveProject(projectId);
                applyServerDb(res.db);
              }}
              onCreateProject={async (payload) => {
                const res = await labApi.createProject(payload);
                applyServerDb(res.db);
              }}
              onUploadDocument={async (payload) => {
                const res = await labApi.uploadDocument(activeProject.id, payload);
                applyServerDb(res.db);
              }}
              onRunInvestigation={async (payload) => {
                const res = await labApi.runAiInvestigation({
                  projectId: activeProject.id,
                  ...payload,
                });
                applyServerDb(res.db);
              }}
              onRunAiMetacognition={async () => {
                const res = await labApi.runAiMetacognition(activeProject.id);
                return res.audit;
              }}
              onNavigate={navigate}
            />
          )}

          {section === 'evidence' && (
            <EvidenceView
              projectId={activeProject.id}
              claims={projectEvidence}
              showDemoBadges={db.settings.showDemonstrationBadges}
              onCreateClaim={async (payload) => {
                const res = await labApi.createEvidence(payload);
                applyServerDb(res.db);
              }}
              onDeleteClaim={async (id) => {
                const res = await labApi.deleteEvidence(id);
                applyServerDb(res.db);
              }}
            />
          )}

          {section === 'mechanisms' && (
            <MechanismsView
              onProposeHypothesisForMechanism={(mech) => {
                setPreselectedMechanism(mech);
                navigate('hypotheses');
              }}
            />
          )}

          {section === 'hypotheses' && (
            <HypothesesView
              key={preselectedMechanism?.id || 'default-hyp'}
              projectId={activeProject.id}
              hypotheses={projectHypotheses}
              showDemoBadges={db.settings.showDemonstrationBadges}
              preselectedMechanism={preselectedMechanism}
              onClearPreselectedMechanism={() => setPreselectedMechanism(null)}
              onCreateHypothesis={async (payload) => {
                const res = await labApi.createHypothesis(payload);
                applyServerDb(res.db);
              }}
              onUpdateHypothesis={async (id, payload) => {
                const res = await labApi.updateHypothesis(id, payload);
                applyServerDb(res.db);
              }}
              onGenerateAiHypothesis={async (payload) => {
                const res = await labApi.generateAiHypothesis({
                  projectId: activeProject.id,
                  ...payload,
                });
                applyServerDb(res.db);
              }}
              onDesignExperimentFor={(hypId) => {
                setPreselectedHypothesisId(hypId);
                navigate('experiments');
              }}
            />
          )}

          {section === 'experiments' && (
            <ExperimentsView
              key={preselectedHypothesisId || 'default-exp'}
              projectId={activeProject.id}
              experiments={projectExperiments}
              hypotheses={projectHypotheses}
              preselectedHypothesisId={preselectedHypothesisId}
              showDemoBadges={db.settings.showDemonstrationBadges}
              onClearPreselected={() => setPreselectedHypothesisId(null)}
              onCreateExperiment={async (payload) => {
                const res = await labApi.createExperiment(payload);
                applyServerDb(res.db);
              }}
              onUpdateExperiment={async (id, payload) => {
                const res = await labApi.updateExperiment(id, payload);
                applyServerDb(res.db);
              }}
              onGenerateAiExperiment={async (payload) => {
                const res = await labApi.generateAiExperiment(payload);
                applyServerDb(res.db);
              }}
            />
          )}

          {section === 'architecture' && (
            <ArchitectureView
              projectId={activeProject.id}
              connections={projectConnections}
              onCreateConnection={async (payload) => {
                const res = await labApi.createConnection(payload);
                applyServerDb(res.db);
              }}
              onDeleteConnection={async (id) => {
                const res = await labApi.deleteConnection(id);
                applyServerDb(res.db);
              }}
            />
          )}

          {section === 'memory' && (
            <MemoryView
              projectId={activeProject.id}
              items={projectMemory}
              requireIndependentVerification={db.settings.requireIndependentVerification}
              onCreateMemory={async (payload) => {
                const res = await labApi.createMemory(payload);
                applyServerDb(res.db);
              }}
              onUpdateMemory={async (id, payload) => {
                const res = await labApi.updateMemory(id, payload);
                applyServerDb(res.db);
              }}
              onRunAdaptiveReplay={async (itemIds) => {
                const res = await labApi.runAdaptiveReplay(activeProject.id, itemIds);
                applyServerDb(res.db);
              }}
            />
          )}

          {section === 'reports' && (
            <ReportsView
              project={activeProject}
              evidence={projectEvidence}
              hypotheses={projectHypotheses}
              experiments={projectExperiments}
              metrics={metrics}
            />
          )}

          {section === 'settings' && (
            <SettingsView
              settings={db.settings}
              geminiConfigured={capabilities.geminiConfigured}
              modelName={capabilities.model}
              onUpdateSettings={async (patch) => {
                const res = await labApi.updateSettings(patch);
                applyServerDb(res.db);
              }}
              onResetDatabase={handleResetDatabase}
            />
          )}
        </main>
      </div>
    </div>
  );
}
