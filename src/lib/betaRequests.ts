/**
 * Shapes and pure helpers for the backend's beta request API
 * (`GET /admin/beta-requests`, `GET /admin/beta-requests/count`,
 * `POST /admin/beta-requests/:id/accept|decline|resend`).
 * The generated password never reaches this app: the backend sends it by mail only.
 */

export type BetaRequestStatus = 'pending' | 'accepting' | 'accepted' | 'declined';

export interface BetaRequest {
    id: string;
    name: string;
    email: string;
    referral: string | null;
    status: BetaRequestStatus;
    createdAt: string;
    decidedAt: string | null;
    credentialsSentAt: string | null;
    mailError: string | null;
    declineMailSent: boolean;
    userId: string | null;
}

export interface BetaRequestCounts {
    pending: number;
    accepted: number;
    declined: number;
}

export interface BetaRequestList {
    data: BetaRequest[];
    page: number;
    pageSize: number;
    total: number;
    counts: BetaRequestCounts;
}

export type BetaFilter = 'pending' | 'accepted' | 'declined' | 'all';

export const BETA_PAGE_SIZE = 20;

/** Window event fired after a decision so the Navbar badge refetches. */
export const BETA_REQUESTS_CHANGED_EVENT = 'beta-requests:changed';

export const BETA_FILTERS: ReadonlyArray<{ value: BetaFilter; label: string }> = [
    { value: 'pending', label: 'Offen' },
    { value: 'accepted', label: 'Angenommen' },
    { value: 'declined', label: 'Abgelehnt' },
    { value: 'all', label: 'Alle' },
];

export const BETA_STATUS_LABELS: Record<BetaRequestStatus, string> = {
    pending: 'Offen',
    accepting: 'Wird angenommen…',
    accepted: 'Angenommen',
    declined: 'Abgelehnt',
};

export const BETA_STATUS_BADGE_CLASSES: Record<BetaRequestStatus, string> = {
    pending: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    accepting: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    accepted: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    declined: 'bg-destructive/10 text-destructive',
};

/** Unknown or missing filter values fall back to the default "Offen". */
export function parseBetaFilter(value: string | undefined): BetaFilter {
    return BETA_FILTERS.find((f) => f.value === value)?.value ?? 'pending';
}

/** Filter -> count shown on the tab (`all` is the sum). */
export function filterCount(counts: BetaRequestCounts | undefined, filter: BetaFilter): number | null {
    if (!counts) return null;
    return filter === 'all' ? counts.pending + counts.accepted + counts.declined : counts[filter];
}

/** `/beta-users` URL for a filter and page (defaults are omitted). */
export function betaHref(filter: BetaFilter, page = 1): string {
    const params = new URLSearchParams();
    if (filter !== 'pending') params.set('status', filter);
    if (page > 1) params.set('page', String(page));
    const qs = params.toString();
    return qs ? `/beta-users?${qs}` : '/beta-users';
}

/** Backend query string for the list call. */
export function betaListQuery(filter: BetaFilter, page: number): string {
    return new URLSearchParams({ status: filter, page: String(Math.max(1, page)), pageSize: String(BETA_PAGE_SIZE) }).toString();
}

/** Link to the user list, pre-filtered by e-mail (the list filters with `?q=`). */
export function usersSearchHref(email: string): string {
    return `/users?q=${encodeURIComponent(email)}`;
}

/** How the "Angenommen" row reports the credentials mail. */
export function credentialsMailState(r: Pick<BetaRequest, 'credentialsSentAt' | 'mailError'>): 'sent' | 'failed' {
    return r.credentialsSentAt && !r.mailError ? 'sent' : 'failed';
}

export type BetaAction = 'accept' | 'decline' | 'resend';

/** True when the row offers accept/decline. */
export function canDecide(r: Pick<BetaRequest, 'status'>): boolean {
    return r.status === 'pending';
}

/** Texts for backend error codes (the backend message is never shown). */
export function betaErrorText(err: unknown, action: BetaAction): string {
    const e = err as { detailsCode?: string | null; code?: string | null; status?: number } | null;
    switch (e?.detailsCode) {
        case 'account_exists': return 'Für diese E-Mail gibt es schon ein Konto. Prüfe es unter Nutzer und lehne die Anfrage ab, falls sie nicht nötig ist.';
        case 'beta_request_not_pending': return 'Wurde schon entschieden. Liste neu laden.';
        case 'mail_not_configured': return 'Der Mailversand ist nicht eingerichtet. Es wurde nichts geändert.';
        case 'beta_request_resend_cooldown': return 'Die Mail wurde gerade erst gesendet. Bitte etwa eine Minute warten.';
        case 'beta_request_account_active': return 'Die Person hat sich schon angemeldet. Bitte auf „Passwort vergessen“ verweisen, ein neues Passwort wird nicht gesendet.';
        case 'account_orphaned': return 'Das Konto konnte nicht sauber angelegt werden. Bitte unter Nutzer prüfen und ggf. das Entwicklungsteam informieren.';
        case 'beta_request_not_accepted': return 'Diese Anfrage ist nicht angenommen. Liste neu laden.';
    }
    if (e?.status === 401 || e?.status === 403) return 'Dafür fehlt die Berechtigung. Bitte neu anmelden.';
    if (e?.status === 404) return 'Die Anfrage wurde nicht gefunden. Liste neu laden.';
    if (e?.status === 429) return 'Zu viele Anfragen. Bitte kurz warten.';
    if (action === 'accept') return 'Die Anfrage konnte nicht angenommen werden. Bitte erneut versuchen.';
    if (action === 'decline') return 'Die Anfrage konnte nicht abgelehnt werden. Bitte erneut versuchen.';
    return 'Die Zugangsdaten konnten nicht neu gesendet werden. Bitte erneut versuchen.';
}

/** The row is outdated (decided elsewhere): reload the list instead of leaving the admin stuck. */
export function isBetaStateConflict(err: unknown): boolean {
    const c = (err as { detailsCode?: string | null } | null)?.detailsCode;
    return c === 'beta_request_not_pending' || c === 'beta_request_not_accepted';
}

export const MAIL_FAILED_AFTER_ACCEPT = 'Konto angelegt, aber die Mail konnte nicht gesendet werden. Nutze „Zugangsdaten neu senden“.';
export const MAIL_FAILED_AFTER_RESEND = 'Das neue Passwort wurde gesetzt, aber die Mail konnte nicht gesendet werden. Bitte „Zugangsdaten neu senden“ erneut versuchen.';
