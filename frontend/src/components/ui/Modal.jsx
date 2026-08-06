import React, { useEffect } from 'react';
import { cn } from '../../lib/cn';
import { X } from 'lucide-react';
import { Button } from './Button';

export const Modal = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = 'max-w-lg',
}) => {
  // Handle Keyboard Escape key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-none animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      aria-describedby={description ? "modal-description" : undefined}
    >
      {/* Backdrop click listener */}
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      {/* Modal Dialog Content */}
      <div
        className={cn(
          "relative bg-white rounded-gov shadow-modal border border-gov-slate-200 w-full z-10 flex flex-col max-h-[90vh] overflow-hidden",
          maxWidth
        )}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gov-slate-200 flex items-center justify-between bg-gov-slate-50">
          <div className="flex flex-col gap-0.5">
            <h2 id="modal-title" className="text-base font-semibold text-gov-slate-900">
              {title}
            </h2>
            {description && (
              <p id="modal-description" className="text-xs text-gov-slate-500">
                {description}
              </p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1 h-8 w-8 text-gov-slate-500 hover:text-gov-slate-900"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto text-sm text-gov-slate-700">
          {children}
        </div>

        {/* Optional Footer */}
        {footer && (
          <div className="px-6 py-3.5 bg-gov-slate-50 border-t border-gov-slate-200 flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
