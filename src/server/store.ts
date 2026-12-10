import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { LabDatabase, ResearchProject } from '../types/research.ts';
import { createSeedDatabase } from '../data/seedData.ts';

const WORKSPACE_DATA_DIR = path.resolve(process.cwd(), 'data');
const WORKSPACE_DB_PATH = path.join(WORKSPACE_DATA_DIR, 'crl-database.json');
const TMP_DB_PATH = path.join(os.tmpdir(), 'crl-data', 'crl-database.json');

function resolveDefaultDbPath(): string {
  try {
    if (!fs.existsSync(WORKSPACE_DATA_DIR)) {
      fs.mkdirSync(WORKSPACE_DATA_DIR, { recursive: true });
    }
    fs.accessSync(WORKSPACE_DATA_DIR, fs.constants.W_OK);
    if (fs.existsSync(WORKSPACE_DB_PATH)) {
      fs.accessSync(WORKSPACE_DB_PATH, fs.constants.W_OK);
    }
    return WORKSPACE_DB_PATH;
  } catch {
    return TMP_DB_PATH;
  }
}

const DB_PATH = resolveDefaultDbPath();

let memoryFallbackDb: LabDatabase | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function ensureDataDir(targetPath: string = DB_PATH): void {
  const dir = path.dirname(targetPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Validates and repairs a parsed database object. If critical structure
 * (such as valid projects) is missing or corrupted, falls back cleanly
 * to the deterministic Revision 2 seed database.
 */
export function repairDatabase(raw: unknown): {
  db: LabDatabase;
  repaired: boolean;
  resetToSeed: boolean;
} {
  const seed = createSeedDatabase();
  if (!isRecord(raw) || !Array.isArray(raw.projects)) {
    return { db: seed, repaired: true, resetToSeed: true };
  }

  let repaired = false;
  const validProjects: ResearchProject[] = [];

  for (const item of raw.projects) {
    if (!isRecord(item) || typeof item.id !== 'string' || !item.id.trim() || typeof item.title !== 'string') {
      repaired = true;
      continue;
    }
    const now = new Date().toISOString();
    const project: ResearchProject = {
      ...(item as unknown as ResearchProject),
      id: item.id,
      title: item.title,
      question: typeof item.question === 'string' ? item.question : '',
      objective: typeof item.objective === 'string' ? item.objective : '',
      disciplines: Array.isArray(item.disciplines) ? item.disciplines : ['Neuroscience', 'Computer Science'],
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : now,
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : now,
      isDemonstration: Boolean(item.isDemonstration),
      status:
        item.status === 'Active' || item.status === 'Archived' || item.status === 'Needs Evidence'
          ? item.status
          : 'Active',
      documents: Array.isArray(item.documents)
        ? (item.documents.filter(isRecord) as unknown as ResearchProject['documents'])
        : [],
      investigations: Array.isArray(item.investigations)
        ? (item.investigations.filter(isRecord) as unknown as ResearchProject['investigations'])
        : [],
      roadmap: Array.isArray(item.roadmap) ? item.roadmap.filter((s): s is string => typeof s === 'string') : [],
      auditLog: Array.isArray(item.auditLog)
        ? (item.auditLog.filter(isRecord) as unknown as ResearchProject['auditLog'])
        : undefined,
    };

    if (
      !Array.isArray(item.disciplines) ||
      !Array.isArray(item.documents) ||
      !Array.isArray(item.investigations) ||
      !Array.isArray(item.roadmap)
    ) {
      repaired = true;
    }
    validProjects.push(project);
  }

  if (validProjects.length === 0) {
    return { db: seed, repaired: true, resetToSeed: true };
  }

  const filterValidRecords = <T extends { id: string }>(value: unknown): T[] => {
    if (!Array.isArray(value)) {
      repaired = true;
      return [];
    }
    const cleaned = value.filter((entry): entry is T => isRecord(entry) && typeof entry.id === 'string');
    if (cleaned.length !== value.length) {
      repaired = true;
    }
    return cleaned;
  };

  const activeProjectId =
    typeof raw.activeProjectId === 'string' && validProjects.some((p) => p.id === raw.activeProjectId)
      ? raw.activeProjectId
      : validProjects[0].id;

  if (activeProjectId !== raw.activeProjectId) {
    repaired = true;
  }

  const rawSettings = isRecord(raw.settings) ? raw.settings : null;
  if (!rawSettings) repaired = true;

  const settings: LabDatabase['settings'] = {
    theme: rawSettings?.theme === 'dark' ? 'dark' : 'light',
    thinkingDepth:
      rawSettings?.thinkingDepth === 'LOW' ||
      rawSettings?.thinkingDepth === 'MEDIUM' ||
      rawSettings?.thinkingDepth === 'HIGH'
        ? rawSettings.thinkingDepth
        : seed.settings.thinkingDepth,
    abstentionThreshold:
      typeof rawSettings?.abstentionThreshold === 'number' &&
      Number.isFinite(rawSettings.abstentionThreshold) &&
      rawSettings.abstentionThreshold >= 0.3 &&
      rawSettings.abstentionThreshold <= 0.9
        ? rawSettings.abstentionThreshold
        : seed.settings.abstentionThreshold,
    requireIndependentVerification:
      typeof rawSettings?.requireIndependentVerification === 'boolean'
        ? rawSettings.requireIndependentVerification
        : seed.settings.requireIndependentVerification,
    showDemonstrationBadges:
      typeof rawSettings?.showDemonstrationBadges === 'boolean'
        ? rawSettings.showDemonstrationBadges
        : seed.settings.showDemonstrationBadges,
  };

  const db: LabDatabase = {
    activeProjectId,
    projects: validProjects,
    evidence: filterValidRecords(raw.evidence),
    hypotheses: filterValidRecords(raw.hypotheses),
    experiments: filterValidRecords(raw.experiments),
    memory: filterValidRecords(raw.memory),
    connections: filterValidRecords(raw.connections),
    settings,
  };

  return { db, repaired, resetToSeed: false };
}

export function saveDatabase(db: LabDatabase, targetPath: string = DB_PATH): boolean {
  if (targetPath === DB_PATH) {
    memoryFallbackDb = db;
  }
  const tempPath = `${targetPath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  try {
    ensureDataDir(targetPath);
    const serialized = JSON.stringify(db, null, 2);
    fs.writeFileSync(tempPath, serialized, 'utf-8');
    fs.renameSync(tempPath, targetPath);
    return true;
  } catch (err) {
    console.error(`[CRL Store] Failed to persist database to ${targetPath}:`, err);
    try {
      if (fs.existsSync(tempPath)) {
        fs.unlinkSync(tempPath);
      }
    } catch {
      // Best-effort cleanup of temp file
    }
    return false;
  }
}

export function loadDatabase(targetPath: string = DB_PATH): LabDatabase {
  try {
    ensureDataDir(targetPath);
  } catch (err) {
    console.error(`[CRL Store] Failed to ensure data directory for ${targetPath}:`, err);
    if (targetPath === DB_PATH && memoryFallbackDb) {
      return memoryFallbackDb;
    }
    const seed = createSeedDatabase();
    if (targetPath === DB_PATH) memoryFallbackDb = seed;
    return seed;
  }

  if (!fs.existsSync(targetPath)) {
    const seed = createSeedDatabase();
    saveDatabase(seed, targetPath);
    return seed;
  }

  try {
    const raw = fs.readFileSync(targetPath, 'utf-8');
    if (!raw || !raw.trim()) {
      console.error(`[CRL Store] Database file ${targetPath} is empty; resetting to seed data.`);
      const seed = createSeedDatabase();
      saveDatabase(seed, targetPath);
      return seed;
    }
    const parsed: unknown = JSON.parse(raw);
    const { db, repaired, resetToSeed } = repairDatabase(parsed);
    if (repaired) {
      console.error(
        `[CRL Store] Database file ${targetPath} was ${resetToSeed ? 'corrupted and reset to seed data' : 'partially corrupted and automatically repaired'}.`
      );
      saveDatabase(db, targetPath);
    } else if (targetPath === DB_PATH) {
      memoryFallbackDb = db;
    }
    return db;
  } catch (err) {
    console.error(`[CRL Store] Corrupt JSON or read failure in ${targetPath}; resetting to seed data:`, err);
    try {
      const backupPath = `${targetPath}.corrupt.${Date.now()}.bak`;
      fs.copyFileSync(targetPath, backupPath);
    } catch {
      // Ignore backup error on unwritable filesystems
    }
    const seed = createSeedDatabase();
    saveDatabase(seed, targetPath);
    return seed;
  }
}

export function resetDatabase(targetPath: string = DB_PATH): LabDatabase {
  const seed = createSeedDatabase();
  saveDatabase(seed, targetPath);
  return seed;
}

export function getDatabasePath(): string {
  return DB_PATH;
}
