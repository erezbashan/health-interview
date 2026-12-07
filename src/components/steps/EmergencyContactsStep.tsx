import { useEffect, useId, useState } from 'react';
import { Plus, Trash2, Phone, Pencil, ArrowLeft, ArrowRight } from 'lucide-react';
import { HE } from '../../i18n/he';
import { createId, type EmergencyContact } from '../../types/healthData';

interface EmergencyContactsStepProps {
  contacts: EmergencyContact[];
  onChange: (contacts: EmergencyContact[]) => void;
  onSubFlowChange: (active: boolean) => void;
}

type SubStep = 'list' | 'name' | 'relation' | 'phone';

export function EmergencyContactsStep({
  contacts,
  onChange,
  onSubFlowChange,
}: EmergencyContactsStepProps) {
  const [subStep, setSubStep] = useState<SubStep>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftRelation, setDraftRelation] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const inputId = useId();

  useEffect(() => {
    onSubFlowChange(subStep !== 'list');
    return () => onSubFlowChange(false);
  }, [subStep, onSubFlowChange]);

  const startAdd = () => {
    setEditingId(null);
    setDraftName('');
    setDraftRelation('');
    setDraftPhone('');
    setSubStep('name');
  };

  const startEdit = (contact: EmergencyContact) => {
    setEditingId(contact.id);
    setDraftName(contact.name);
    setDraftRelation(contact.relationship);
    setDraftPhone(contact.phone);
    setSubStep('name');
  };

  const removeContact = (id: string) => {
    onChange(contacts.filter((c) => c.id !== id));
  };

  const saveDraft = () => {
    const cleanedName = draftName.trim();
    const cleanedPhone = draftPhone.trim();
    if (!cleanedName && !cleanedPhone) {
      setSubStep('list');
      return;
    }
    const nextItem: EmergencyContact = {
      id: editingId ?? createId(),
      name: cleanedName || 'איש קשר',
      relationship: draftRelation.trim(),
      phone: cleanedPhone,
    };
    if (editingId) {
      onChange(contacts.map((c) => (c.id === editingId ? nextItem : c)));
    } else {
      onChange([...contacts, nextItem]);
    }
    setSubStep('list');
  };

  if (subStep === 'name') {
    return (
      <div className="step-body">
        <span className="substep-pill">שלב 1 מתוך 3 — איש קשר</span>
        <label htmlFor={inputId} className="step-question-label">
          {HE.steps.emergencyContacts.subNameQuestion}
        </label>
        <input
          id={inputId}
          type="text"
          className="text-input"
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          placeholder={HE.steps.emergencyContacts.subNamePlaceholder}
          enterKeyHint="next"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              setSubStep('relation');
            }
          }}
        />
        <div className="substep-actions">
          <button type="button" className="btn btn-primary btn-lg" onClick={() => setSubStep('relation')}>
            <span>המשך לקרבה</span>
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setSubStep('list')}>
            {HE.steps.emergencyContacts.cancelAdd}
          </button>
        </div>
      </div>
    );
  }

  if (subStep === 'relation') {
    return (
      <div className="step-body">
        <span className="substep-pill">שלב 2 מתוך 3 — איש קשר</span>
        <h2 className="step-question-heading">{HE.steps.emergencyContacts.subRelationQuestion}</h2>
        <div className="chip-grid">
          {HE.options.relationships.map((rel) => {
            const active = draftRelation === rel;
            return (
              <button
                key={rel}
                type="button"
                className={`pill-chip ${active ? 'pill-chip-selected' : ''}`}
                aria-pressed={active}
                onClick={() => setDraftRelation(rel)}
              >
                {rel}
              </button>
            );
          })}
        </div>
        <div className="extra-field-block">
          <label htmlFor={inputId} className="field-label">
            {HE.steps.emergencyContacts.subRelationPlaceholder}
          </label>
          <input
            id={inputId}
            type="text"
            className="text-input"
            value={draftRelation}
            onChange={(e) => setDraftRelation(e.target.value)}
            placeholder="למשל: שכן, עורך דין..."
            enterKeyHint="next"
          />
        </div>
        <div className="substep-actions">
          <button type="button" className="btn btn-primary btn-lg" onClick={() => setSubStep('phone')}>
            <span>המשך לטלפון</span>
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setSubStep('name')}>
            <ArrowRight size={18} aria-hidden="true" />
            <span>חזרה לשם</span>
          </button>
        </div>
      </div>
    );
  }

  if (subStep === 'phone') {
    return (
      <div className="step-body">
        <span className="substep-pill">שלב 3 מתוך 3 — איש קשר</span>
        <label htmlFor={inputId} className="step-question-label">
          {HE.steps.emergencyContacts.subPhoneQuestion}
        </label>
        <input
          id={inputId}
          type="tel"
          inputMode="tel"
          dir="ltr"
          className="text-input text-input-ltr"
          value={draftPhone}
          onChange={(e) => setDraftPhone(e.target.value)}
          placeholder={HE.steps.emergencyContacts.subPhonePlaceholder}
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
            {HE.steps.emergencyContacts.saveContact}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setSubStep('relation')}>
            <ArrowRight size={18} aria-hidden="true" />
            <span>חזרה לקרבה</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="step-body">
      <h2 className="step-question-heading">{HE.steps.emergencyContacts.question}</h2>
      <p className="step-hint">{HE.steps.emergencyContacts.hint}</p>

      {contacts.length === 0 ? (
        <div className="empty-list-box">{HE.steps.emergencyContacts.emptyNote}</div>
      ) : (
        <ul className="added-items-list" role="list">
          {contacts.map((contact, idx) => (
            <li key={contact.id} className="added-item-card">
              <div className="added-item-main">
                <div className="added-item-title">
                  {contact.name}
                  {idx === 0 && <span className="mini-tag">ראשי</span>}
                </div>
                <div className="added-item-meta">
                  {contact.relationship && <span>{contact.relationship}</span>}
                  {contact.phone && (
                    <span className="ltr-inline">
                      <Phone size={15} aria-hidden="true" /> {contact.phone}
                    </span>
                  )}
                </div>
              </div>
              <div className="added-item-actions">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`ערוך ${contact.name}`}
                  onClick={() => startEdit(contact)}
                >
                  <Pencil size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn-danger"
                  aria-label={`מחק ${contact.name}`}
                  onClick={() => removeContact(contact.id)}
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
          {contacts.length === 0
            ? HE.steps.emergencyContacts.addFirst
            : HE.steps.emergencyContacts.addAnother}
        </span>
      </button>
    </div>
  );
}
