import { LabExamHistoryEntry } from '../types/lab';

const KEY_COMPLETED = 'csdl_lab_completed_v1';
const KEY_DRAFTS = 'csdl_lab_drafts_v1';
const KEY_EXAM_HISTORY = 'csdl_lab_exam_history_v1';

export function getCompletedMap(): Record<string, boolean> {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(KEY_COMPLETED);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function setQuestionCompleted(questionId: string, completed = true): Record<string, boolean> {
  const map = getCompletedMap();
  if (completed) {
    map[questionId] = true;
  } else {
    delete map[questionId];
  }
  try {
    localStorage.setItem(KEY_COMPLETED, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
  return map;
}

export function getDraftMap(): Record<string, string> {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(KEY_DRAFTS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveQuestionDraft(questionId: string, sql: string): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    const map = getDraftMap();
    if (sql.trim()) {
      map[questionId] = sql;
    } else {
      delete map[questionId];
    }
    localStorage.setItem(KEY_DRAFTS, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function getExamHistory(): LabExamHistoryEntry[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY_EXAM_HISTORY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addExamHistory(entry: LabExamHistoryEntry): LabExamHistoryEntry[] {
  const list = [entry, ...getExamHistory()].slice(0, 20);
  try {
    localStorage.setItem(KEY_EXAM_HISTORY, JSON.stringify(list));
  } catch {
    // ignore
  }
  return list;
}

export function clearLabProgress(): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  localStorage.removeItem(KEY_COMPLETED);
  localStorage.removeItem(KEY_DRAFTS);
}
