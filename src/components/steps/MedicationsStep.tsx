import { useEffect, useId, useMemo, useState } from 'react';
import { Plus, Trash2, Pill, Pencil, ArrowLeft, ArrowRight } from 'lucide-react';
import { HE } from '../../i18n/he';
import { filterMedicationSuggestions } from '../../data/israeliMeds';
import {
  createId,
  type MedicationItem,
  type MedicationTiming,
} from '../../types/healthData';
import { formatMedicationDosage, formatMedicationTimings } from '../../utils/formatters';

interface MedicationsStepProps {
  medications: MedicationItem[];
  onChange: (medications: MedicationItem[]) => void;
  onSubFlowChange: (active: boolean) => void;
}

type SubStep = 'list' | 'name' | 'dosage' | 'purpose';

const TIMING_ORDER: MedicationTiming[] = ['morning', 'noon', 'evening', 'bedtime', 'asNeeded'];

export function MedicationsStep({
  medications,
  onChange,
  onSubFlowChange,
}: MedicationsStepProps) {
  const [subStep, setSubStep] = useState<SubStep>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftDosage, setDraftDosage] = useState('');
  const [draftDosageUnsure, setDraftDosageUnsure] = useState(false);
  const [draftTimings, setDraftTimings] = useState<MedicationTiming[]>([]);
  const [draftPurpose, setDraftPurpose] = useState('');

  const inputId = useId();
  const unsureId = useId();

  useEffect(() => {
    onSubFlowChange(subStep !== 'list');
    return () => onSubFlowChange(false);
  }, [subStep, onSubFlowChange]);

  const suggestions = useMemo(() => filterMedicationSuggestions(draftName), [draftName]);

  const startAdd = () => {
    setEditingId(null);
    setDraftName('');
    setDraftDosage('');
    setDraftDosageUnsure(false);
    setDraftTimings([]);
    setDraftPurpose('');
    setSubStep('name');
  };

  const startEdit = (med: MedicationItem) => {
    setEditingId(med.id);
    setDraftName(med.name);
    setDraftDosage(med.dosage);
    setDraftDosageUnsure(med.dosageUnsure);
    setDraftTimings([...med.timings]);
    setDraftPurpose(med.purpose);
    setSubStep('name');
  };

  const removeMed = (id: string) => {
    onChange(medications.filter((m) => m.id !== id));
  };

  const toggleTiming = (timing: MedicationTiming) => {
    setDraftTimings((prev) =>
      prev.includes(timing) ? prev.filter((t) => t !== timing) : [...prev, timing]
    );
  };

  const saveDraft = () => {
    const cleanedName = draftName.trim();
    if (!cleanedName) {
      setSubStep('list');
      return;
    }
    const nextMed: MedicationItem = {
      id: editingId ?? createId(),
      name: cleanedName,
      dosage: draftDosage.trim(),
      dosageUnsure: draftDosageUnsure,
      timings: draftTimings,
      purpose: draftPurpose.trim(),
    };
    if (editingId) {
      onChange(medications.map((m) => (m.id === editingId ? nextMed : m)));
    } else {
      onChange([...medications, nextMed]);
    }
    setSubStep('list');
  };

  if (subStep === 'name') {
    return (
      <div className="step-body">
        <span className="substep-pill">שלב 1 מתוך 3 — תרופה</span>
        <label htmlFor={inputId} className="step-question-label">
          {HE.steps.medications.subNameQuestion}
        </label>
        <p className="step-hint">{HE.steps.medications.subNameHint}</p>
        <input
          id={inputId}
          type="text"
          className="text-input"
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          placeholder={HE.steps.medications.subNamePlaceholder}
          enterKeyHint="next"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing && draftName.trim()) {
              e.preventDefault();
              setSubStep('dosage');
            }
          }}
        />

        {suggestions.length > 0 && (
          <div className="suggestions-box" aria-label="הצעות לשמות תרופות">
            {suggestions.map((item) => (
              <button
                key={item.label}
                type="button"
                className="suggestion-btn"
                onClick={() => {
                  setDraftName(item.label);
                  if (!draftPurpose && item.typicalPurpose) {
                    setDraftPurpose(item.typicalPurpose);
                  }
                }}
              >
                <span className="suggestion-main">{item.label}</span>
                {item.typicalPurpose && (
                  <span className="suggestion-sub">{item.typicalPurpose}</span>
                )}
              </button>
            ))}
          </div>
        )}

        <div className="substep-actions">
          <button
            type="button"
            className="btn btn-primary btn-lg"
            disabled={!draftName.trim()}
            onClick={() => setSubStep('dosage')}
          >
            <span>{HE.steps.medications.nextToTiming}</span>
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setSubStep('list')}>
            {HE.steps.medications.cancelAdd}
          </button>
        </div>
      </div>
    );
  }

  if (subStep === 'dosage') {
    return (
      <div className="step-body">
        <span className="substep-pill">שלב 2 מתוך 3 — {draftName}</span>
        <label htmlFor={inputId} className="step-question-label">
          {HE.steps.medications.subDosageQuestion}
        </label>
        <p className="step-hint">{HE.steps.medications.subDosageHint}</p>
        <input
          id={inputId}
          type="text"
          className="text-input"
          value={draftDosage}
          onChange={(e) => setDraftDosage(e.target.value)}
          placeholder={HE.steps.medications.subDosagePlaceholder}
          enterKeyHint="next"
        />

        <div className="unsure-checkbox-row">
          <input
            id={unsureId}
            type="checkbox"
            className="large-checkbox"
            checked={draftDosageUnsure}
            onChange={(e) => setDraftDosageUnsure(e.target.checked)}
          />
          <label htmlFor={unsureId} className="unsure-checkbox-label">
            {HE.unsureFlag.dosage}
          </label>
        </div>

        <div className="extra-field-block">
          <span className="field-label">{HE.steps.medications.timingsLabel}</span>
          <div className="chip-grid">
            {TIMING_ORDER.map((timing) => {
              const active = draftTimings.includes(timing);
              return (
                <button
                  key={timing}
                  type="button"
                  className={`pill-chip ${active ? 'pill-chip-selected' : ''}`}
                  aria-pressed={active}
                  onClick={() => toggleTiming(timing)}
                >
                  {HE.options.timings[timing]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="substep-actions">
          <button type="button" className="btn btn-primary btn-lg" onClick={() => setSubStep('purpose')}>
            <span>{HE.steps.medications.nextToPurpose}</span>
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setSubStep('name')}>
            <ArrowRight size={18} aria-hidden="true" />
            <span>חזרה לשם התרופה</span>
          </button>
        </div>
      </div>
    );
  }

  if (subStep === 'purpose') {
    return (
      <div className="step-body">
        <span className="substep-pill">שלב 3 מתוך 3 — {draftName}</span>
        <label htmlFor={inputId} className="step-question-label">
          {HE.steps.medications.subPurposeQuestion}
        </label>
        <p className="step-hint">{HE.steps.medications.subPurposeHint}</p>
        <input
          id={inputId}
          type="text"
          className="text-input"
          value={draftPurpose}
          onChange={(e) => setDraftPurpose(e.target.value)}
          placeholder={HE.steps.medications.subPurposePlaceholder}
          enterKeyHint="done"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              saveDraft();
            }
          }}
        />

        <div className="substep-actions">
          <button type="button" className="btn btn-primary btn-lg" onClick={saveDraft}>
            {HE.steps.medications.saveMedication}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setSubStep('dosage')}>
            <ArrowRight size={18} aria-hidden="true" />
            <span>חזרה למינון</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="step-body">
      <h2 className="step-question-heading">{HE.steps.medications.question}</h2>
      <p className="step-hint">{HE.steps.medications.hint}</p>

      {medications.length === 0 ? (
        <div className="empty-list-box">{HE.steps.medications.emptyNote}</div>
      ) : (
        <ul className="added-items-list" role="list">
          {medications.map((med) => (
            <li key={med.id} className="added-item-card">
              <div className="added-item-main">
                <div className="added-item-title">
                  <Pill size={18} className="inline-icon" aria-hidden="true" />
                  <span>{med.name}</span>
                </div>
                <div className="added-item-meta">
                  <span>מינון: {formatMedicationDosage(med)}</span>
                  <span>מועד: {formatMedicationTimings(med)}</span>
                  {med.purpose && <span>מטרה: {med.purpose}</span>}
                </div>
              </div>
              <div className="added-item-actions">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`ערוך ${med.name}`}
                  onClick={() => startEdit(med)}
                >
                  <Pencil size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn-danger"
                  aria-label={`מחק ${med.name}`}
                  onClick={() => removeMed(med.id)}
                >
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <button type="button" className="btn btn-outline-accent btn-lg" onClick={startAdd}>
        <Plus size={22} aria-hidden="true" />
        <span>
          {medications.length === 0
            ? HE.steps.medications.addFirst
            : HE.steps.medications.addAnother}
        </span>
      </button>
    </div>
  );
}
