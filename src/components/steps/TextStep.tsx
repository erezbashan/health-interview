import { useId } from 'react';

interface TextStepProps {
  question: string;
  hint: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  multiline?: boolean;
  inputMode?: 'text' | 'numeric' | 'tel';
  type?: 'text' | 'tel';
  autoComplete?: string;
  maxLength?: number;
  dir?: 'rtl' | 'ltr';
  extraHint?: string | null;
  unsureChecked?: boolean;
  unsureLabel?: string;
  onUnsureChange?: (checked: boolean) => void;
}

export function TextStep({
  question,
  hint,
  placeholder,
  value,
  onChange,
  onSubmit,
  multiline = false,
  inputMode = 'text',
  type = 'text',
  autoComplete = 'off',
  maxLength,
  dir = 'rtl',
  extraHint,
  unsureChecked,
  unsureLabel,
  onUnsureChange,
}: TextStepProps) {
  const inputId = useId();
  const hintId = useId();
  const unsureId = useId();

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="step-body">
      <label htmlFor={inputId} className="step-question-label">
        {question}
      </label>
      <p id={hintId} className="step-hint">
        {hint}
      </p>

      {multiline ? (
        <textarea
          id={inputId}
          name={inputId}
          className="text-input text-area"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-describedby={hintId}
          rows={4}
          dir={dir}
        />
      ) : (
        <input
          id={inputId}
          name={inputId}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          enterKeyHint="next"
          maxLength={maxLength}
          dir={dir}
          className="text-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-describedby={hintId}
        />
      )}

      {extraHint && (
        <p className="step-live-badge" aria-live="polite">
          {extraHint}
        </p>
      )}

      {unsureLabel && onUnsureChange && (
        <div className="unsure-checkbox-row">
          <input
            id={unsureId}
            type="checkbox"
            className="large-checkbox"
            checked={Boolean(unsureChecked)}
            onChange={(e) => onUnsureChange(e.target.checked)}
          />
          <label htmlFor={unsureId} className="unsure-checkbox-label">
            {unsureLabel}
          </label>
        </div>
      )}
    </div>
  );
}
