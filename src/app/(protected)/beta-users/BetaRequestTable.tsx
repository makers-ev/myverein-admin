'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Dialog } from '@/components/Dialog';
import { adminJson } from '@/lib/adminApi';
import {
    BETA_REQUESTS_CHANGED_EVENT,
    BETA_STATUS_BADGE_CLASSES,
    BETA_STATUS_LABELS,
    MAIL_FAILED_AFTER_ACCEPT,
    MAIL_FAILED_AFTER_RESEND,
    betaErrorText,
    canDecide,
    credentialsMailState,
    isBetaStateConflict,
    usersSearchHref,
    type BetaAction,
    type BetaFilter,
    type BetaRequest,
} from '@/lib/betaRequests';
import { formatDate } from '@/lib/clubRegistrations';

const EMPTY_TEXT: Record<BetaFilter, string> = {
    pending: 'Keine offenen Anfragen.',
    accepted: 'Keine angenommenen Anfragen.',
    declined: 'Keine abgelehnten Anfragen.',
    all: 'Keine Anfragen.',
};

const btn = 'min-h-11 rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:cursor-not-allowed disabled:opacity-50';
const btnPrimary = 'min-h-11 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:cursor-not-allowed disabled:opacity-50';

interface Pending {
    action: BetaAction;
    row: BetaRequest;
}

interface Notice {
    tone: 'ok' | 'warn' | 'error';
    text: string;
    href?: { url: string; label: string };
}

