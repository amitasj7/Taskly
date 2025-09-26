import React from 'react';

interface KeyboardShortcut {
  key: string;
  description: string;
}

interface KeyboardHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  shortcuts: KeyboardShortcut[];
}

const KeyboardHelpModal: React.FC<KeyboardHelpModalProps> = ({ isOpen, onClose, shortcuts }) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div 
      className="modal-backdrop" 
      onClick={handleBackdropClick}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-labelledby="keyboard-help-title"
    >
      <div className="modal-content">
        <div className="modal-header">
          <h2 id="keyboard-help-title">Keyboard Shortcuts</h2>
          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Close keyboard shortcuts help"
          >
            ×
          </button>
        </div>
        
        <div className="modal-body">
          <div className="shortcuts-grid">
            {shortcuts.map(({ key, description }) => (
              <div key={key} className="shortcut-item">
                <kbd className="shortcut-key">{key}</kbd>
                <span className="shortcut-description">{description}</span>
              </div>
            ))}
          </div>
          
          <div className="modal-footer">
            <p className="help-note">
              <strong>Tip:</strong> Keyboard shortcuts work when not typing in input fields.
              Press <kbd>Esc</kbd> to exit input fields and use shortcuts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KeyboardHelpModal;
