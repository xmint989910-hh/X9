import { useState } from 'react';
import { Moon, RotateCcw, Sun } from 'lucide-react';
import type { LabSettings } from '../types/research';

interface SettingsViewProps {
  settings: LabSettings;
  geminiConfigured: boolean;
  modelName: string;
  onUpdateSettings: (patch: Partial<LabSettings>) => Promise<void>;
  onResetDatabase: () => Promise<void>;
}

export function SettingsView({
  settings,
  geminiConfigured,
  modelName,
  onUpdateSettings,
  onResetDatabase,
}: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleReset = async () => {
    setResetting(true);
    try {
      await onResetDatabase();
      setConfirmReset(false);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-serif font-semibold text-slate-900 dark:text-slate-50">
          Settings & Scientific Integrity
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Configure appearance, metacognitive abstention thresholds, Gemini reasoning depth, and
          database state.
        </p>
      </div>

      {/* Appearance */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Appearance</h2>
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Color Theme
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Switch between clinical light paper mode and low-glare obsidian dark mode.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 rounded-md">
            <button
              type="button"
              onClick={() => void onUpdateSettings({ theme: 'light' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded ${
                settings.theme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => void onUpdateSettings({ theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded ${
                settings.theme === 'dark'
                  ? 'bg-[#1F2937] text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>
      </section>

      {/* Metacognitive & AI Reasoning Controls */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Metacognitive & Reasoning Parameters
        </h2>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="abstention-slider" className="font-medium text-slate-800 dark:text-slate-200">
              Abstention Readiness Threshold
            </label>
            <span className="font-mono tabular-nums text-blue-700 dark:text-sky-400">
              {Math.round(settings.abstentionThreshold * 100)}%
            </span>
          </div>
          <input
            id="abstention-slider"
            type="range"
            min={0.3}
            max={0.9}
            step={0.05}
            value={settings.abstentionThreshold}
            onChange={(e) =>
              void onUpdateSettings({ abstentionThreshold: Number(e.target.value) })
            }
            className="w-full accent-blue-700 dark:accent-sky-400"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Projects scoring below this threshold trigger “Gather More Evidence” or “Abstain”
            verdicts from the Metacognitive Controller.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Gemini Reasoning Depth
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Server-side model: <span className="font-mono">{modelName}</span> ·{' '}
              {geminiConfigured ? 'API key configured on server' : 'Configure GEMINI_API_KEY in Secrets'}
            </p>
          </div>
          <select
            aria-label="Gemini reasoning depth"
            value={settings.thinkingDepth}
            onChange={(e) =>
              void onUpdateSettings({
                thinkingDepth: e.target.value as LabSettings['thinkingDepth'],
              })
            }
            className="h-9 px-3 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100"
          >
            <option value="LOW">Low (fastest)</option>
            <option value="MEDIUM">Medium (balanced)</option>
            <option value="HIGH">High (deepest synthesis)</option>
          </select>
        </div>

        <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <label className="flex items-start gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={settings.requireIndependentVerification}
              onChange={(e) =>
                void onUpdateSettings({ requireIndependentVerification: e.target.checked })
              }
              className="mt-1"
            />
            <span>
              <span className="font-medium text-slate-800 dark:text-slate-200 block">
                Enforce Semantic Memory Verification Gate
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Blocks unverified hypotheses and speculative notes from being promoted into
                Semantic Memory.
              </span>
            </span>
          </label>

          <label className="flex items-start gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={settings.showDemonstrationBadges}
              onChange={(e) =>
                void onUpdateSettings({ showDemonstrationBadges: e.target.checked })
              }
              className="mt-1"
            />
            <span>
              <span className="font-medium text-slate-800 dark:text-slate-200 block">
                Label Demonstration Seed & Simulated Records
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Explicitly marks pre-loaded example records and unexecuted benchmark templates.
              </span>
            </span>
          </label>
        </div>
      </section>

      {/* Disclosures & Reset */}
      <section className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Known Limitations & Integrity Charter
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <li>
            External bibliographic databases (PubMed, arXiv, Crossref) are not queried live; verify
            any newly generated AI citations against primary journals before publication.
          </li>
          <li>
            Uploaded plain-text formats (`.md`, `.txt`, `.csv`, `.json`, `.bib`, `.tex`) are
            extracted automatically. Binary PDF/DOCX optical parsing is unavailable locally.
          </li>
          <li>
            Experimental protocols in the initial demonstration are pre-registered templates rather
            than executed GPU runs. Negative results are preserved without deletion.
          </li>
          <li>
            All records persist on the server in local JSON storage (`data/crl-database.json`).
          </li>
        </ul>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Restore the initial demonstration project and erase custom changes.
          </div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Demo Seed</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleReset()}
                disabled={resetting}
                className="px-3 py-1.5 text-xs font-medium rounded-md bg-rose-700 hover:bg-rose-800 text-white disabled:opacity-50"
              >
                {resetting ? 'Resetting...' : 'Confirm Reset'}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
