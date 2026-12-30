'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Dialog } from '@/components/Dialog';
import { adminJson } from '@/lib/adminApi';
import {
    ACTION_BUTTONS,
    ACTION_HELP,
    ACTION_TITLES,
    deletionErrorText,
    isStateConflict,
    validateReason,
    type DeletionAction,
} from '@/lib/clubDeletions';
import { ReasonField } from '../ReasonField';

const btn = 'min-h-11 rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:cursor-not-allowed disabled:opacity-50';
const btnPrimary = 'min-h-11 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:cursor-not-allowed disabled:opacity-50';

export function DeletionActions({ id, actions }: { id: string; actions: DeletionAction[] }) {
    const router = useRouter();
    const [action, setAction] = useState<DeletionAction | null>(null);
    const [reason, setReason] = useState('');
    const [reasonError, setReasonError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [dialogError, setDialogError] = useState<string | null>(null);
    const [notice, setNotice] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

    function open(a: DeletionAction) {
        setReason('');
        setReasonError(null);
        setDialogError(null);
        setAction(a);
    }

    function close() {
        if (busy) return;
        setAction(null);
    }

    async function submit() {
        if (!action || busy) return;
        const err = validateReason(reason);
        setReasonError(err);
        if (err) return;
        setBusy(true);
        setDialogError(null);
        try {
            await adminJson(`/admin/club-deletions/${encodeURIComponent(id)}/${action}`, 'POST', { reason: reason.trim() });
            setAction(null);
            setNotice({ tone: 'ok', text: action === 'expedite' ? 'Erledigt: Die Löschung wurde vorgezogen bzw. neu gestartet.' : 'Erledigt.' });
            router.refresh();
        } catch (e) {
            const text = deletionErrorText(e);
            if (isStateConflict(e)) {
                setAction(null);
                setNotice({ tone: 'error', text });
                router.refresh();
            } else {
                setDialogError(text);
            }
        } finally {
            setBusy(false);
        }
    }

    return (
        <div>
            {notice && (
                <div role={notice.tone === 'ok' ? 'status' : 'alert'} className={`mb-3 flex items-center gap-3 rounded-md border px-3 py-2 text-sm ${notice.tone === 'ok' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'border-destructive/30 bg-destructive/10 text-destructive'}`}>
                    <span>{notice.text}</span>
                    <button type="button" onClick={() => setNotice(null)} className="ml-auto text-xs underline">Schließen</button>
                </div>
            )}
            {actions.length === 0 ? (
                <p className="text-sm text-muted-foreground">Für diesen Stand gibt es keine Aktionen.</p>
            ) : (
                <div className="flex flex-wrap gap-2">
                    {actions.map((a) => (
                        <button key={a} type="button" className={btn} onClick={() => open(a)}>{ACTION_BUTTONS[a]}</button>
                    ))}
                </div>
            )}

            {action && (
                <Dialog title={ACTION_TITLES[action]} onClose={close} busy={busy} dirty={reason !== ''}>
                    <p className="mt-3 text-sm text-muted-foreground">{ACTION_HELP[action]}</p>
                    <ReasonField value={reason} onChange={setReason} disabled={busy} error={reasonError} />
                    {dialogError && (
                        <p role="alert" className="mt-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{dialogError}</p>
                    )}
                    <div className="mt-5 flex justify-end gap-2">
                        <button type="button" className={btn} disabled={busy} onClick={close}>Zurück</button>
                        <button type="button" className={btnPrimary} disabled={busy} onClick={submit}>{busy ? 'Bitte warten…' : ACTION_BUTTONS[action]}</button>
                    </div>
                </Dialog>
            )}
        </div>
    );
}
