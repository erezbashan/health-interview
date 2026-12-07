import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Download,
  Loader2,
  Printer,
  Save,
  Share2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { HE } from '../i18n/he';
import type { HealthProfile } from '../types/healthData';
import { exportProfileBackupJson } from '../utils/storage';
import { SummaryDocument } from './SummaryDocument';

interface ExportScreenProps {
  profile: HealthProfile;
  onBackToReview: () => void;
}

export function ExportScreen({ profile, onBackToReview }: ExportScreenProps) {
  const exportHostRef = useRef<HTMLDivElement>(null);
  const previewFrameRef = useRef<HTMLDivElement>(null);
  const previewInnerRef = useRef<HTMLDivElement>(null);
  const [previewScale, setPreviewScale] = useState(0.42);
  const [previewHeight, setPreviewHeight] = useState(500);
  const [busyMode, setBusyMode] = useState<'share' | 'download' | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    const updateMetrics = () => {
      const containerWidth = previewFrameRef.current?.clientWidth ?? 340;
      const nextScale = Math.min(1, Math.max(0.32, (containerWidth - 16) / 794));
      setPreviewScale(nextScale);
      const rawHeight = previewInnerRef.current?.scrollHeight ?? 1123;
      setPreviewHeight(Math.ceil(rawHeight * nextScale) + 20);
    };
    updateMetrics();
    window.addEventListener('resize', updateMetrics);

    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateMetrics) : null;
    if (observer && previewInnerRef.current) {
      observer.observe(previewInnerRef.current);
    }

    return () => {
      window.removeEventListener('resize', updateMetrics);
      observer?.disconnect();
    };
  }, [profile]);

  const handleAction = async (mode: 'share' | 'download') => {
    if (!exportHostRef.current || busyMode) return;
    setBusyMode(mode);
    setStatusMessage('');
    setErrorMessage('');

    try {
      const {
        generateSummaryPdfFile,
        shareOrDownloadPdf,
        triggerFileDownload,
      } = await import('../utils/pdfGenerator');
      const file = await generateSummaryPdfFile(exportHostRef.current, profile.fullName);
      if (mode === 'share') {
        const outcome = await shareOrDownloadPdf(file, profile.fullName);
        if (outcome === 'shared') {
          setStatusMessage(HE.export.shareSuccessHint);
        } else if (outcome === 'downloaded') {
          setStatusMessage(HE.export.shareFallbackHint);
        }
      } else {
        triggerFileDownload(file);
        setStatusMessage(HE.export.shareFallbackHint);
      }
    } catch {
      setErrorMessage(HE.export.pdfError);
    } finally {
      setBusyMode(null);
    }
  };

  return (
    <section className="export-screen">
      <div className="export-header">
        <h1 className="export-title">{HE.export.title}</h1>
        <p className="export-subtitle">{HE.export.subtitle}</p>
      </div>

      <div className="export-actions-card">
        <button
          type="button"
          className="btn btn-whatsapp btn-lg"
          disabled={busyMode !== null}
          onClick={() => handleAction('share')}
        >
          {busyMode === 'share' ? (
            <Loader2 size={22} className="spin" aria-hidden="true" />
          ) : (
            <Share2 size={22} aria-hidden="true" />
          )}
          <span>{busyMode === 'share' ? HE.export.generating : HE.export.shareWhatsApp}</span>
        </button>

        <div className="export-secondary-actions">
          <button
            type="button"
            className="btn btn-primary"
            disabled={busyMode !== null}
            onClick={() => handleAction('download')}
          >
            {busyMode === 'download' ? (
              <Loader2 size={18} className="spin" aria-hidden="true" />
            ) : (
              <Download size={18} aria-hidden="true" />
            )}
            <span>{HE.export.downloadPdf}</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => window.print()}
          >
            <Printer size={18} aria-hidden="true" />
            <span>{HE.export.printButton}</span>
          </button>
        </div>

        {statusMessage && (
          <div className="status-banner status-banner-ok" role="status">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="status-banner status-banner-err" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Scaled live visual preview of the exact A4 PDF document */}
      <div className="preview-section">
        <h2 className="preview-heading">תצוגה מקדימה של המסמך</h2>
        <div
          ref={previewFrameRef}
          className="pdf-preview-viewport"
          style={{ height: `${previewHeight}px` }}
        >
          <div
            ref={previewInnerRef}
            className="pdf-preview-scaler"
            style={{
              transform: `scale(${previewScale})`,
              transformOrigin: 'top center',
            }}
          >
            <SummaryDocument profile={profile} />
          </div>
        </div>
      </div>

      {/* Offscreen full-size unscaled A4 host dedicated to crisp PDF capture & printing */}
      <div className="pdf-capture-host" aria-hidden="true">
        <SummaryDocument profile={profile} pagesContainerRef={exportHostRef} />
      </div>

      {/* Tucked-away JSON backup for editing months later */}
      <div className="backup-card">
        <h2 className="backup-title">{HE.export.saveBackupTitle}</h2>
        <p className="backup-hint">{HE.export.saveBackupHint}</p>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => exportProfileBackupJson(profile)}
        >
          <Save size={18} aria-hidden="true" />
          <span>{HE.export.saveBackupButton}</span>
        </button>
      </div>

      <button type="button" className="btn btn-ghost" onClick={onBackToReview}>
        <ArrowRight size={18} aria-hidden="true" />
        <span>{HE.export.backToReview}</span>
      </button>
    </section>
  );
}
