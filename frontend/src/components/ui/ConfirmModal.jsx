import Modal from './Modal';
import Button from './Button';
import { AlertTriangle } from 'lucide-react';

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} size="sm">
    <div className="flex flex-col items-center text-center">
      <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${
        variant === 'danger' ? 'bg-danger-50 text-danger-600' : 
        variant === 'warning' ? 'bg-warning-50 text-warning-600' : 
        'bg-primary-50 text-primary-600'
      }`}>
        <AlertTriangle size={24} />
      </div>
      <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
      <p className="text-muted text-sm mb-6">{message}</p>
    </div>
    <div className="flex gap-3 justify-center w-full">
      <Button variant="outline" fullWidth onClick={onClose} disabled={loading}>
        {cancelText}
      </Button>
      <Button variant={variant} fullWidth onClick={onConfirm} loading={loading}>
        {confirmText}
      </Button>
    </div>
  </Modal>
);

export default ConfirmModal;
