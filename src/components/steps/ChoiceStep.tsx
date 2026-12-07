import { useId } from 'react';
import { Check } from 'lucide-react';

export interface ChoiceOption {
  value: string;
  label: string;
  hint?: string;
  tone?: 'default' | 'alert' | 'safe';
}

interface SingleChoiceStepProps {
  mode: 'single';
  question: string;
  hint: string;
  options: ChoiceOption[];
  selected: string;
  onSelect: (value: string) => void;
  otherValue?: string;
  otherTriggerValue?: string;
  otherPlaceholder?: string;
  onOtherChange?: (val: string) => void;
}

interface MultiChoiceStepProps {
  mode: 'multi';
  question: string;
  hint: string;
  options: ChoiceOption[];
  selected: string[];
  exclusiveValue?: string;
  onChange: (values: string[]) => void;
  notesLabel?: string;
  notesPlaceholder?: string;
  notesValue?: string;
  onNotesChange?: (val: string) => void;
}

type ChoiceStepProps = SingleChoiceStepProps | MultiChoiceStepProps;

export function ChoiceStep(props: ChoiceStepProps) {
  const extraId = useId();
  const groupId = useId();

  const toggleMulti = (value: string) => {
    if (props.mode !== 'multi') return;
    const { selected, exclusiveValue, onChange } = props;

    if (exclusiveValue && value === exclusiveValue) {
      onChange(selected.includes(value) ? [] : [value]);
      return;
    }

    const withoutExclusive = exclusiveValue
      ? selected.filter((item) => item !== exclusiveValue)
      : selected;

    if (withoutExclusive.includes(value)) {
      onChange(withoutExclusive.filter((item) => item !== value));
    } else {
      onChange([...withoutExclusive, value]);
    }
  };

  return (
    <div className="step-body">
      <h2 id={groupId} className="step-question-heading">
        {props.question}
      </h2>
      <p className="step-hint">{props.hint}</p>

      <div
        className="choice-list"
        role={props.mode === 'single' ? 'radiogroup' : 'group'}
        aria-labelledby={groupId}
      >
        {props.options.map((opt) => {
          const isSelected =
            props.mode === 'single'
              ? props.selected === opt.value
              : props.selected.includes(opt.value);

          return (
            <button
              key={opt.value}
              type="button"
              role={props.mode === 'single' ? 'radio' : 'checkbox'}
              aria-checked={isSelected}
              className={`choice-card ${isSelected ? 'choice-card-selected' : ''} ${
                opt.tone === 'alert' ? 'choice-card-alert' : ''
              } ${opt.tone === 'safe' ? 'choice-card-safe' : ''}`}
              onClick={() => {
                if (props.mode === 'single') {
                  props.onSelect(opt.value);
                } else {
                  toggleMulti(opt.value);
                }
              }}
            >
              <span className="choice-card-content">
                <span className="choice-card-label">{opt.label}</span>
                {opt.hint && <span className="choice-card-hint">{opt.hint}</span>}
              </span>
              <span className="choice-check-indicator" aria-hidden="true">
                {isSelected && <Check size={20} strokeWidth={3} />}
              </span>
            </button>
          );
        })}
      </div>

      {props.mode === 'single' &&
        props.otherTriggerValue &&
        props.selected === props.otherTriggerValue &&
        props.onOtherChange && (
          <div className="extra-field-block">
            <label htmlFor={extraId} className="field-label">
              {props.otherPlaceholder || 'פירוט'}
            </label>
            <input
              id={extraId}
              type="text"
              className="text-input"
              value={props.otherValue ?? ''}
              onChange={(e) => props.onOtherChange?.(e.target.value)}
              placeholder={props.otherPlaceholder}
            />
          </div>
        )}

      {props.mode === 'multi' && props.notesLabel && props.onNotesChange && (
        <div className="extra-field-block">
          <label htmlFor={extraId} className="field-label">
            {props.notesLabel}
          </label>
          <input
            id={extraId}
            type="text"
            className="text-input"
            value={props.notesValue ?? ''}
            onChange={(e) => props.onNotesChange?.(e.target.value)}
            placeholder={props.notesPlaceholder}
          />
        </div>
      )}
    </div>
  );
}
