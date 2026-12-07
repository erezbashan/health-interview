import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { HE } from '../i18n/he';
import type { WizardStepId, WizardStepMeta } from '../data/wizardSteps';
import type { HealthProfile } from '../types/healthData';
import { estimateAgeFromBirthYear } from '../utils/formatters';
import { TextStep } from './steps/TextStep';
import { ChoiceStep } from './steps/ChoiceStep';
import { EmergencyContactsStep } from './steps/EmergencyContactsStep';
import { MedicationsStep } from './steps/MedicationsStep';
import { SpecialistsStep } from './steps/SpecialistsStep';

interface WizardScreenProps {
  profile: HealthProfile;
  visibleSteps: WizardStepMeta[];
  currentStepIndex: number;
  returnToReviewMode: boolean;
  onUpdateProfile: (patch: Partial<HealthProfile>) => void;
  onNext: () => void;
  onBack: () => void;
  onReturnToReview: () => void;
}

export function WizardScreen({
  profile,
  visibleSteps,
  currentStepIndex,
  returnToReviewMode,
  onUpdateProfile,
  onNext,
  onBack,
  onReturnToReview,
}: WizardScreenProps) {
  const [subFlowActive, setSubFlowActive] = useState(false);
  const sectionBannerRef = useRef<HTMLDivElement>(null);
  const poaNameId = useId();
  const poaPhoneId = useId();

  const safeIndex = Math.min(currentStepIndex, Math.max(0, visibleSteps.length - 1));
  const currentStep = visibleSteps[safeIndex];
  const isLastStep = safeIndex === visibleSteps.length - 1;

  useEffect(() => {
    setSubFlowActive(false);
    sectionBannerRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep?.id]);

  if (!currentStep) return null;

  const renderStepContent = (stepId: WizardStepId) => {
    switch (stepId) {
      case 'fullName':
        return (
          <TextStep
            question={HE.steps.fullName.question}
            hint={HE.steps.fullName.hint}
            placeholder={HE.steps.fullName.placeholder}
            value={profile.fullName}
            autoComplete="name"
            onChange={(fullName) => onUpdateProfile({ fullName })}
            onSubmit={onNext}
          />
        );

      case 'birthYear': {
        const age = estimateAgeFromBirthYear(profile.birthYear);
        return (
          <TextStep
            question={HE.steps.birthYear.question}
            hint={HE.steps.birthYear.hint}
            placeholder={HE.steps.birthYear.placeholder}
            value={profile.birthYear}
            inputMode="numeric"
            maxLength={4}
            dir="ltr"
            extraHint={age !== null ? HE.steps.birthYear.estimatedAge(age) : null}
            onChange={(val) => onUpdateProfile({ birthYear: val.replace(/[^\d]/g, '').slice(0, 4) })}
            onSubmit={onNext}
          />
        );
      }

      case 'idNumber':
        return (
          <TextStep
            question={HE.steps.idNumber.question}
            hint={HE.steps.idNumber.hint}
            placeholder={HE.steps.idNumber.placeholder}
            value={profile.idNumber}
            inputMode="numeric"
            maxLength={9}
            dir="ltr"
            onChange={(val) => onUpdateProfile({ idNumber: val.replace(/[^\d]/g, '').slice(0, 9) })}
            onSubmit={onNext}
          />
        );

      case 'hmo':
        return (
          <ChoiceStep
            mode="single"
            question={HE.steps.hmo.question}
            hint={HE.steps.hmo.hint}
            options={HE.options.hmos.map((h) => ({ value: h, label: h }))}
            selected={profile.hmo}
            onSelect={(hmo) => onUpdateProfile({ hmo })}
            otherTriggerValue="אחר"
            otherValue={profile.hmoOther}
            otherPlaceholder={HE.steps.hmo.otherPlaceholder}
            onOtherChange={(hmoOther) => onUpdateProfile({ hmoOther })}
          />
        );

      case 'familyDoctor':
        return (
          <TextStep
            question={HE.steps.familyDoctor.question}
            hint={HE.steps.familyDoctor.hint}
            placeholder={HE.steps.familyDoctor.placeholder}
            value={profile.familyDoctor}
            onChange={(familyDoctor) => onUpdateProfile({ familyDoctor })}
            onSubmit={onNext}
            unsureChecked={profile.familyDoctorUnsure}
            unsureLabel={HE.unsureFlag.generic}
            onUnsureChange={(familyDoctorUnsure) => onUpdateProfile({ familyDoctorUnsure })}
          />
        );

      case 'emergencyContacts':
        return (
          <EmergencyContactsStep
            contacts={profile.emergencyContacts}
            onChange={(emergencyContacts) => onUpdateProfile({ emergencyContacts })}
            onSubFlowChange={setSubFlowActive}
          />
        );

      case 'hasAllergies':
        return (
          <ChoiceStep
            mode="single"
            question={HE.steps.hasAllergies.question}
            hint={HE.steps.hasAllergies.hint}
            options={[
              { value: 'yes', label: HE.steps.hasAllergies.yes, tone: 'alert' },
              { value: 'no', label: HE.steps.hasAllergies.no, tone: 'safe' },
              { value: 'unsure', label: HE.steps.hasAllergies.unsure },
            ]}
            selected={profile.hasAllergies}
            onSelect={(val) =>
              onUpdateProfile({ hasAllergies: val as HealthProfile['hasAllergies'] })
            }
          />
        );

      case 'allergiesDetails':
        return (
          <ChoiceStep
            mode="multi"
            question={HE.steps.allergiesDetails.question}
            hint={HE.steps.allergiesDetails.hint}
            options={HE.options.allergiesCommon.map((a) => ({
              value: a,
              label: a,
              tone: 'alert',
            }))}
            selected={profile.allergyTags}
            onChange={(allergyTags) => onUpdateProfile({ allergyTags })}
            notesLabel="פירוט נוסף או תגובה (לא חובה)"
            notesPlaceholder={HE.steps.allergiesDetails.placeholder}
            notesValue={profile.allergyDetails}
            onNotesChange={(allergyDetails) => onUpdateProfile({ allergyDetails })}
          />
        );

      case 'criticalAlerts':
        return (
          <ChoiceStep
            mode="multi"
            question={HE.steps.criticalAlerts.question}
            hint={HE.steps.criticalAlerts.hint}
            options={[
              ...HE.options.criticalAlerts.map((item) => ({
                value: item.id,
                label: item.label,
                hint: item.hint || undefined,
                tone: 'alert' as const,
              })),
              { value: HE.options.noneFromList, label: HE.options.noneFromList, tone: 'safe' },
            ]}
            exclusiveValue={HE.options.noneFromList}
            selected={profile.criticalAlertTags}
            onChange={(criticalAlertTags) => onUpdateProfile({ criticalAlertTags })}
            notesLabel={HE.steps.criticalAlerts.notesLabel}
            notesPlaceholder={HE.steps.criticalAlerts.notesPlaceholder}
            notesValue={profile.criticalAlertNotes}
            onNotesChange={(criticalAlertNotes) => onUpdateProfile({ criticalAlertNotes })}
          />
        );

      case 'chronicConditions':
        return (
          <ChoiceStep
            mode="multi"
            question={HE.steps.chronicConditions.question}
            hint={HE.steps.chronicConditions.hint}
            options={HE.options.conditionsCommon.map((c) => ({
              value: c,
              label: c,
              tone: c === 'אין מחלות רקע ידועות' ? 'safe' : 'default',
            }))}
            exclusiveValue="אין מחלות רקע ידועות"
            selected={profile.conditionTags}
            onChange={(conditionTags) => onUpdateProfile({ conditionTags })}
            notesLabel={HE.steps.chronicConditions.otherLabel}
            notesPlaceholder={HE.steps.chronicConditions.otherPlaceholder}
            notesValue={profile.conditionOther}
            onNotesChange={(conditionOther) => onUpdateProfile({ conditionOther })}
          />
        );

      case 'hasSurgeries':
        return (
          <ChoiceStep
            mode="single"
            question={HE.steps.hasSurgeries.question}
            hint={HE.steps.hasSurgeries.hint}
            options={[
              { value: 'yes', label: HE.steps.hasSurgeries.yes },
              { value: 'no', label: HE.steps.hasSurgeries.no },
              { value: 'unsure', label: HE.steps.hasSurgeries.unsure },
            ]}
            selected={profile.hasSurgeries}
            onSelect={(val) =>
              onUpdateProfile({ hasSurgeries: val as HealthProfile['hasSurgeries'] })
            }
          />
        );

      case 'surgeriesDetails':
        return (
          <TextStep
            question={HE.steps.surgeriesDetails.question}
            hint={HE.steps.surgeriesDetails.hint}
            placeholder={HE.steps.surgeriesDetails.placeholder}
            value={profile.surgeriesDetails}
            multiline
            onChange={(surgeriesDetails) => onUpdateProfile({ surgeriesDetails })}
            onSubmit={onNext}
            unsureChecked={profile.surgeriesUnsure}
            unsureLabel={HE.unsureFlag.dates}
            onUnsureChange={(surgeriesUnsure) => onUpdateProfile({ surgeriesUnsure })}
          />
        );

      case 'hasMedications':
        return (
          <ChoiceStep
            mode="single"
            question={HE.steps.hasMedications.question}
            hint={HE.steps.hasMedications.hint}
            options={[
              { value: 'yes', label: HE.steps.hasMedications.yes },
              { value: 'no', label: HE.steps.hasMedications.no },
            ]}
            selected={profile.hasMedications}
            onSelect={(val) =>
              onUpdateProfile({ hasMedications: val as HealthProfile['hasMedications'] })
            }
          />
        );

      case 'medications':
        return (
          <MedicationsStep
            medications={profile.medications}
            onChange={(medications) => onUpdateProfile({ medications })}
            onSubFlowChange={setSubFlowActive}
          />
        );

      case 'dailyAids':
        return (
          <ChoiceStep
            mode="multi"
            question={HE.steps.dailyAids.question}
            hint={HE.steps.dailyAids.hint}
            options={HE.options.dailyAids.map((a) => ({
              value: a,
              label: a,
              tone: a === 'ללא עזרים מיוחדים' ? 'safe' : 'default',
            }))}
            exclusiveValue="ללא עזרים מיוחדים"
            selected={profile.dailyAidTags}
            onChange={(dailyAidTags) => onUpdateProfile({ dailyAidTags })}
            notesLabel={HE.steps.dailyAids.otherLabel}
            notesPlaceholder={HE.steps.dailyAids.otherPlaceholder}
            notesValue={profile.dailyAidOther}
            onNotesChange={(dailyAidOther) => onUpdateProfile({ dailyAidOther })}
          />
        );

      case 'monitorsVitals':
        return (
          <ChoiceStep
            mode="single"
            question={HE.steps.monitorsVitals.question}
            hint={HE.steps.monitorsVitals.hint}
            options={[
              { value: 'yes', label: HE.steps.monitorsVitals.yes },
              { value: 'no', label: HE.steps.monitorsVitals.no },
            ]}
            selected={profile.monitorsVitals}
            onSelect={(val) =>
              onUpdateProfile({ monitorsVitals: val as HealthProfile['monitorsVitals'] })
            }
          />
        );

      case 'baselineVitals':
        return (
          <TextStep
            question={HE.steps.baselineVitals.question}
            hint={HE.steps.baselineVitals.hint}
            placeholder={HE.steps.baselineVitals.placeholder}
            value={profile.baselineVitals}
            multiline
            onChange={(baselineVitals) => onUpdateProfile({ baselineVitals })}
            onSubmit={onNext}
          />
        );

      case 'emergencyNotes':
        return (
          <TextStep
            question={HE.steps.emergencyNotes.question}
            hint={HE.steps.emergencyNotes.hint}
            placeholder={HE.steps.emergencyNotes.placeholder}
            value={profile.emergencyNotes}
            multiline
            onChange={(emergencyNotes) => onUpdateProfile({ emergencyNotes })}
            onSubmit={onNext}
          />
        );

      case 'hasSpecialists':
        return (
          <ChoiceStep
            mode="single"
            question={HE.steps.hasSpecialists.question}
            hint={HE.steps.hasSpecialists.hint}
            options={[
              { value: 'yes', label: HE.steps.hasSpecialists.yes },
              { value: 'no', label: HE.steps.hasSpecialists.no },
            ]}
            selected={profile.hasSpecialists}
            onSelect={(val) =>
              onUpdateProfile({ hasSpecialists: val as HealthProfile['hasSpecialists'] })
            }
          />
        );

      case 'specialists':
        return (
          <SpecialistsStep
            specialists={profile.specialists}
            onChange={(specialists) => onUpdateProfile({ specialists })}
            onSubFlowChange={setSubFlowActive}
          />
        );

      case 'privateInsurance':
        return (
          <ChoiceStep
            mode="multi"
            question={HE.steps.privateInsurance.question}
            hint={HE.steps.privateInsurance.hint}
            options={HE.options.insurances.map((ins) => ({
              value: ins,
              label: ins,
            }))}
            exclusiveValue="אין / לא ידוע"
            selected={profile.insuranceTags}
            onChange={(insuranceTags) => onUpdateProfile({ insuranceTags })}
            notesLabel={HE.steps.privateInsurance.notesLabel}
            notesPlaceholder={HE.steps.privateInsurance.notesPlaceholder}
            notesValue={profile.insuranceNotes}
            onNotesChange={(insuranceNotes) => onUpdateProfile({ insuranceNotes })}
          />
        );

      case 'powerOfAttorney':
        return (
          <ChoiceStep
            mode="single"
            question={HE.steps.powerOfAttorney.question}
            hint={HE.steps.powerOfAttorney.hint}
            options={[
              { value: 'yes', label: HE.steps.powerOfAttorney.yes },
              { value: 'no', label: HE.steps.powerOfAttorney.no },
              { value: 'unsure', label: HE.steps.powerOfAttorney.unsure },
            ]}
            selected={profile.hasPowerOfAttorney}
            onSelect={(val) =>
              onUpdateProfile({ hasPowerOfAttorney: val as HealthProfile['hasPowerOfAttorney'] })
            }
          />
        );

      case 'powerOfAttorneyDetails':
        return (
          <div className="step-body">
            <h2 className="step-question-heading">{HE.steps.powerOfAttorneyDetails.question}</h2>
            <p className="step-hint">{HE.steps.powerOfAttorneyDetails.hint}</p>
            <div className="extra-field-block">
              <label htmlFor={poaNameId} className="field-label">
                {HE.steps.powerOfAttorneyDetails.nameLabel}
              </label>
              <input
                id={poaNameId}
                type="text"
                className="text-input"
                value={profile.powerOfAttorneyHolder}
                onChange={(e) => onUpdateProfile({ powerOfAttorneyHolder: e.target.value })}
                placeholder={HE.steps.powerOfAttorneyDetails.namePlaceholder}
                enterKeyHint="next"
              />
            </div>
            <div className="extra-field-block">
              <label htmlFor={poaPhoneId} className="field-label">
                {HE.steps.powerOfAttorneyDetails.phoneLabel}
              </label>
              <input
                id={poaPhoneId}
                type="tel"
                inputMode="tel"
                dir="ltr"
                className="text-input text-input-ltr"
                value={profile.powerOfAttorneyPhone}
                onChange={(e) => onUpdateProfile({ powerOfAttorneyPhone: e.target.value })}
                placeholder={HE.steps.powerOfAttorneyDetails.phonePlaceholder}
                enterKeyHint="done"
              />
            </div>
          </div>
        );
    }
  };

  return (
    <section className="wizard-screen" aria-label={HE.sections[currentStep.section]}>
      <div className="wizard-progress-wrap">
        <div className="wizard-progress-meta">
          <div
            ref={sectionBannerRef}
            tabIndex={-1}
            className="wizard-section-name"
          >
            {HE.sections[currentStep.section]}
          </div>
          <span className="wizard-step-count">
            {HE.nav.stepCounter(safeIndex + 1, visibleSteps.length)}
          </span>
        </div>
        <progress
          className="wizard-progress"
          value={safeIndex + 1}
          max={visibleSteps.length}
          aria-label={HE.nav.stepCounter(safeIndex + 1, visibleSteps.length)}
        />
      </div>

      <div className="wizard-card">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!subFlowActive) {
              if (returnToReviewMode) {
                onReturnToReview();
              } else {
                onNext();
              }
            }
          }}
        >
          {renderStepContent(currentStep.id)}

          {!subFlowActive && (
            <div className="wizard-footer-actions">
              {returnToReviewMode ? (
                <button type="submit" className="btn btn-primary btn-lg">
                  <CheckCircle2 size={22} aria-hidden="true" />
                  <span>שמור וחזור לסיכום</span>
                </button>
              ) : (
                <>
                  <button type="submit" className="btn btn-primary btn-lg">
                    <span>{isLastStep ? HE.nav.finishToReview : HE.nav.next}</span>
                    <ArrowLeft size={22} aria-hidden="true" />
                  </button>

                  <div className="wizard-secondary-row">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={onBack}
                    >
                      <ArrowRight size={18} aria-hidden="true" />
                      <span>{HE.nav.back}</span>
                    </button>

                    {!isLastStep && (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={onNext}
                      >
                        {HE.nav.skip}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
