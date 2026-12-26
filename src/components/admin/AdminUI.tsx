import React, { useState } from 'react';
import { AlertCircle, Check, Trash2, X } from 'lucide-react';
import type { EnquiryStatus, LocalizedText } from '../../types/hospitality';

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isValidOptionalHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function csvCell(value: string | number | null | undefined): string {
  const raw = String(value ?? '');
  // Neutralize formula injection characters for spreadsheet safety
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const INPUT_CLASS =
  'w-full min-w-0 border border-[#DED6C6] bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#1C1C1C] placeholder:text-[#5C5850]/55 focus:outline-none focus:border-[#20382F] transition-colors';

export const SELECT_CLASS =
  'w-full min-w-0 border border-[#DED6C6] bg-white px-3.5 py-2.5 text-base sm:text-sm text-[#1C1C1C] focus:outline-none focus:border-[#20382F] transition-colors';

export const PRIMARY_BTN =
  'bg-[#20382F] text-[#F5F0E7] hover:bg-[#152620] disabled:opacity-50 transition-colors px-5 py-2.5 text-[11px] tracking-[0.16em] uppercase inline-flex items-center justify-center gap-2 cursor-pointer';

export const SECONDARY_BTN =
  'border border-[#DED6C6] bg-white text-[#1C1C1C] hover:border-[#20382F] hover:text-[#20382F] transition-colors px-4 py-2 text-[11px] tracking-[0.14em] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer';

export const FieldLabel: React.FC<{
  htmlFor?: string;
  children: React.ReactNode;
  hint?: string;
  required?: boolean;
}> = ({ htmlFor, children, hint, required }) => (
  <div className="mb-1.5 flex items-baseline justify-between gap-2">
    <label
      htmlFor={htmlFor}
      className="block text-[11px] tracking-[0.14em] uppercase text-[#5C5850] font-medium"
    >
      {children}
      {required && <span className="text-[#A15E45] ml-0.5">*</span>}
    </label>
    {hint && <span className="text-[11px] text-[#5C5850]/70">{hint}</span>}
  </div>
);

export const BilingualInput: React.FC<{
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  multiline?: boolean;
  rows?: number;
  placeholderEn?: string;
  placeholderNe?: string;
  required?: boolean;
  showNepali?: boolean;
}> = ({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  placeholderEn,
  placeholderNe,
  required,
  showNepali = true,
}) => (
  <div className="space-y-2">
    <div className={`grid grid-cols-1 ${showNepali ? 'md:grid-cols-2' : ''} gap-3`}>
      <div>
        <FieldLabel required={required} hint={showNepali ? 'English' : undefined}>
          {label}
        </FieldLabel>
        {multiline ? (
          <textarea
            rows={rows}
            value={value.en}
            required={required}
            placeholder={placeholderEn}
            onChange={(e) => onChange({ ...value, en: e.target.value })}
            className={`${INPUT_CLASS} resize-y`}
          />
        ) : (
          <input
            type="text"
            value={value.en}
            required={required}
            placeholder={placeholderEn}
            onChange={(e) => onChange({ ...value, en: e.target.value })}
            className={INPUT_CLASS}
          />
        )}
      </div>
      {showNepali && (
        <div>
          <FieldLabel hint="नेपाली (optional)">{label}</FieldLabel>
          {multiline ? (
            <textarea
              rows={rows}
              value={value.ne}
              placeholder={placeholderNe || value.en}
              onChange={(e) => onChange({ ...value, ne: e.target.value })}
              className={`${INPUT_CLASS} resize-y`}
            />
          ) : (
            <input
              type="text"
              value={value.ne}
              placeholder={placeholderNe || value.en}
              onChange={(e) => onChange({ ...value, ne: e.target.value })}
              className={INPUT_CLASS}
            />
          )}
        </div>
      )}
    </div>
  </div>
);

/**
 * Safe inline two-step delete button (never uses window.confirm / window.alert).
 */
export const ConfirmDeleteButton: React.FC<{
  onConfirm: () => void;
  label?: string;
  confirmLabel?: string;
  compact?: boolean;
}> = ({ onConfirm, label = 'Delete', confirmLabel = 'Confirm', compact = false }) => {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <span className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            onConfirm();
            setConfirming(false);
          }}
          className="inline-flex items-center gap-1 bg-[#A15E45] text-[#FAF7F2] px-2.5 py-1.5 text-[10px] tracking-[0.12em] uppercase hover:bg-[#7D4632] transition-colors cursor-pointer"
        >
          <Check className="w-3 h-3" aria-hidden="true" />
          <span>{confirmLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          aria-label="Cancel delete"
          className="p-1.5 border border-[#DED6C6] bg-white text-[#5C5850] hover:text-[#1C1C1C] cursor-pointer"
        >
          <X className="w-3 h-3" aria-hidden="true" />
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className={
        compact
          ? 'inline-flex items-center gap-1 text-xs text-[#A15E45] hover:underline cursor-pointer'
          : 'inline-flex items-center gap-1.5 border border-[#DED6C6] bg-white px-3 py-2 text-[11px] tracking-[0.12em] uppercase text-[#A15E45] hover:border-[#A15E45] hover:bg-[#A15E45]/5 transition-colors cursor-pointer'
      }
    >
      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
};

export const SectionHintBanner: React.FC<{
  title?: string;
  children: React.ReactNode;
  tone?: 'info' | 'warning';
}> = ({ title, children, tone = 'info' }) => (
  <div
    className={`border px-4 py-3 text-xs leading-relaxed flex items-start gap-2.5 ${
      tone === 'warning'
        ? 'border-[#A15E45]/30 bg-[#A15E45]/8 text-[#7D4632]'
        : 'border-[#DED6C6] bg-[#F5F0E7] text-[#5C5850]'
    }`}
  >
    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
    <div>
      {title && <p className="font-medium uppercase tracking-[0.12em] mb-0.5 text-[#1C1C1C]">{title}</p>}
      <div>{children}</div>
    </div>
  </div>
);

export const EnquiryStatusLabel: Record<EnquiryStatus, string> = {
  pending: 'Pending',
  contacted: 'Contacted',
  confirmed_manually: 'Confirmed Manually',
  cancelled: 'Cancelled',
};
