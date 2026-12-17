import { headers } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { Pager } from '@/components/Pager';
import { adminGetServer } from '@/lib/adminApi';
import { BETA_FILTERS, BETA_PAGE_SIZE, betaHref, betaListQuery, filterCount, parseBetaFilter, type BetaRequestList } from '@/lib/betaRequests';
import { BetaRequestTable } from './BetaRequestTable';

export const dynamic = 'force-dynamic';

/** Beta requests: accept (creates the account, the backend mails the access data) or decline. Data from `GET /admin/beta-requests`. */
export default async function BetaUsersPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
    const sp = await searchParams;
    const active = parseBetaFilter(sp.status);
    const pageNum = Math.max(1, Math.floor(Number(sp.page)) || 1);
    const incomingHeaders = await headers();

    const { body, error } = await adminGetServer<BetaRequestList>(`/admin/beta-requests?${betaListQuery(active, pageNum)}`, incomingHeaders.get('cookie') ?? '');
    if (body && body.total > 0) {
        const lastPage = Math.ceil(body.total / BETA_PAGE_SIZE);
        if (pageNum > lastPage) redirect(betaHref(active, lastPage));
    }

    return (
        <div>
            <h1 className="text-2xl font-bold text-foreground">Beta-Nutzer</h1>
            <p className="mt-1 text-sm text-muted-foreground">
                Anfragen für den Beta-Zugang. Bei „Annehmen“ wird das Konto angelegt und die Zugangsdaten gehen automatisch per Mail raus.
            </p>

            <nav aria-label="Filter" className="mt-6 flex flex-wrap gap-2">
                {BETA_FILTERS.map((f) => {
                    const count = filterCount(body?.counts, f.value);
                    return (
                        <Link
                            key={f.value}
                            href={betaHref(f.value)}
                            aria-current={active === f.value ? 'page' : undefined}
                            className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
                                active === f.value
                                    ? 'border-primary bg-primary/10 text-primary'
                                    : 'border-border text-muted-foreground hover:bg-muted hover:text-foreground'
                            }`}
                        >
                            {f.label}
                            {count !== null && <span className="ml-1.5 text-xs opacity-70">{count}</span>}
                        </Link>
                    );
                })}
            </nav>

            {error || !body ? (
                <div className="mt-4">
                    <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                        Die Beta-Anfragen konnten nicht geladen werden: {error ?? 'Unbekannter Fehler.'}
                    </p>
                    <Link href={betaHref(active, pageNum)} className="mt-3 inline-flex min-h-11 items-center rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors">
                        Erneut versuchen
                    </Link>
                </div>
            ) : (
                <>
                    <BetaRequestTable rows={body.data} filter={active} />
                    <Pager page={body.page} pageSize={body.pageSize} total={body.total} hrefFor={(p) => betaHref(active, p)} />
                </>
            )}
        </div>
    );
}
