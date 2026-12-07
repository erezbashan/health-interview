export type TriState = 'yes' | 'no' | 'unsure' | '';

export type MedicationTiming =
  | 'morning'
  | 'noon'
  | 'evening'
  | 'bedtime'
  | 'asNeeded';

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
}

export interface MedicationItem {
  id: string;
  name: string;
  dosage: string;
  dosageUnsure: boolean;
  timings: MedicationTiming[];
  purpose: string;
}

export interface SpecialistItem {
  id: string;
  specialty: string;
  name: string;
  contact: string;
}

export interface HealthProfile {
  fullName: string;
  birthYear: string;
  idNumber: string;
  hmo: string;
  hmoOther: string;
  familyDoctor: string;
  familyDoctorUnsure: boolean;

  emergencyContacts: EmergencyContact[];

  hasAllergies: TriState;
  allergyTags: string[];
  allergyDetails: string;

  criticalAlertTags: string[];
  criticalAlertNotes: string;

  conditionTags: string[];
  conditionOther: string;

  hasSurgeries: TriState;
  surgeriesDetails: string;
  surgeriesUnsure: boolean;

  hasMedications: 'yes' | 'no' | '';
  medications: MedicationItem[];

  dailyAidTags: string[];
  dailyAidOther: string;

  monitorsVitals: 'yes' | 'no' | '';
  baselineVitals: string;
  emergencyNotes: string;

  hasSpecialists: 'yes' | 'no' | '';
  specialists: SpecialistItem[];

  insuranceTags: string[];
  insuranceNotes: string;

  hasPowerOfAttorney: TriState;
  powerOfAttorneyHolder: string;
  powerOfAttorneyPhone: string;
}

export interface SavedBackupEnvelope {
  schemaVersion: 1;
  savedAt: string;
  profile: HealthProfile;
}

export const EMPTY_HEALTH_PROFILE: HealthProfile = {
  fullName: '',
  birthYear: '',
  idNumber: '',
  hmo: '',
  hmoOther: '',
  familyDoctor: '',
  familyDoctorUnsure: false,

  emergencyContacts: [],

  hasAllergies: '',
  allergyTags: [],
  allergyDetails: '',

  criticalAlertTags: [],
  criticalAlertNotes: '',

  conditionTags: [],
  conditionOther: '',

  hasSurgeries: '',
  surgeriesDetails: '',
  surgeriesUnsure: false,

  hasMedications: '',
  medications: [],

  dailyAidTags: [],
  dailyAidOther: '',

  monitorsVitals: '',
  baselineVitals: '',
  emergencyNotes: '',

  hasSpecialists: '',
  specialists: [],

  insuranceTags: [],
  insuranceNotes: '',

  hasPowerOfAttorney: '',
  powerOfAttorneyHolder: '',
  powerOfAttorneyPhone: '',
};

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function hasAnyProfileData(profile: HealthProfile): boolean {
  return (
    profile.fullName.trim() !== '' ||
    profile.birthYear.trim() !== '' ||
    profile.idNumber.trim() !== '' ||
    profile.hmo !== '' ||
    profile.familyDoctor.trim() !== '' ||
    profile.emergencyContacts.length > 0 ||
    profile.hasAllergies !== '' ||
    profile.criticalAlertTags.length > 0 ||
    profile.conditionTags.length > 0 ||
    profile.conditionOther.trim() !== '' ||
    profile.hasSurgeries !== '' ||
    profile.hasMedications !== '' ||
    profile.medications.length > 0 ||
    profile.dailyAidTags.length > 0 ||
    profile.baselineVitals.trim() !== '' ||
    profile.emergencyNotes.trim() !== '' ||
    profile.specialists.length > 0 ||
    profile.insuranceTags.length > 0 ||
    profile.hasPowerOfAttorney !== ''
  );
}
