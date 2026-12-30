'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Dialog } from '@/components/Dialog';
import { adminJson } from '@/lib/adminApi';
import { formatDateTime } from '@/lib/adminClubs';
import {
    PROPOSAL_STATUS_LABELS,
    clubLabel,
    deletionErrorText,
    isStateConflict,
    reasonText,
    validateReason,
    type DeletionProposal,
} from '@/lib/clubDeletions';
import { ReasonField } from './ReasonField';

const btn = 'min-h-11 rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:cursor-not-allowed disabled:opacity-50';
const btnPrimary = 'min-h-11 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:cursor-not-allowed disabled:opacity-50';

type Dialogs = { kind: 'propose' } | { kind: 'confirm' | 'reject'; proposal: DeletionProposal };

export function ProposalSection({ proposals }: { proposals: DeletionProposal[] }) {
    const router = useRouter();
    const [dialog, setDialog] = useState<Dialogs | null>(null);
    const [clubId, setClubId] = useState('');
    const [reason, setReason] = useState('');
    const [reasonError, setReasonError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [dialogError, setDialogError] = useState<string | null>(null);
    const [notice, setNotice] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

    function open(d: Dialogs) {
        setClubId('');
        setReason('');
        setReasonError(null);
        setDialogError(null);
        setDialog(d);
    }

    function close() {
        if (busy) return;
        setDialog(null);
    }

    async function submit() {
        if (!dialog || busy) return;
        setDialogError(null);
        if (dialog.kind === 'propose') {
            const err = validateReason(reason);
            setReasonError(err);
            if (!clubId.trim()) return setDialogError('Bitte die Vereins-ID angeben (siehe Vereinsdetail).');
            if (err) return;
        }
        setBusy(true);
        try {
            if (dialog.kind === 'propose') {
                await adminJson('/admin/club-deletions', 'POST', { clubId: clubId.trim(), reason: reason.trim() });
                setNotice({ tone: 'ok', text: 'Vorschlag angelegt. Eine zweite Admin-Person muss ihn innerhalb von 48 Stunden bestätigen.' });
            } else {
                const id = encodeURIComponent(dialog.proposal.id);
                await adminJson(`/admin/club-deletions/proposals/${id}/${dialog.kind}`, 'POST');
                setNotice({ tone: 'ok', text: dialog.kind === 'confirm' ? 'Bestätigt. Die Löschung ist eingeplant, der Verein und seine Mitglieder werden informiert.' : 'Vorschlag abgelehnt. Die Begründung wurde gelöscht.' });
            }
            setDialog(null);
            router.refresh();
        } catch (err) {
            const text = deletionErrorText(err, 'Die Aktion konnte nicht ausgeführt werden. Bitte erneut versuchen.');
            if (isStateConflict(err)) {
                setDialog(null);
                setNotice({ tone: 'error', text });
                router.refresh();
            } else {
                setDialogError(text);
            }
        } finally {
            setBusy(false);
        }
    }

    const pending = proposals.filter((p) => p.status === 'pending');
    const decided = proposals.filter((p) => p.status !== 'pending');

    return (
        <section className="mt-6" aria-labelledby="proposals-heading">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="proposals-heading" className="text-base font-semibold text-foreground">Löschvorschläge (Vier-Augen-Prinzip)</h2>
                <button type="button" className={btn} onClick={() => open({ kind: 'propose' })}>Löschung vorschlagen</button>
            </div>

            {notice && (
                <div role={notice.tone === 'ok' ? 'status' : 'alert'} className={`mt-3 flex items-center gap-3 rounded-md border px-3 py-2 text-sm ${notice.tone === 'ok' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'border-destructive/30 bg-destructive/10 text-destructive'}`}>
                    <span>{notice.text}</span>
                    <button type="button" onClick={() => setNotice(null)} className="ml-auto text-xs underline">Schließen</button>
                </div>
            )}

            <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-card">
                <table className="w-full text-left text-sm">
                    <caption className="sr-only">Löschvorschläge</caption>
                    <thead className="border-b border-border bg-muted/50 text-muted-foreground">
                        <tr>
                            <th scope="col" className="px-4 py-3 font-medium">Verein</th>
                            <th scope="col" className="px-4 py-3 font-medium">Vorgeschlagen von</th>
                            <th scope="col" className="px-4 py-3 font-medium">Begründung</th>
                            <th scope="col" className="px-4 py-3 font-medium">Status</th>
                            <th scope="col" className="px-4 py-3 font-medium">Aktionen</th>
                        </tr>
                    </thead>
                    <tbody>
                        {proposals.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Keine Löschvorschläge.</td>
                            </tr>
                        ) : (
                            [...pending, ...decided].map((p) => (
                                <tr key={p.id} className="border-b border-border last:border-0 align-top hover:bg-muted/40">
                                    <td className="px-4 py-3 font-medium text-foreground">{clubLabel(p.clubName)}</td>
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {p.proposedBy ? (p.proposedBy.name ?? 'Unbekannt') : 'Konto gelöscht'}
                                        <p className="text-xs">{formatDateTime(p.createdAt)}</p>
                                    </td>
                                    <td className={`px-4 py-3 ${p.reason ? 'whitespace-pre-wrap text-foreground' : 'italic text-muted-foreground'}`}>{reasonText(p.reason)}</td>
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {PROPOSAL_STATUS_LABELS[p.status] ?? p.status}
                                        {p.status === 'pending' && <p className="text-xs">gültig bis {formatDateTime(p.expiresAt)}</p>}
                                    </td>
                                    <td className="px-4 py-3">
                                        {p.status === 'pending' && (
                                            <div className="flex flex-wrap gap-2">
                                                <button type="button" className={btn} disabled={busy} onClick={() => open({ kind: 'confirm', proposal: p })}>Bestätigen</button>
                                                <button type="button" className={btn} disabled={busy} onClick={() => open({ kind: 'reject', proposal: p })}>Ablehnen</button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {dialog && (
                <Dialog
                    title={dialog.kind === 'propose' ? 'Löschung vorschlagen' : dialog.kind === 'confirm' ? 'Löschvorschlag bestätigen' : 'Löschvorschlag ablehnen'}
                    onClose={close}
                    busy={busy}
                    dirty={dialog.kind === 'propose' && (reason !== '' || clubId !== '')}
                >
                    {dialog.kind === 'propose' ? (
                        <>
                            <p className="mt-3 text-sm text-muted-foreground">Eine zweite Admin-Person muss den Vorschlag innerhalb von 48 Stunden bestätigen. Erst dann wird die Löschung mit Wartefrist eingeplant.</p>
                            <div className="mt-3">
                                <label htmlFor="proposal-club-id" className="block text-sm font-medium text-foreground">Vereins-ID</label>
                                <input
                                    id="proposal-club-id"
                                    value={clubId}
                                    disabled={busy}
                                    maxLength={100}
                                    onChange={(e) => setClubId(e.target.value)}
                                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground"
                                />
                            </div>
                            <ReasonField value={reason} onChange={setReason} disabled={busy} error={reasonError} />
                        </>
                    ) : dialog.kind === 'confirm' ? (
                        <div className="mt-3 space-y-2 text-sm text-foreground">
                            <p>Löschung von „{clubLabel(dialog.proposal.clubName)}“ bestätigen?</p>
                            <p className="text-muted-foreground">Die Löschung wird mit Wartefrist eingeplant und die Mitglieder werden informiert. Du darfst nicht die Person sein, die sie vorgeschlagen hat.</p>
                        </div>
                    ) : (
                        <p className="mt-3 text-sm text-foreground">Vorschlag für „{clubLabel(dialog.proposal.clubName)}“ ablehnen oder zurückziehen? Die Begründung wird gelöscht.</p>
                    )}
                    {dialogError && (
                        <p role="alert" className="mt-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{dialogError}</p>
                    )}
                    <div className="mt-5 flex justify-end gap-2">
                        <button type="button" className={btn} disabled={busy} onClick={close}>Abbrechen</button>
                        <button type="button" className={btnPrimary} disabled={busy} onClick={submit}>
                            {busy ? 'Bitte warten…' : dialog.kind === 'propose' ? 'Vorschlagen' : dialog.kind === 'confirm' ? 'Bestätigen' : 'Ablehnen'}
                        </button>
                    </div>
                </Dialog>
            )}
        </section>
    );
}
