import { useEffect, useMemo, useState } from 'react';
import { Home, RotateCcw } from 'lucide-react';
import { HE } from './i18n/he';
import { getVisibleSteps, type WizardStepId } from './data/wizardSteps';
import {
  EMPTY_HEALTH_PROFILE,
  hasAnyProfileData,
  type HealthProfile,
} from './types/healthData';
import {
  clearDraftFromStorage,
  loadDraftFromStorage,
  parseProfileBackupFile,
  saveDraftToStorage,
} from './utils/storage';
import { ConfirmDialog } from './components/ConfirmDialog';
import { WelcomeScreen } from './components/WelcomeScreen';
import { WizardScreen } from './components/WizardScreen';
import { ReviewScreen } from './components/ReviewScreen';
import { ExportScreen } from './components/ExportScreen';

type AppView = 'welcome' | 'wizard' | 'review' | 'export';

export function App() {
  const [profile, setProfile] = useState<HealthProfile>(() => loadDraftFromStorage());
  const [view, setView] = useState<AppView>('welcome');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [returnToReviewMode, setReturnToReviewMode] = useState<boolean>(false);
  const [clearDialogOpen, setClearDialogOpen] = useState<boolean>(false);

  const visibleSteps = useMemo(() => getVisibleSteps(profile), [profile]);
  const hasDraft = useMemo(() => hasAnyProfileData(profile), [profile]);

  useEffect(() => {
    saveDraftToStorage(profile);
  }, [profile]);

  useEffect(() => {
    if (view === 'welcome') {
      document.title = HE.app.title;
    } else if (view === 'review') {
      document.title = `${HE.review.title} | ${HE.app.title}`;
    } else if (view === 'export') {
      document.title = `${HE.export.title} | ${HE.app.title}`;
    } else {
      const current = visibleSteps[Math.min(stepIndex, visibleSteps.length - 1)];
      const sectionLabel = current ? HE.sections[current.section] : '';
      document.title = sectionLabel ? `${sectionLabel} | ${HE.app.title}` : HE.app.title;
    }
  }, [view, stepIndex, visibleSteps]);

  const handleUpdateProfile = (patch: Partial<HealthProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const handleStartNew = () => {
    setReturnToReviewMode(false);
    setStepIndex(0);
    setView('wizard');
  };

  const handleResume = () => {
    setReturnToReviewMode(false);
    setView('wizard');
  };

  const handleImportBackup = async (file: File) => {
    const imported = await parseProfileBackupFile(file);
    setProfile(imported);
    setReturnToReviewMode(false);
    setView('review');
  };

  const handleConfirmClear = () => {
    clearDraftFromStorage();
    setProfile({ ...EMPTY_HEALTH_PROFILE });
    setStepIndex(0);
    setReturnToReviewMode(false);
    setClearDialogOpen(false);
    setView('welcome');
  };

  const handleNextStep = () => {
    if (stepIndex >= visibleSteps.length - 1) {
      setView('review');
    } else {
      setStepIndex((i) => Math.min(i + 1, visibleSteps.length - 1));
    }
  };

  const handleBackStep = () => {
    if (stepIndex <= 0) {
      setView('welcome');
    } else {
      setStepIndex((i) => Math.max(0, i - 1));
    }
  };

  const handleEditStepFromReview = (targetId: WizardStepId) => {
    const idx = visibleSteps.findIndex((s) => s.id === targetId);
    if (idx !== -1) {
      setStepIndex(idx);
      setReturnToReviewMode(true);
      setView('wizard');
    }
  };

  return (
    <div className="app-viewport">
      <div className="app-shell">
        {view !== 'welcome' && (
          <header className="app-topbar">
            <button
              type="button"
              className="topbar-btn"
              onClick={() => {
                setReturnToReviewMode(false);
                setView('welcome');
              }}
              aria-label={HE.nav.homeTitle}
            >
              <Home size={20} aria-hidden="true" />
              <span>פתיחה</span>
            </button>

            <span className="topbar-title">{HE.app.title}</span>

            <button
              type="button"
              className="topbar-btn topbar-btn-danger"
              onClick={() => setClearDialogOpen(true)}
            >
              <RotateCcw size={18} aria-hidden="true" />
              <span>{HE.nav.clearDataShort}</span>
            </button>
          </header>
        )}

        <main className="app-main">
          {view === 'welcome' && (
            <WelcomeScreen
              hasSavedDraft={hasDraft}
              savedName={profile.fullName.trim()}
              onStartNew={handleStartNew}
              onResume={handleResume}
              onJumpToReview={() => setView('review')}
              onImportBackup={handleImportBackup}
              onRequestClear={() => setClearDialogOpen(true)}
            />
          )}

          {view === 'wizard' && (
            <WizardScreen
              profile={profile}
              visibleSteps={visibleSteps}
              currentStepIndex={stepIndex}
              returnToReviewMode={returnToReviewMode}
              onUpdateProfile={handleUpdateProfile}
              onNext={handleNextStep}
              onBack={handleBackStep}
              onReturnToReview={() => {
                setReturnToReviewMode(false);
                setView('review');
              }}
            />
          )}

          {view === 'review' && (
            <ReviewScreen
              profile={profile}
              onEditStep={handleEditStepFromReview}
              onProceedToExport={() => setView('export')}
            />
          )}

          {view === 'export' && (
            <ExportScreen
              profile={profile}
              onBackToReview={() => setView('review')}
            />
          )}
        </main>

        <footer className="app-footer">
          <span>
            {HE.app.versionLabel} v{__APP_VERSION__}
          </span>
          <span aria-hidden="true">•</span>
          <span>שמירה מקומית בלבד</span>
        </footer>
      </div>

      <ConfirmDialog
        open={clearDialogOpen}
        onConfirm={handleConfirmClear}
        onClose={() => setClearDialogOpen(false)}
      />
    </div>
  );
}

export default App;
