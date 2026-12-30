'use client';

import { MAX_REASON, MIN_REASON } from '@/lib/clubDeletions';

/** Mandatory internal reason (10-1000 characters) with counter; the error text is validated by the parent. */
export function ReasonField({ value, onChange, disabled, error }: { value: string; onChange: (v: string) => void; disabled: boolean; error: string | null }) {
    return (
        <div className="mt-3">
            <label htmlFor="deletion-reason" className="block text-sm font-medium text-foreground">Begründung (intern, {MIN_REASON} bis {MAX_REASON} Zeichen)</label>
            <textarea
                id="deletion-reason"
                value={value}
                disabled={disabled}
                rows={4}
                maxLength={MAX_REASON}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'deletion-reason-error' : undefined}
                onChange={(e) => onChange(e.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
            <p className="mt-1 text-xs text-muted-foreground">{value.trim().length} / {MAX_REASON}. Wird nie an Mitglieder gesendet und beim Abschluss oder Abbruch gelöscht.</p>
            {error && <p id="deletion-reason-error" role="alert" className="mt-1 text-sm text-destructive">{error}</p>}
        </div>
    );
}
