import { AlertTriangle, CheckCircle2, FileDown, Pencil, Pill, ShieldAlert } from 'lucide-react';
import { HE } from '../i18n/he';
import type { WizardStepId } from '../data/wizardSteps';
import type { HealthProfile } from '../types/healthData';
import {
  estimateAgeFromBirthYear,
  formatAllergiesSummary,
  formatConditionsList,
  formatCriticalAlerts,
  formatDailyAids,
  formatFamilyDoctor,
  formatHmo,
  formatInsurance,
  formatMedicationDosage,
  formatMedicationTimings,
  formatPowerOfAttorney,
  formatSurgeriesSummary,
} from '../utils/formatters';

interface ReviewScreenProps {
  profile: HealthProfile;
  onEditStep: (stepId: WizardStepId) => void;
  onProceedToExport: () => void;
}

export function ReviewScreen({
  profile,
  onEditStep,
  onProceedToExport,
}: ReviewScreenProps) {
  const age = estimateAgeFromBirthYear(profile.birthYear);
  const allergies = formatAllergiesSummary(profile);
  const criticalAlerts = formatCriticalAlerts(profile);
  const conditions = formatConditionsList(profile);
  const surgeries = formatSurgeriesSummary(profile);
  const dailyAids = formatDailyAids(profile);
  const insurance = formatInsurance(profile);
  const poa = formatPowerOfAttorney(profile);

  return (
    <section className="review-screen">
      <div className="review-header">
        <h1 className="review-title">{HE.review.title}</h1>
        <p className="review-reassurance">{HE.review.reassurance}</p>
      </div>

      {/* 1. Allergies & Critical Alerts */}
      <article className={`review-card ${allergies.status === 'alert' || criticalAlerts.length > 0 ? 'review-card-alert' : ''}`}>
        <div className="review-card-head">
          <h2 className="review-card-title">
            <ShieldAlert size={20} aria-hidden="true" />
            <span>{HE.sections.safety}</span>
          </h2>
          <button
            type="button"
            className="edit-pill-btn"
            onClick={() => onEditStep('hasAllergies')}
          >
            <Pencil size={16} aria-hidden="true" />
            <span>{HE.review.editButton}</span>
          </button>
        </div>
        <dl className="review-dl">
          <div className="review-row">
            <dt>{HE.pdf.allergiesHeader}</dt>
            <dd className={allergies.status === 'alert' ? 'text-alert-strong' : ''}>
              {allergies.text}
            </dd>
          </div>
          <div className="review-row">
            <dt>{HE.pdf.alertsHeader}</dt>
            <dd>
              {criticalAlerts.length > 0 ? (
                <ul className="review-inline-list" role="list">
                  {criticalAlerts.map((item) => (
                    <li key={item} className="alert-tag-inline">
                      <AlertTriangle size={15} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                HE.review.noAlerts
              )}
            </dd>
          </div>
        </dl>
        <div className="review-subedit-row">
          <button
            type="button"
            className="text-link-small"
            onClick={() => onEditStep('criticalAlerts')}
          >
            עריכת התראות חירום ומדללי דם
          </button>
        </div>
      </article>

      {/* 2. Identity & Emergency Contacts */}
      <article className="review-card">
        <div className="review-card-head">
          <h2 className="review-card-title">{HE.sections.identity}</h2>
          <button
            type="button"
            className="edit-pill-btn"
            onClick={() => onEditStep('fullName')}
          >
            <Pencil size={16} aria-hidden="true" />
            <span>{HE.review.editButton}</span>
          </button>
        </div>
        <dl className="review-dl">
          <div className="review-row">
            <dt>שם מלא</dt>
            <dd>{profile.fullName.trim() || HE.review.notProvided}</dd>
          </div>
          <div className="review-row">
            <dt>{HE.pdf.fieldBirthYear}</dt>
            <dd>
              {profile.birthYear
                ? `${profile.birthYear}${age !== null ? ` (גיל משוער: ${age})` : ''}`
                : HE.review.notProvided}
            </dd>
          </div>
          {profile.idNumber && (
            <div className="review-row">
              <dt>{HE.pdf.fieldId}</dt>
              <dd dir="ltr" className="ltr-align-start">
                {profile.idNumber}
              </dd>
            </div>
          )}
          <div className="review-row">
            <dt>{HE.pdf.fieldHmo}</dt>
            <dd>{formatHmo(profile) || HE.review.notProvided}</dd>
          </div>
          <div className="review-row">
            <dt>{HE.pdf.fieldDoctor}</dt>
            <dd>{formatFamilyDoctor(profile) || HE.review.notProvided}</dd>
          </div>
          <div className="review-row">
            <dt>{HE.pdf.emergencyContacts}</dt>
            <dd>
              {profile.emergencyContacts.length > 0 ? (
                <ul className="review-bullet-list" role="list">
                  {profile.emergencyContacts.map((c) => (
                    <li key={c.id}>
                      <strong>{c.name}</strong>
                      {c.relationship ? ` (${c.relationship})` : ''}
                      {c.phone ? (
                        <>
                          {' — '}
                          <span dir="ltr">{c.phone}</span>
                        </>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                HE.review.notProvided
              )}
            </dd>
          </div>
        </dl>
        <div className="review-subedit-row">
          <button
            type="button"
            className="text-link-small"
            onClick={() => onEditStep('emergencyContacts')}
          >
            עריכת אנשי קשר לחירום
          </button>
        </div>
      </article>

      {/* 3. Conditions & Surgeries */}
      <article className="review-card">
        <div className="review-card-head">
          <h2 className="review-card-title">{HE.sections.conditions}</h2>
          <button
            type="button"
            className="edit-pill-btn"
            onClick={() => onEditStep('chronicConditions')}
          >
            <Pencil size={16} aria-hidden="true" />
            <span>{HE.review.editButton}</span>
          </button>
        </div>
        <dl className="review-dl">
          <div className="review-row">
            <dt>מצבים רפואיים</dt>
            <dd>{conditions.length > 0 ? conditions.join(' • ') : HE.review.noConditions}</dd>
          </div>
          <div className="review-row">
            <dt>{HE.pdf.fieldSurgeries}</dt>
            <dd>{surgeries || HE.review.notProvided}</dd>
          </div>
        </dl>
        <div className="review-subedit-row">
          <button
            type="button"
            className="text-link-small"
            onClick={() => onEditStep('hasSurgeries')}
          >
            עריכת ניתוחים ואשפוזים
          </button>
        </div>
      </article>

      {/* 4. Medications */}
      <article className="review-card">
        <div className="review-card-head">
          <h2 className="review-card-title">
            <Pill size={20} aria-hidden="true" />
            <span>{HE.sections.medications}</span>
          </h2>
          <button
            type="button"
            className="edit-pill-btn"
            onClick={() => onEditStep(profile.hasMedications === 'yes' ? 'medications' : 'hasMedications')}
          >
            <Pencil size={16} aria-hidden="true" />
            <span>{HE.review.editButton}</span>
          </button>
        </div>
        {profile.medications.length > 0 ? (
          <ul className="review-meds-list" role="list">
            {profile.medications.map((med) => (
              <li key={med.id} className="review-med-item">
                <strong>{med.name}</strong>
                <span>
                  מינון: {formatMedicationDosage(med)} • מועד: {formatMedicationTimings(med)}
                  {med.purpose ? ` • מטרה: ${med.purpose}` : ''}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="review-muted">
            {profile.hasMedications === 'no' ? HE.review.noMedications : HE.review.notProvided}
          </p>
        )}
      </article>

      {/* 5. Daily Baseline & Aids */}
      <article className="review-card">
        <div className="review-card-head">
          <h2 className="review-card-title">{HE.sections.daily}</h2>
          <button
            type="button"
            className="edit-pill-btn"
            onClick={() => onEditStep('dailyAids')}
          >
            <Pencil size={16} aria-hidden="true" />
            <span>{HE.review.editButton}</span>
          </button>
        </div>
        <dl className="review-dl">
          <div className="review-row">
            <dt>{HE.pdf.fieldAids}</dt>
            <dd>{dailyAids.length > 0 ? dailyAids.join(' • ') : HE.review.notProvided}</dd>
          </div>
          {profile.baselineVitals.trim() && (
            <div className="review-row">
              <dt>{HE.pdf.fieldVitals}</dt>
              <dd>{profile.baselineVitals}</dd>
            </div>
          )}
          {profile.emergencyNotes.trim() && (
            <div className="review-row">
              <dt>{HE.pdf.fieldNotes}</dt>
              <dd>{profile.emergencyNotes}</dd>
            </div>
          )}
        </dl>
        <div className="review-subedit-row">
          <button
            type="button"
            className="text-link-small"
            onClick={() => onEditStep('emergencyNotes')}
          >
            עריכת מדדים או הערות
          </button>
        </div>
      </article>

      {/* 6. Specialists, Insurance, POA */}
      <article className="review-card">
        <div className="review-card-head">
          <h2 className="review-card-title">{HE.sections.extras}</h2>
          <button
            type="button"
            className="edit-pill-btn"
            onClick={() => onEditStep(profile.hasSpecialists === 'yes' ? 'specialists' : 'hasSpecialists')}
          >
            <Pencil size={16} aria-hidden="true" />
            <span>{HE.review.editButton}</span>
          </button>
        </div>
        <dl className="review-dl">
          <div className="review-row">
            <dt>{HE.pdf.fieldSpecialists}</dt>
            <dd>
              {profile.specialists.length > 0 ? (
                <ul className="review-bullet-list" role="list">
                  {profile.specialists.map((s) => (
                    <li key={s.id}>
                      <strong>{s.specialty}</strong>
                      {s.name ? ` — ${s.name}` : ''}
                      {s.contact ? ` (${s.contact})` : ''}
                    </li>
                  ))}
                </ul>
              ) : (
                HE.review.notProvided
              )}
            </dd>
          </div>
          <div className="review-row">
            <dt>{HE.pdf.fieldInsurance}</dt>
            <dd>{insurance || HE.review.notProvided}</dd>
          </div>
          <div className="review-row">
            <dt>{HE.pdf.fieldPoa}</dt>
            <dd>{poa || HE.review.notProvided}</dd>
          </div>
        </dl>
        <div className="review-subedit-row">
          <button
            type="button"
            className="text-link-small"
            onClick={() => onEditStep('privateInsurance')}
          >
            עריכת ביטוח
          </button>
          <span aria-hidden="true">•</span>
          <button
            type="button"
            className="text-link-small"
            onClick={() => onEditStep('powerOfAttorney')}
          >
            עריכת ייפוי כוח
          </button>
        </div>
      </article>

      <div className="review-cta-bar">
        <button type="button" className="btn btn-primary btn-lg" onClick={onProceedToExport}>
          <FileDown size={22} aria-hidden="true" />
          <span>{HE.review.generateButton}</span>
        </button>
        <div className="review-ready-note">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>הכל נשמר אוטומטית על המכשיר</span>
        </div>
      </div>
    </section>
  );
}