export function BetaRequestTable({ rows, filter }: { rows: BetaRequest[]; filter: BetaFilter }) {
    const router = useRouter();
    const [pending, setPending] = useState<Pending | null>(null);
    const [sendDeclineMail, setSendDeclineMail] = useState(true);
    const [busy, setBusy] = useState(false);
    const [dialogError, setDialogError] = useState<string | null>(null);
    const [notice, setNotice] = useState<Notice | null>(null);

    function open(action: BetaAction, row: BetaRequest) {
        setSendDeclineMail(true);
        setDialogError(null);
        setPending({ action, row });
    }

    function close() {
        if (busy) return;
        setPending(null);
        setDialogError(null);
    }

    function refreshAll() {
        router.refresh();
        window.dispatchEvent(new Event(BETA_REQUESTS_CHANGED_EVENT));
    }

    async function confirm() {
        if (!pending || busy) return;
        const { action, row } = pending;
        setBusy(true);
        setDialogError(null);
        try {
            if (action === 'accept') {
                const res = await adminJson<{ data: { mailSent: boolean } }>(`/admin/beta-requests/${encodeURIComponent(row.id)}/accept`, 'POST');
                setNotice(res?.data.mailSent === false
                    ? { tone: 'warn', text: MAIL_FAILED_AFTER_ACCEPT }
                    : { tone: 'ok', text: `Konto für ${row.email} angelegt, die Zugangsdaten wurden per Mail gesendet.` });
            } else if (action === 'decline') {
                const res = await adminJson<{ data: { mailSent: boolean } }>(`/admin/beta-requests/${encodeURIComponent(row.id)}/decline`, 'POST', { sendMail: sendDeclineMail });
                setNotice(sendDeclineMail && res?.data.mailSent === false
                    ? { tone: 'warn', text: `Anfrage von ${row.email} abgelehnt, aber die Absage-Mail konnte nicht gesendet werden.` }
                    : { tone: 'ok', text: `Anfrage von ${row.email} abgelehnt.` });
            } else {
                const res = await adminJson<{ data: { mailSent: boolean } }>(`/admin/beta-requests/${encodeURIComponent(row.id)}/resend`, 'POST');
                setNotice(res?.data.mailSent === false
                    ? { tone: 'warn', text: MAIL_FAILED_AFTER_RESEND }
                    : { tone: 'ok', text: `Zugangsdaten für ${row.email} wurden neu gesendet.` });
            }
            setPending(null);
            refreshAll();
        } catch (err) {
            const text = betaErrorText(err, action);
            if (isBetaStateConflict(err)) {
                setPending(null);
                setNotice({ tone: 'error', text });
                refreshAll();
            } else if ((err as { detailsCode?: string | null } | null)?.detailsCode === 'account_exists') {
                setPending(null);
                setNotice({ tone: 'error', text, href: { url: usersSearchHref(row.email), label: 'Nutzer öffnen' } });
            } else {
                setDialogError(text);
            }
        } finally {
            setBusy(false);
        }
    }

    const noticeClass =
        notice?.tone === 'ok'
            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
            : notice?.tone === 'warn'
              ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400'
              : 'border-destructive/30 bg-destructive/10 text-destructive';

    return (
        <div>
            {notice && (
                <div role={notice.tone === 'ok' ? 'status' : 'alert'} className={`mt-4 flex flex-wrap items-center gap-3 rounded-md border px-3 py-2 text-sm ${noticeClass}`}>
                    <span>{notice.text}</span>
                    {notice.href && <Link href={notice.href.url} className="font-medium underline">{notice.href.label}</Link>}
                    <button type="button" onClick={() => setNotice(null)} className="ml-auto text-xs underline">Schließen</button>
                </div>
            )}

            <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-card">
                <table className="w-full text-left text-sm">
                    <caption className="sr-only">Beta-Anfragen</caption>
                    <thead className="border-b border-border bg-muted/50 text-muted-foreground">
                        <tr>
                            <th scope="col" className="px-4 py-3 font-medium">Name</th>
                            <th scope="col" className="px-4 py-3 font-medium">E-Mail</th>
                            <th scope="col" className="px-4 py-3 font-medium">Woher</th>
                            <th scope="col" className="px-4 py-3 font-medium">Eingang</th>
                            <th scope="col" className="px-4 py-3 font-medium">Status</th>
                            <th scope="col" className="px-4 py-3 font-medium">Aktionen</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">{EMPTY_TEXT[filter]}</td>
                            </tr>
                        ) : (
                            rows.map((r) => {
                                const mail = r.status === 'accepted' ? credentialsMailState(r) : null;
                                return (
                                    <tr key={r.id} className="border-b border-border last:border-0 align-top hover:bg-muted/40">
                                        <td className="px-4 py-3 font-medium text-foreground">{r.name}</td>
                                        <td className="px-4 py-3 text-muted-foreground">{r.email}</td>
                                        <td className="px-4 py-3 text-muted-foreground">{r.referral || '-'}</td>
                                        <td className="px-4 py-3 text-muted-foreground">{formatDate(r.createdAt)}</td>
                                        <td className="px-4 py-3">
                                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${BETA_STATUS_BADGE_CLASSES[r.status] ?? 'bg-muted text-muted-foreground'}`}>
                                                {BETA_STATUS_LABELS[r.status] ?? r.status}
                                            </span>
                                            {mail === 'sent' && <p className="mt-1 text-xs text-muted-foreground">Zugang gesendet am {formatDate(r.credentialsSentAt)}</p>}
                                            {mail === 'failed' && <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-400">Mail nicht gesendet</p>}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-2">
                                                {canDecide(r) && (
                                                    <>
                                                        <button type="button" className={btn} disabled={busy} onClick={() => open('accept', r)}>Annehmen</button>
                                                        <button type="button" className={btn} disabled={busy} onClick={() => open('decline', r)}>Ablehnen</button>
                                                    </>
                                                )}
                                                {r.status === 'accepted' && (
                                                    <>
                                                        {r.userId && (
                                                            <Link href={`/users/${encodeURIComponent(r.userId)}`} className={`${btn} flex items-center`}>Konto öffnen</Link>
                                                        )}
                                                        <button type="button" className={btn} disabled={busy} onClick={() => open('resend', r)}>Zugangsdaten neu senden</button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {pending && (
                <Dialog
                    title={pending.action === 'accept' ? 'Anfrage annehmen' : pending.action === 'decline' ? 'Anfrage ablehnen' : 'Zugangsdaten neu senden'}
                    onClose={close}
                    busy={busy}
                    dirty={pending.action === 'decline' && !sendDeclineMail}
                >
                    {pending.action === 'accept' && (
                        <div className="mt-3 space-y-2 text-sm text-foreground">
                            <p>Konto für {pending.row.email} anlegen und die Zugangsdaten per Mail senden?</p>
                            <p className="text-muted-foreground">Das Passwort wird automatisch erzeugt und nur per Mail verschickt.</p>
                        </div>
                    )}
                    {pending.action === 'decline' && (
                        <div className="mt-3 space-y-3 text-sm text-foreground">
                            <p>Anfrage von {pending.row.email} ablehnen?</p>
                            <label className="flex min-h-11 items-center gap-2">
                                <input type="checkbox" checked={sendDeclineMail} disabled={busy} onChange={(e) => setSendDeclineMail(e.target.checked)} className="h-4 w-4" />
                                Absage-Mail senden
                            </label>
                        </div>
                    )}
                    {pending.action === 'resend' && (
                        <p className="mt-3 text-sm text-foreground">Setzt ein neues Passwort, meldet das Konto überall ab und sendet die Mail erneut.</p>
                    )}
                    {dialogError && (
                        <p role="alert" className="mt-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{dialogError}</p>
                    )}
                    <div className="mt-5 flex justify-end gap-2">
                        <button type="button" className={btn} disabled={busy} onClick={close}>Abbrechen</button>
                        <button type="button" className={btnPrimary} disabled={busy} onClick={confirm}>
                            {busy ? 'Bitte warten…' : pending.action === 'accept' ? 'Annehmen' : pending.action === 'decline' ? 'Ablehnen' : 'Neu senden'}
                        </button>
                    </div>
                </Dialog>
            )}
        </div>
    );
}
