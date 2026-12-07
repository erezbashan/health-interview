import { useEffect, useId, useRef } from 'react';
import { HE } from '../i18n/he';

interface ConfirmDialogProps {
  open: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({ open, onConfirm, onClose }: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const choice = dialog.returnValue;
    dialog.returnValue = '';
    if (choice === 'confirm') {
      onConfirm();
    } else {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onClose={handleClose}
    >
      <h1 id={titleId} className="confirm-dialog-title">
        {HE.confirmClear.title}
      </h1>
      <p id={descId} className="confirm-dialog-body">
        {HE.confirmClear.body}
      </p>
      <form method="dialog" className="confirm-dialog-actions">
        <button type="submit" value="cancel" className="btn btn-secondary" autoFocus>
          {HE.confirmClear.cancel}
        </button>
        <button type="submit" value="confirm" className="btn btn-danger">
          {HE.confirmClear.confirm}
        </button>
      </form>
    </dialog>
  );
}
