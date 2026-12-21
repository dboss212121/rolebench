/**
 * Safe persistence layer over localStorage with in-memory fallback for Node tests.
 */

const memoryStore = new Map();

function readRaw(key) {
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
  } catch {
    // Fallback to memory store
  }
  return memoryStore.get(key) ?? null;
}

function writeRaw(key, value) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
      return;
    }
  } catch {
    // Fallback to memory store
  }
  memoryStore.set(key, value);
}

function readJson(key, fallback) {
  const raw = readRaw(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  writeRaw(key, JSON.stringify(value));
}

export const KEYS = {
  SEEKER: 'rolebench_seeker_v3',
  ASSESSMENTS: 'rolebench_assessments_v1',
  SUBMISSIONS: 'rolebench_submissions_v1',
  CUSTOM_PACKS: 'rolebench_custom_packs_v1',
};

export function createEmptySeekerState() {
  return {
    games: {
      lexilink: { played: false, score: null, enjoy: null, detail: {} },
      studiodesk: { played: false, score: null, enjoy: null, detail: {} },
      projectpitch: { played: false, score: null, enjoy: null, detail: {} },
      sparkdeck: { played: false, score: null, enjoy: null, detail: {} },
      numgrid: { played: false, score: 0, enjoy: null, detail: {} },
      circuitroute: { played: false, score: 0, enjoy: null, detail: {} },
      signalmatch: { played: false, score: 0, enjoy: null, detail: {} },
      cipherdesk: { played: false, score: 0, enjoy: null, detail: {} },
      triagerush: { played: false, score: 0, enjoy: null, detail: {} },
    },
    vibes: {},
  };
}

export function loadSeekerState() {
  const base = createEmptySeekerState();
  const saved = readJson(KEYS.SEEKER, null);
  if (!saved || !saved.games) return base;
  return {
    games: { ...base.games, ...saved.games },
    vibes: { ...(saved.vibes || {}) },
  };
}

export function saveSeekerState(state) {
  writeJson(KEYS.SEEKER, state);
}

export function resetSeekerState() {
  const empty = createEmptySeekerState();
  writeJson(KEYS.SEEKER, empty);
  return empty;
}

export function createDefaultAssessmentDraft() {
  return {
    id: 'asmt-baseline-ops',
    title: 'Operations & Support Specialist',
    company: 'Northbridge Operations',
    packId: 'baseline',
    modules: {
      preSim: true,
      workdaySim: true,
      popups: true,
    },
    pace: 'normal',
    weights: {
      prioritization: 25,
      resolution: 25,
      research: 20,
      efficiency: 15,
      communication: 15,
    },
    instructions:
      'Triage the incoming queue, verify policies in DeskWiki KB and PulseOps before acting, and respond clearly to high-impact stakeholders. Work carefully — click paths, searches, prioritization, and typing patterns are analyzed to evaluate workflow habits.',
    customPack: null,
  };
}

export function loadAssessmentStore() {
  const fallback = {
    activeDraft: createDefaultAssessmentDraft(),
    saved: [createDefaultAssessmentDraft()],
  };
  const data = readJson(KEYS.ASSESSMENTS, null);
  if (!data) return fallback;
  return {
    activeDraft: data.activeDraft || createDefaultAssessmentDraft(),
    saved: Array.isArray(data.saved) && data.saved.length ? data.saved : [createDefaultAssessmentDraft()],
  };
}

export function saveAssessmentStore(store) {
  writeJson(KEYS.ASSESSMENTS, store);
}

export function loadCustomPacks() {
  return readJson(KEYS.CUSTOM_PACKS, {});
}

export function saveCustomPacks(packs) {
  writeJson(KEYS.CUSTOM_PACKS, packs);
}

export function loadSubmissions(seedList = []) {
  const existing = readJson(KEYS.SUBMISSIONS, null);
  if (Array.isArray(existing) && existing.length > 0) return existing;
  if (seedList.length > 0) {
    writeJson(KEYS.SUBMISSIONS, seedList);
    return seedList;
  }
  return [];
}

export function appendSubmission(submission, seedList = []) {
  const current = loadSubmissions(seedList);
  const next = [submission, ...current.filter((s) => s.id !== submission.id)];
  writeJson(KEYS.SUBMISSIONS, next);
  return next;
}

export function deleteSubmission(id, seedList = []) {
  const current = loadSubmissions(seedList);
  const next = current.filter((s) => s.id !== id);
  writeJson(KEYS.SUBMISSIONS, next);
  return next;
}
