import { headers } from 'next/headers';
import Link from 'next/link';

import { adminGetServer } from '@/lib/adminApi';
import { formatDateTime } from '@/lib/adminClubs';
import {
    STATUS_BADGE_CLASSES,
    STATUS_LABELS,
    clubLabel,
    deletionLoadErrorText,
    isOpen,
    originLabel,
    progressText,
    type DeletionList,
} from '@/lib/clubDeletions';
import { ProposalSection } from './ProposalSection';

export const dynamic = 'force-dynamic';

/** Club deletions (platform view): open and recent requests plus proposals waiting for a second admin. Data from `GET /admin/club-deletions`. */
export default async function ClubDeletionsPage() {
    const incomingHeaders = await headers();
    const { body, status } = await adminGetServer<DeletionList>('/admin/club-deletions', incomingHeaders.get('cookie') ?? '');

    return (
        <div>
            <h1 className="text-2xl font-bold text-foreground">Vereinslöschungen</h1>
            <p className="mt-1 text-sm text-muted-foreground">
                Offene und kürzlich beendete Löschungen von Vereinen (letzte 90 Tage). Eine Löschung ohne Antrag des Vereins braucht zwei Admin-Personen.
            </p>

            {!body ? (
                <div className="mt-4">
                    <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                        Die Löschungen konnten nicht geladen werden: {deletionLoadErrorText(status)}
                    </p>
                    <Link href="/club-deletions" className="mt-3 inline-flex min-h-11 items-center rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors">
                        Erneut versuchen
                    </Link>
                </div>
            ) : (
                <>
                    <ProposalSection proposals={body.data.proposals} />

                    <h2 className="mt-8 text-base font-semibold text-foreground">Löschungen</h2>
                    <div className="mt-3 overflow-x-auto rounded-xl border border-border bg-card">
                        <table className="w-full text-left text-sm">
                            <caption className="sr-only">Vereinslöschungen</caption>
                            <thead className="border-b border-border bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th scope="col" className="px-4 py-3 font-medium">Verein</th>
                                    <th scope="col" className="px-4 py-3 font-medium">Status</th>
                                    <th scope="col" className="px-4 py-3 font-medium">Ausgelöst von</th>
                                    <th scope="col" className="px-4 py-3 font-medium">Beantragt</th>
                                    <th scope="col" className="px-4 py-3 font-medium">Geplant für</th>
                                    <th scope="col" className="px-4 py-3 font-medium">Fortschritt</th>
                                    <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Details</span></th>
                                </tr>
                            </thead>
                            <tbody>
                                {body.data.requests.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Keine Löschungen in Arbeit oder in den letzten 90 Tagen.</td>
                                    </tr>
                                ) : (
                                    body.data.requests.map((r) => (
                                        <tr key={r.id} className="border-b border-border last:border-0 align-top hover:bg-muted/40">
                                            <td className="px-4 py-3 font-medium text-foreground">{clubLabel(r.clubName)}</td>
                                            <td className="px-4 py-3">
                                                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE_CLASSES[r.status] ?? 'bg-muted text-muted-foreground'}`}>
                                                    {STATUS_LABELS[r.status] ?? r.status}
                                                </span>
                                                {r.stuck && (
                                                    <p className="mt-1 text-xs font-medium text-destructive">Hängt: braucht Eingriff</p>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">{originLabel(r.origin)}</td>
                                            <td className="px-4 py-3 text-muted-foreground">{formatDateTime(r.requestedAt)}</td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {r.status === 'deleted' ? `Gelöscht ${formatDateTime(r.executedAt)}` : r.status === 'cancelled' ? `Abgebrochen ${formatDateTime(r.cancelledAt)}` : formatDateTime(r.scheduledFor)}
                                            </td>
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {isOpen(r.status) ? progressText(r) : '–'}
                                                {r.lastError && <p className="mt-1 break-words font-mono text-xs text-destructive">{r.lastError}</p>}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Link href={`/club-deletions/${encodeURIComponent(r.id)}`} className="inline-flex min-h-11 items-center rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted transition-colors">
                                                    Details
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}
