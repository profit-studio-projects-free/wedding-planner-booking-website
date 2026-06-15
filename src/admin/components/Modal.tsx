import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center px-4 py-6">
      <div
        className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        className={
          'relative w-full ' +
          widths[size] +
          ' card-soft p-6 md:p-8 animate-fade-up max-h-[90vh] overflow-y-auto'
        }
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 h-9 w-9 grid place-items-center rounded-full hover:bg-ivory-100 transition-colors"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        <h3 className="font-display text-2xl text-ink-900 pr-10">{title}</h3>
        {description && (
          <p className="mt-1 text-sm text-ink-700/75">{description}</p>
        )}
        <div className="mt-6">{children}</div>
        {footer && (
          <div className="mt-8 pt-5 border-t border-ink-800/[0.06] flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
