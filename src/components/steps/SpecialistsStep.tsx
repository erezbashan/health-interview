import { useEffect, useId, useState } from 'react';
import { Plus, Trash2, Stethoscope, Pencil, ArrowLeft, ArrowRight } from 'lucide-react';
import { HE } from '../../i18n/he';
import { createId, type SpecialistItem } from '../../types/healthData';

interface SpecialistsStepProps {
  specialists: SpecialistItem[];
  onChange: (specialists: SpecialistItem[]) => void;
  onSubFlowChange: (active: boolean) => void;
}

type SubStep = 'list' | 'specialty' | 'name' | 'contact';

export function SpecialistsStep({
  specialists,
  onChange,
  onSubFlowChange,
}: SpecialistsStepProps) {
  const [subStep, setSubStep] = useState<SubStep>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftSpecialty, setDraftSpecialty] = useState('');
  const [draftName, setDraftName] = useState('');
  const [draftContact, setDraftContact] = useState('');
  const inputId = useId();

  useEffect(() => {
    onSubFlowChange(subStep !== 'list');
    return () => onSubFlowChange(false);
  }, [subStep, onSubFlowChange]);

  const startAdd = () => {
    setEditingId(null);
    setDraftSpecialty('');
    setDraftName('');
    setDraftContact('');
    setSubStep('specialty');
  };

  const startEdit = (item: SpecialistItem) => {
    setEditingId(item.id);
    setDraftSpecialty(item.specialty);
    setDraftName(item.name);
    setDraftContact(item.contact);
    setSubStep('specialty');
  };

  const removeItem = (id: string) => {
    onChange(specialists.filter((s) => s.id !== id));
  };

  const saveDraft = () => {
    if (!draftSpecialty.trim() && !draftName.trim()) {
      setSubStep('list');
      return;
    }
    const nextItem: SpecialistItem = {
      id: editingId ?? createId(),
      specialty: draftSpecialty.trim() || 'רופא מקצועי',
      name: draftName.trim(),
      contact: draftContact.trim(),
    };
    if (editingId) {
      onChange(specialists.map((s) => (s.id === editingId ? nextItem : s)));
    } else {
      onChange([...specialists, nextItem]);
    }
    setSubStep('list');
  };

  if (subStep === 'specialty') {
    return (
      <div className="step-body">
        <span className="substep-pill">שלב 1 מתוך 3 — רופא מקצועי</span>
        <h2 className="step-question-heading">{HE.steps.specialists.subSpecialtyQuestion}</h2>
        <div className="chip-grid">
          {HE.options.specialties.map((spec) => {
            const active = draftSpecialty === spec;
            return (
              <button
                key={spec}
                type="button"
                className={`pill-chip ${active ? 'pill-chip-selected' : ''}`}
                aria-pressed={active}
                onClick={() => setDraftSpecialty(spec)}
              >
                {spec}
              </button>
            );
          })}
        </div>
        <div className="extra-field-block">
          <label htmlFor={inputId} className="field-label">
            {HE.steps.specialists.subSpecialtyPlaceholder}
          </label>
          <input
            id={inputId}
            type="text"
            className="text-input"
            value={draftSpecialty}
            onChange={(e) => setDraftSpecialty(e.target.value)}
            placeholder="למשל: אונקולוג, רופא ריאות"
          />
        </div>
        <div className="substep-actions">
          <button type="button" className="btn btn-primary btn-lg" onClick={() => setSubStep('name')}>
            <span>המשך לשם הרופא/ה</span>
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setSubStep('list')}>
            {HE.steps.specialists.cancelAdd}
          </button>
        </div>
      </div>
    );
  }

  if (subStep === 'name') {
    return (
      <div className="step-body">
        <span className="substep-pill">שלב 2 מתוך 3 — רופא מקצועי</span>
        <label htmlFor={inputId} className="step-question-label">
          {HE.steps.specialists.subNameQuestion}
        </label>
        <input
          id={inputId}
          type="text"
          className="text-input"
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          placeholder={HE.steps.specialists.subNamePlaceholder}
          enterKeyHint="next"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              setSubStep('contact');
            }
          }}
        />
        <div className="substep-actions">
          <button type="button" className="btn btn-primary btn-lg" onClick={() => setSubStep('contact')}>
            <span>המשך למרפאה / טלפון</span>
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setSubStep('specialty')}>
            <ArrowRight size={18} aria-hidden="true" />
            <span>חזרה להתמחות</span>
          </button>
        </div>
      </div>
    );
  }

  if (subStep === 'contact') {
    return (
      <div className="step-body">
        <span className="substep-pill">שלב 3 מתוך 3 — רופא מקצועי</span>
        <label htmlFor={inputId} className="step-question-label">
          {HE.steps.specialists.subContactQuestion}
        </label>
        <input
          id={inputId}
          type="text"
          className="text-input"
          value={draftContact}
          onChange={(e) => setDraftContact(e.target.value)}
          placeholder={HE.steps.specialists.subContactPlaceholder}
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
            {HE.steps.specialists.saveSpecialist}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setSubStep('name')}>
            <ArrowRight size={18} aria-hidden="true" />
            <span>חזרה לשם</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="step-body">
      <h2 className="step-question-heading">{HE.steps.specialists.question}</h2>
      <p className="step-hint">{HE.steps.specialists.hint}</p>

      {specialists.length === 0 ? (
        <div className="empty-list-box">{HE.steps.specialists.emptyNote}</div>
      ) : (
        <ul className="added-items-list" role="list">
          {specialists.map((item) => (
            <li key={item.id} className="added-item-card">
              <div className="added-item-main">
                <div className="added-item-title">
                  <Stethoscope size={18} className="inline-icon" aria-hidden="true" />
                  <span>
                    {item.specialty}
                    {item.name ? ` — ${item.name}` : ''}
                  </span>
                </div>
                {item.contact && <div className="added-item-meta">{item.contact}</div>}
              </div>
              <div className="added-item-actions">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`ערוך ${item.specialty}`}
                  onClick={() => startEdit(item)}
                >
                  <Pencil size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn-danger"
                  aria-label={`מחק ${item.specialty}`}
                  onClick={() => removeItem(item.id)}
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
          {specialists.length === 0
            ? HE.steps.specialists.addFirst
            : HE.steps.specialists.addAnother}
        </span>
      </button>
    </div>
  );
}
