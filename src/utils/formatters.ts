import { HE } from '../i18n/he';
import type { HealthProfile, MedicationItem } from '../types/healthData';

export function formatHebrewDate(date = new Date()): string {
  return new Intl.DateTimeFormat('he-IL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function estimateAgeFromBirthYear(birthYear: string): number | null {
  const cleaned = birthYear.trim();
  if (!/^\d{4}$/.test(cleaned)) return null;
  const year = Number.parseInt(cleaned, 10);
  const currentYear = new Date().getFullYear();
  const age = currentYear - year;
  if (age < 0 || age > 125) return null;
  return age;
}

export function formatHmo(profile: HealthProfile): string {
  if (profile.hmo === 'אחר') {
    return profile.hmoOther.trim() || 'אחר';
  }
  return profile.hmo.trim();
}

export function formatFamilyDoctor(profile: HealthProfile): string {
  const name = profile.familyDoctor.trim();
  if (name && profile.familyDoctorUnsure) {
    return `${name} ${HE.unsureFlag.tagText}`;
  }
  if (name) return name;
  if (profile.familyDoctorUnsure) return HE.unsureFlag.tagText;
  return '';
}

export function formatAllergiesSummary(profile: HealthProfile): {
  status: 'alert' | 'none' | 'unsure' | 'empty';
  text: string;
} {
  if (profile.hasAllergies === 'no') {
    return { status: 'none', text: HE.review.noAllergies };
  }
  if (profile.hasAllergies === 'unsure') {
    return { status: 'unsure', text: `אלרגיות ${HE.unsureFlag.tagText}` };
  }
  if (profile.hasAllergies === 'yes') {
    const parts = [...profile.allergyTags];
    if (profile.allergyDetails.trim()) {
      parts.push(profile.allergyDetails.trim());
    }
    return {
      status: 'alert',
      text: parts.length > 0 ? parts.join(' • ') : `יש אלרגיות ${HE.unsureFlag.tagText}`,
    };
  }
  return { status: 'empty', text: HE.review.notProvided };
}

export function formatCriticalAlerts(profile: HealthProfile): string[] {
  const labels = profile.criticalAlertTags
    .map((id) => HE.options.criticalAlerts.find((a) => a.id === id)?.label ?? id)
    .filter((label) => label !== HE.options.noneFromList);
  if (profile.criticalAlertNotes.trim()) {
    labels.push(profile.criticalAlertNotes.trim());
  }
  return labels;
}

export function formatConditionsList(profile: HealthProfile): string[] {
  const items = profile.conditionTags.filter((c) => c !== 'אין מחלות רקע ידועות');
  if (profile.conditionOther.trim()) {
    items.push(profile.conditionOther.trim());
  }
  return items;
}

export function formatSurgeriesSummary(profile: HealthProfile): string {
  if (profile.hasSurgeries === 'no') return HE.review.noSurgeries;
  if (profile.hasSurgeries === 'unsure') return HE.unsureFlag.tagText;
  if (profile.hasSurgeries === 'yes') {
    const text = profile.surgeriesDetails.trim();
    if (text && profile.surgeriesUnsure) return `${text} ${HE.unsureFlag.tagText}`;
    if (text) return text;
    return HE.unsureFlag.tagText;
  }
  return '';
}

export function formatMedicationTimings(med: MedicationItem): string {
  if (med.timings.length === 0) return '—';
  return med.timings.map((t) => HE.options.timings[t]).join(', ');
}

export function formatMedicationDosage(med: MedicationItem): string {
  const d = med.dosage.trim();
  if (d && med.dosageUnsure) return `${d} ${HE.unsureFlag.tagText}`;
  if (d) return d;
  if (med.dosageUnsure) return HE.unsureFlag.tagText;
  return '—';
}

export function formatDailyAids(profile: HealthProfile): string[] {
  const items = profile.dailyAidTags.filter((a) => a !== 'ללא עזרים מיוחדים');
  if (profile.dailyAidOther.trim()) {
    items.push(profile.dailyAidOther.trim());
  }
  return items;
}

export function formatInsurance(profile: HealthProfile): string {
  const items = profile.insuranceTags.filter((t) => t !== 'אין / לא ידוע');
  if (profile.insuranceNotes.trim()) {
    items.push(profile.insuranceNotes.trim());
  }
  return items.join(' • ');
}

export function formatPowerOfAttorney(profile: HealthProfile): string {
  if (profile.hasPowerOfAttorney === 'no') return HE.review.poaNo;
  if (profile.hasPowerOfAttorney === 'unsure') return HE.review.poaUnsure;
  if (profile.hasPowerOfAttorney === 'yes') {
    const holder = profile.powerOfAttorneyHolder.trim();
    const phone = profile.powerOfAttorneyPhone.trim();
    if (holder && phone) return `קיים — ${holder} (${phone})`;
    if (holder) return `קיים — ${holder}`;
    return HE.review.poaYes;
  }
  return '';
}

export function hasExtrasData(profile: HealthProfile): boolean {
  return (
    profile.specialists.length > 0 ||
    formatInsurance(profile) !== '' ||
    profile.hasPowerOfAttorney !== ''
  );
}
