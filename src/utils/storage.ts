import {
  EMPTY_HEALTH_PROFILE,
  type HealthProfile,
  type SavedBackupEnvelope,
} from '../types/healthData';

const STORAGE_KEY = 'health-interview:draft:v1';

export function loadDraftFromStorage(): HealthProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...EMPTY_HEALTH_PROFILE };
    const parsed = JSON.parse(raw) as Partial<HealthProfile>;
    return mergeWithDefaults(parsed);
  } catch {
    return { ...EMPTY_HEALTH_PROFILE };
  }
}

export function saveDraftToStorage(profile: HealthProfile): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function clearDraftFromStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function mergeWithDefaults(partial: Partial<HealthProfile> | null | undefined): HealthProfile {
  if (!partial || typeof partial !== 'object') {
    return { ...EMPTY_HEALTH_PROFILE };
  }
  return {
    ...EMPTY_HEALTH_PROFILE,
    ...partial,
    emergencyContacts: Array.isArray(partial.emergencyContacts) ? partial.emergencyContacts : [],
    allergyTags: Array.isArray(partial.allergyTags) ? partial.allergyTags : [],
    criticalAlertTags: Array.isArray(partial.criticalAlertTags) ? partial.criticalAlertTags : [],
    conditionTags: Array.isArray(partial.conditionTags) ? partial.conditionTags : [],
    medications: Array.isArray(partial.medications) ? partial.medications : [],
    dailyAidTags: Array.isArray(partial.dailyAidTags) ? partial.dailyAidTags : [],
    specialists: Array.isArray(partial.specialists) ? partial.specialists : [],
    insuranceTags: Array.isArray(partial.insuranceTags) ? partial.insuranceTags : [],
  };
}

export function exportProfileBackupJson(profile: HealthProfile): void {
  const envelope: SavedBackupEnvelope = {
    schemaVersion: 1,
    savedAt: new Date().toISOString(),
    profile,
  };
  const blob = new Blob([JSON.stringify(envelope, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const safeName = profile.fullName.trim().replace(/[^\u0590-\u05FFa-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-');
  const filename = safeName ? `סיכום-רפואי-גיבוי-${safeName}.json` : 'סיכום-רפואי-גיבוי.json';

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function parseProfileBackupFile(file: File): Promise<HealthProfile> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Partial<SavedBackupEnvelope> & Partial<HealthProfile>;
  if (parsed && typeof parsed === 'object' && 'profile' in parsed && parsed.profile) {
    return mergeWithDefaults(parsed.profile);
  }
  if (parsed && typeof parsed === 'object' && 'fullName' in parsed) {
    return mergeWithDefaults(parsed);
  }
  throw new Error('INVALID_BACKUP_FILE');
}
