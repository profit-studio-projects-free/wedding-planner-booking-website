import type { ReactNode } from 'react';

interface Props {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export default function PageHeader({ eyebrow, title, description, actions }: Props) {
  return (
    <div className="mb-8 md:mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-5">
      <div>
        {eyebrow && (
          <div className="text-[11px] uppercase tracking-[0.28em] text-taupe-600">
            {eyebrow}
          </div>
        )}
        <h1 className="mt-2 font-display text-3xl md:text-4xl text-ink-900 tracking-tightest">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-sm text-ink-700/75 max-w-2xl">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  );
}
