import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import { adminGetServer } from '@/lib/adminApi';
import { formatDateTime } from '@/lib/adminClubs';
import {
    EVENT_LABELS,
    STATUS_BADGE_CLASSES,
    STATUS_LABELS,
    availableActions,
    clubLabel,
    deletionLoadErrorText,
    originLabel,
    progressText,
    reasonText,
    type DeletionDetail,
} from '@/lib/clubDeletions';
import { DeletionActions } from './DeletionActions';

export const dynamic = 'force-dynamic';

function Field({ name, children }: { name: string; children: React.ReactNode }) {
    return (
        <div>
            <dt className="text-xs font-medium text-muted-foreground">{name}</dt>
            <dd className="mt-0.5 text-sm text-foreground">{children}</dd>
        </div>
    );
}

export default async function ClubDeletionDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const incomingHeaders = await headers();
    const { body, status } = await adminGetServer<{ data: DeletionDetail }>(`/admin/club-deletions/${encodeURIComponent(id)}`, incomingHeaders.get('cookie') ?? '');
    if (status === 404) notFound();

    const back = (
        <Link href="/club-deletions" className="flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft size={14} aria-hidden="true" />
            Zurück zu den Vereinslöschungen
        </Link>
    );

    if (!body) {
        return (
            <div className="max-w-3xl">
                {back}
                <p role="alert" className="mt-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    Die Löschung konnte nicht geladen werden: {deletionLoadErrorText(status)}
                </p>
            </div>
        );
    }

    const r = body.data;
    return (
        <div className="max-w-3xl space-y-6">
            <div>
                {back}
                <h1 className="mt-1 text-2xl font-bold text-foreground">{clubLabel(r.clubName)}</h1>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE_CLASSES[r.status] ?? 'bg-muted text-muted-foreground'}`}>{STATUS_LABELS[r.status] ?? r.status}</span>
                    {r.stuck && <span className="text-xs font-medium text-destructive">Hängt: braucht Eingriff</span>}
                </p>
            </div>

            <section className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-base font-semibold text-foreground">Stand</h2>
                <dl className="mt-3 grid gap-4 sm:grid-cols-2">
                    <Field name="Ausgelöst von">{originLabel(r.origin)}</Field>
                    <Field name="Beantragt">{formatDateTime(r.requestedAt)}</Field>
                    <Field name="Geplant für">{formatDateTime(r.scheduledFor)}</Field>
                    <Field name="Fortschritt">{progressText(r)}</Field>
                    <Field name="Nächster Versuch">{formatDateTime(r.nextAttemptAt)}</Field>
                    <Field name="Begründung des Vereins">{r.hasReason ? 'Vorhanden (wird hier nicht angezeigt)' : 'Keine'}</Field>
                    {r.executedAt && <Field name="Gelöscht am">{formatDateTime(r.executedAt)}</Field>}
                    {r.cancelledAt && <Field name="Abgebrochen am">{formatDateTime(r.cancelledAt)}</Field>}
                    {r.counts && <Field name="Umfang">{r.counts.members} Mitglieder, {r.counts.files} Dateien</Field>}
                    {r.protocolId && <Field name="Löschprotokoll">{r.protocolId}</Field>}
                </dl>
                {r.lastError && (
                    <p role="alert" className="mt-4 break-words rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 font-mono text-xs text-destructive">
                        Letzter Fehler: {r.lastError}
                    </p>
                )}
            </section>

            <section className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-base font-semibold text-foreground">Aktionen</h2>
                <div className="mt-3">
                    <DeletionActions id={r.id} actions={availableActions(r)} />
                </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-5">
                <h2 className="text-base font-semibold text-foreground">Verlauf der Plattform</h2>
                {r.events.length === 0 ? (
                    <p className="mt-3 text-sm text-muted-foreground">Noch keine Aktionen der Plattform.</p>
                ) : (
                    <ol className="mt-3 space-y-3">
                        {r.events.map((e, i) => (
                            <li key={`${e.createdAt}-${i}`} className="rounded-md border border-border px-3 py-2 text-sm">
                                <p className="font-medium text-foreground">{EVENT_LABELS[e.action] ?? e.action}</p>
                                <p className="text-xs text-muted-foreground">{formatDateTime(e.createdAt)} · {e.actor ? (e.actor.name ?? 'Unbekannt') : 'Konto gelöscht'}</p>
                                <p className={`mt-1 whitespace-pre-wrap ${e.reason ? 'text-foreground' : 'italic text-muted-foreground'}`}>{reasonText(e.reason)}</p>
                            </li>
                        ))}
                    </ol>
                )}
            </section>
        </div>
    );
}
