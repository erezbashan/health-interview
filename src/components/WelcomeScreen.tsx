import { useRef, useState } from 'react';
import { FileText, FolderOpen, Lock, Mic, RotateCcw, ArrowLeft } from 'lucide-react';
import { HE } from '../i18n/he';

interface WelcomeScreenProps {
  hasSavedDraft: boolean;
  savedName: string;
  onStartNew: () => void;
  onResume: () => void;
  onJumpToReview: () => void;
  onImportBackup: (file: File) => Promise<void>;
  onRequestClear: () => void;
}

export function WelcomeScreen({
  hasSavedDraft,
  savedName,
  onStartNew,
  onResume,
  onJumpToReview,
  onImportBackup,
  onRequestClear,
}: WelcomeScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState('');

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImportError('');
    try {
      await onImportBackup(file);
    } catch {
      setImportError('הקובץ שנבחר אינו קובץ גיבוי תקין של סיכום רפואי.');
    }
  };

  return (
    <section className="welcome-screen">
      <div className="welcome-hero">
        <div className="welcome-icon-badge" aria-hidden="true">
          <FileText size={32} strokeWidth={2} />
        </div>
        <h1 className="welcome-title">{HE.app.title}</h1>
        <p className="welcome-subtitle">{HE.app.subtitle}</p>
      </div>

      <div className="privacy-card">
        <Lock size={22} className="privacy-icon" aria-hidden="true" />
        <div>
          <strong className="privacy-title">{HE.app.privacyTitle}</strong>
          <p className="privacy-body">{HE.app.privacyBody}</p>
        </div>
      </div>

      <div className="welcome-actions">
        {hasSavedDraft ? (
          <>
            <button type="button" className="btn btn-primary btn-lg" onClick={onResume}>
              <span>
                {HE.app.resumeButton}
                {savedName ? ` (${savedName})` : ''}
              </span>
              <ArrowLeft size={22} aria-hidden="true" />
            </button>
            <button type="button" className="btn btn-secondary btn-lg" onClick={onJumpToReview}>
              {HE.app.reviewDraftButton}
            </button>
            <button type="button" className="btn btn-ghost-danger" onClick={onRequestClear}>
              <RotateCcw size={18} aria-hidden="true" />
              <span>{HE.app.clearAllButton}</span>
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-primary btn-lg" onClick={onStartNew}>
            <span>{HE.app.startButton}</span>
            <ArrowLeft size={22} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="tip-pill">
        <Mic size={18} className="tip-pill-icon" aria-hidden="true" />
        <span>{HE.app.dictationHint}</span>
      </div>

      <div className="welcome-secondary">
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="visually-hidden"
          onChange={handleFileChange}
          aria-label={HE.app.loadBackupButton}
        />
        <button
          type="button"
          className="link-button"
          onClick={() => fileInputRef.current?.click()}
        >
          <FolderOpen size={18} aria-hidden="true" />
          <span>{HE.app.loadBackupButton}</span>
        </button>
        {importError && (
          <p className="error-text" role="alert">
            {importError}
          </p>
        )}
      </div>

      <p className="disclaimer-note">{HE.app.disclaimerShort}</p>
    </section>
  );
}
