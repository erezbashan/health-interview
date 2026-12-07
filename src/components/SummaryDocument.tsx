import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { SITE_DISPLAY_URL, SITE_PUBLIC_URL } from '../config/site';
import { HE } from '../i18n/he';
import type { HealthProfile } from '../types/healthData';
import {
  estimateAgeFromBirthYear,
  formatAllergiesSummary,
  formatConditionsList,
  formatCriticalAlerts,
  formatDailyAids,
  formatFamilyDoctor,
  formatHebrewDate,
  formatHmo,
  formatInsurance,
  formatMedicationDosage,
  formatMedicationTimings,
  formatPowerOfAttorney,
  formatSurgeriesSummary,
  hasExtrasData,
} from '../utils/formatters';

interface SummaryDocumentProps {
  profile: HealthProfile;
  pagesContainerRef?: React.RefObject<HTMLDivElement | null>;
}

type SectionId = 'conditions' | 'medications' | 'daily' | 'extras';

// A4 at 96dpi = 794 x 1123px. Leave safe vertical budget for Page 1 & Page 2 footers with QR.
const PAGE_CONTENT_MAX_HEIGHT = 1005;

export function SummaryDocument({ profile, pagesContainerRef }: SummaryDocumentProps) {
  const measureRef = useRef<HTMLDivElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [page1Sections, setPage1Sections] = useState<SectionId[]>([
    'conditions',
    'medications',
    'daily',
    'extras',
  ]);
  const [page2Sections, setPage2Sections] = useState<SectionId[]>([]);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(SITE_PUBLIC_URL, {
      width: 140,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0f3d3a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        // Fallback: text URL still renders in footer
      });
    return () => {
      active = false;
    };
  }, []);

  const dateText = useMemo(() => formatHebrewDate(), []);
  const age = estimateAgeFromBirthYear(profile.birthYear);
  const allergies = formatAllergiesSummary(profile);
  const criticalAlerts = formatCriticalAlerts(profile);
  const conditions = formatConditionsList(profile);
  const surgeries = formatSurgeriesSummary(profile);
  const dailyAids = formatDailyAids(profile);
  const insurance = formatInsurance(profile);
  const poa = formatPowerOfAttorney(profile);
  const showExtras = hasExtrasData(profile);

  const activeSections = useMemo<SectionId[]>(() => {
    const list: SectionId[] = ['conditions', 'medications', 'daily'];
    if (showExtras) list.push('extras');
    return list;
  }, [showExtras]);

  useLayoutEffect(() => {
    const root = measureRef.current;
    if (!root) return;

    const topBlock = root.querySelector<HTMLElement>('[data-measure="top"]');
    const topHeight = topBlock ? topBlock.getBoundingClientRect().height : 320;
    const footerReserve = 52;
    let usedHeight = topHeight + footerReserve;

    const p1: SectionId[] = [];
    const p2: SectionId[] = [];

    for (const sec of activeSections) {
      const el = root.querySelector<HTMLElement>(`[data-measure="${sec}"]`);
      const secHeight = el ? el.getBoundingClientRect().height + 14 : 0;

      if (p2.length === 0 && usedHeight + secHeight <= PAGE_CONTENT_MAX_HEIGHT) {
        p1.push(sec);
        usedHeight += secHeight;
      } else {
        p2.push(sec);
      }
    }

    setPage1Sections(p1);
    setPage2Sections(p2);
  }, [profile, activeSections]);

  const renderTopBlock = () => (
    <div className="pdf-top-block" data-measure="top">
      <header className="pdf-doc-header">
        <div>
          <div className="pdf-doc-kicker">{HE.pdf.docTitle}</div>
          <h2 className="pdf-patient-name">
            {profile.fullName.trim() || 'סיכום רפואי אישי'}
          </h2>
        </div>
        <div className="pdf-doc-date">
          <span>{HE.pdf.updatedAt}</span>
          <strong>{dateText}</strong>
        </div>
      </header>

      <div className="pdf-two-col">
        <div className="pdf-info-box">
          <h3 className="pdf-box-title">{HE.pdf.personalDetails}</h3>
          <div className="pdf-kv-grid">
            {profile.birthYear && (
              <div className="pdf-kv">
                <span className="pdf-k">{HE.pdf.fieldBirthYear}:</span>
                <span className="pdf-v">
                  {profile.birthYear}
                  {age !== null ? ` (גיל ${age})` : ''}
                </span>
              </div>
            )}
            {profile.idNumber && (
              <div className="pdf-kv">
                <span className="pdf-k">{HE.pdf.fieldId}:</span>
                <span className="pdf-v" dir="ltr">
                  {profile.idNumber}
                </span>
              </div>
            )}
            <div className="pdf-kv">
              <span className="pdf-k">{HE.pdf.fieldHmo}:</span>
              <span className="pdf-v">{formatHmo(profile) || '—'}</span>
            </div>
            <div className="pdf-kv">
              <span className="pdf-k">{HE.pdf.fieldDoctor}:</span>
              <span className="pdf-v">{formatFamilyDoctor(profile) || '—'}</span>
            </div>
          </div>
        </div>

        <div className="pdf-info-box pdf-emergency-box">
          <h3 className="pdf-box-title">{HE.pdf.emergencyContacts}</h3>
          {profile.emergencyContacts.length > 0 ? (
            <ul className="pdf-contact-list" role="list">
              {profile.emergencyContacts.map((c, idx) => (
                <li key={c.id} className="pdf-contact-item">
                  <div className="pdf-contact-name">
                    <strong>{c.name}</strong>
                    {c.relationship ? ` (${c.relationship})` : ''}
                    {idx === 0 && profile.emergencyContacts.length > 1 ? ' • ראשי' : ''}
                  </div>
                  {c.phone && (
                    <div className="pdf-contact-phone" dir="ltr">
                      {c.phone}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="pdf-empty-text">לא צוינו אנשי קשר</p>
          )}
        </div>
      </div>

      {/* Prominent Safety & Allergies Banner */}
      <div className="pdf-safety-grid">
        <div
          className={`pdf-safety-box ${
            allergies.status === 'alert'
              ? 'pdf-safety-danger'
              : allergies.status === 'none'
                ? 'pdf-safety-safe'
                : 'pdf-safety-neutral'
          }`}
        >
          <div className="pdf-safety-label">{HE.pdf.allergiesHeader}</div>
          <div className="pdf-safety-value">{allergies.text}</div>
        </div>

        <div
          className={`pdf-safety-box ${
            criticalAlerts.length > 0 ? 'pdf-safety-warning' : 'pdf-safety-neutral'
          }`}
        >
          <div className="pdf-safety-label">{HE.pdf.alertsHeader}</div>
          <div className="pdf-safety-value">
            {criticalAlerts.length > 0 ? criticalAlerts.join(' • ') : HE.review.noAlerts}
          </div>
        </div>
      </div>
    </div>
  );

  const renderSection = (sectionId: SectionId) => {
    switch (sectionId) {
      case 'conditions':
        return (
          <section key="conditions" className="pdf-section" data-measure="conditions">
            <h3 className="pdf-section-title">{HE.pdf.conditionsHeader}</h3>
            <div className="pdf-section-body">
              <div className="pdf-inline-field">
                <strong>אבחנות ומצבים: </strong>
                <span>
                  {conditions.length > 0 ? conditions.join(' • ') : HE.review.noConditions}
                </span>
              </div>
              {surgeries && (
                <div className="pdf-inline-field">
                  <strong>{HE.pdf.fieldSurgeries}: </strong>
                  <span>{surgeries}</span>
                </div>
              )}
            </div>
          </section>
        );

      case 'medications':
        return (
          <section key="medications" className="pdf-section" data-measure="medications">
            <h3 className="pdf-section-title">{HE.pdf.medicationsHeader}</h3>
            {profile.medications.length > 0 ? (
              <table className="pdf-meds-table">
                <thead>
                  <tr>
                    <th scope="col">{HE.pdf.medColName}</th>
                    <th scope="col">{HE.pdf.medColDosage}</th>
                    <th scope="col">{HE.pdf.medColTiming}</th>
                    <th scope="col">{HE.pdf.medColPurpose}</th>
                  </tr>
                </thead>
                <tbody>
                  {profile.medications.map((med) => (
                    <tr key={med.id}>
                      <td className="pdf-med-name">{med.name}</td>
                      <td>{formatMedicationDosage(med)}</td>
                      <td>{formatMedicationTimings(med)}</td>
                      <td>{med.purpose || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="pdf-empty-text">
                {profile.hasMedications === 'no' ? HE.review.noMedications : 'לא צוינו תרופות קבועות'}
              </p>
            )}
          </section>
        );

      case 'daily':
        return (
          <section key="daily" className="pdf-section" data-measure="daily">
            <h3 className="pdf-section-title">{HE.pdf.dailyHeader}</h3>
            <div className="pdf-section-body">
              <div className="pdf-inline-field">
                <strong>{HE.pdf.fieldAids}: </strong>
                <span>{dailyAids.length > 0 ? dailyAids.join(' • ') : 'ללא עזרים שצוינו'}</span>
              </div>
              {profile.baselineVitals.trim() && (
                <div className="pdf-inline-field">
                  <strong>{HE.pdf.fieldVitals}: </strong>
                  <span>{profile.baselineVitals}</span>
                </div>
              )}
              {profile.emergencyNotes.trim() && (
                <div className="pdf-inline-field">
                  <strong>{HE.pdf.fieldNotes}: </strong>
                  <span>{profile.emergencyNotes}</span>
                </div>
              )}
            </div>
          </section>
        );

      case 'extras':
        return (
          <section key="extras" className="pdf-section" data-measure="extras">
            <h3 className="pdf-section-title">{HE.pdf.extrasHeader}</h3>
            <div className="pdf-section-body">
              {profile.specialists.length > 0 && (
                <div className="pdf-inline-field">
                  <strong>{HE.pdf.fieldSpecialists}: </strong>
                  <span>
                    {profile.specialists
                      .map((s) => `${s.specialty}${s.name ? ` (${s.name})` : ''}${s.contact ? ` - ${s.contact}` : ''}`)
                      .join(' • ')}
                  </span>
                </div>
              )}
              {insurance && (
                <div className="pdf-inline-field">
                  <strong>{HE.pdf.fieldInsurance}: </strong>
                  <span>{insurance}</span>
                </div>
              )}
              {poa && (
                <div className="pdf-inline-field">
                  <strong>{HE.pdf.fieldPoa}: </strong>
                  <span>{poa}</span>
                </div>
              )}
            </div>
          </section>
        );
    }
  };

  const totalPages = page2Sections.length > 0 ? 2 : 1;

  const renderPageFooter = (pageNum: number) => (
    <footer className="pdf-page-footer">
      <div className="pdf-footer-meta">
        <div className="pdf-footer-attribution">
          <span>{HE.pdf.footerCreatedWith} </span>
          <strong dir="ltr">{SITE_DISPLAY_URL}</strong>
          <span className="pdf-footer-sep"> • </span>
          <span>{HE.pdf.footerQrHint}</span>
        </div>
        <div className="pdf-footer-disclaimer">{HE.pdf.footerDisclaimer}</div>
      </div>

      <div className="pdf-footer-end">
        <span className="pdf-page-num">{HE.pdf.pageOf(pageNum, totalPages)}</span>
        {qrDataUrl && (
          <img
            src={qrDataUrl}
            alt={`קוד QR לאתר ${SITE_DISPLAY_URL}`}
            className="pdf-footer-qr"
            width={48}
            height={48}
          />
        )}
      </div>
    </footer>
  );

  return (
    <>
      {/* Hidden offscreen A4 measurement clone for clean block pagination */}
      <div className="pdf-measure-stage" aria-hidden="true">
        <div ref={measureRef} className="pdf-page pdf-page-measure">
          {renderTopBlock()}
          {activeSections.map((sec) => renderSection(sec))}
        </div>
      </div>

      {/* Rendered A4 page sheets used both for preview, print, and PDF export */}
      <div ref={pagesContainerRef} className="pdf-pages-stack">
        <div className="pdf-page" data-pdf-page="1">
          <div className="pdf-page-content">
            {renderTopBlock()}
            {page1Sections.map((sec) => renderSection(sec))}
          </div>
          {renderPageFooter(1)}
        </div>

        {page2Sections.length > 0 && (
          <div className="pdf-page" data-pdf-page="2">
            <div className="pdf-page-content">
              <header className="pdf-continuation-header">
                <strong>
                  {HE.pdf.docTitle} — {profile.fullName.trim() || 'המשך'}
                </strong>
                <span>{dateText}</span>
              </header>
              {page2Sections.map((sec) => renderSection(sec))}
            </div>
            {renderPageFooter(2)}
          </div>
        )}
      </div>
    </>
  );
}
