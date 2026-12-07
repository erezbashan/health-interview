import type { HealthProfile } from '../types/healthData';
import { HE } from '../i18n/he';

export type WizardStepId =
  | 'fullName'
  | 'birthYear'
  | 'idNumber'
  | 'hmo'
  | 'familyDoctor'
  | 'emergencyContacts'
  | 'hasAllergies'
  | 'allergiesDetails'
  | 'criticalAlerts'
  | 'chronicConditions'
  | 'hasSurgeries'
  | 'surgeriesDetails'
  | 'hasMedications'
  | 'medications'
  | 'dailyAids'
  | 'monitorsVitals'
  | 'baselineVitals'
  | 'emergencyNotes'
  | 'hasSpecialists'
  | 'specialists'
  | 'privateInsurance'
  | 'powerOfAttorney'
  | 'powerOfAttorneyDetails';

export type SectionKey = keyof typeof HE.sections;

export interface WizardStepMeta {
  id: WizardStepId;
  section: SectionKey;
  shouldShow?: (profile: HealthProfile) => boolean;
}

export const ALL_WIZARD_STEPS: WizardStepMeta[] = [
  { id: 'fullName', section: 'identity' },
  { id: 'birthYear', section: 'identity' },
  { id: 'idNumber', section: 'identity' },
  { id: 'hmo', section: 'identity' },
  { id: 'familyDoctor', section: 'identity' },
  { id: 'emergencyContacts', section: 'identity' },

  { id: 'hasAllergies', section: 'safety' },
  {
    id: 'allergiesDetails',
    section: 'safety',
    shouldShow: (p) => p.hasAllergies === 'yes',
  },
  { id: 'criticalAlerts', section: 'safety' },

  { id: 'chronicConditions', section: 'conditions' },
  { id: 'hasSurgeries', section: 'conditions' },
  {
    id: 'surgeriesDetails',
    section: 'conditions',
    shouldShow: (p) => p.hasSurgeries === 'yes',
  },

  { id: 'hasMedications', section: 'medications' },
  {
    id: 'medications',
    section: 'medications',
    shouldShow: (p) => p.hasMedications === 'yes',
  },

  { id: 'dailyAids', section: 'daily' },
  { id: 'monitorsVitals', section: 'daily' },
  {
    id: 'baselineVitals',
    section: 'daily',
    shouldShow: (p) => p.monitorsVitals === 'yes',
  },
  { id: 'emergencyNotes', section: 'daily' },

  { id: 'hasSpecialists', section: 'extras' },
  {
    id: 'specialists',
    section: 'extras',
    shouldShow: (p) => p.hasSpecialists === 'yes',
  },
  { id: 'privateInsurance', section: 'extras' },
  { id: 'powerOfAttorney', section: 'extras' },
  {
    id: 'powerOfAttorneyDetails',
    section: 'extras',
    shouldShow: (p) => p.hasPowerOfAttorney === 'yes',
  },
];

export function getVisibleSteps(profile: HealthProfile): WizardStepMeta[] {
  return ALL_WIZARD_STEPS.filter((step) => !step.shouldShow || step.shouldShow(profile));
}
