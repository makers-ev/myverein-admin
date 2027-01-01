/**
 * Shapes and pure helpers for the backend's platform view of club deletions
 * (`GET /admin/club-deletions`, `GET /admin/club-deletions/:id`,
 * `POST /admin/club-deletions/:id/expedite|hold|unhold|cancel`, `POST /admin/club-deletions`,
 * `POST /admin/club-deletions/proposals/:id/confirm|reject`).
 * Reasons are internal free texts and can be `null` once the backend has cleared them.
 */

export type DeletionStatus = 'requested' | 'on_hold' | 'deleting' | 'deleted' | 'cancelled';
export type ProposalStatus = 'pending' | 'confirmed' | 'rejected' | 'expired';
export type DeletionEventAction = 'expedite' | 'hold' | 'unhold' | 'confirm' | 'cancel';
export type DeletionAction = 'expedite' | 'hold' | 'unhold' | 'cancel';

export interface DeletionRequest {
    id: string;
    clubId: string;
    clubName: string | null;
    status: DeletionStatus;
    origin: string;
    requestedAt: string;
    scheduledFor: string;
    cancelledAt: string | null;
    executedAt: string | null;
    hasReason: boolean;
    step: string | null;
    attempts: number;
    lastError: string | null;
    nextAttemptAt: string | null;
    stuck: boolean;
    protocolId: string | null;
    counts: { members: number; files: number } | null;
}

export interface DeletionEvent {
    action: DeletionEventAction;
    reason: string | null;
    actor: { userId: string; name: string | null } | null;
    createdAt: string;
}

export interface DeletionDetail extends DeletionRequest {
    events: DeletionEvent[];
}

export interface DeletionProposal {
    id: string;
    clubId: string;
    clubName: string | null;
    status: ProposalStatus;
    reason: string | null;
    proposedBy: { userId: string; name: string | null } | null;
    createdAt: string;
    expiresAt: string;
    decidedAt: string | null;
    requestId: string | null;
}

export interface DeletionList {
    data: { requests: DeletionRequest[]; proposals: DeletionProposal[] };
}

export const STATUS_LABELS: Record<DeletionStatus, string> = {
    requested: 'Geplant',
    on_hold: 'Angehalten',
    deleting: 'Wird gelöscht',
    deleted: 'Gelöscht',
    cancelled: 'Abgebrochen',
};

export const STATUS_BADGE_CLASSES: Record<DeletionStatus, string> = {
    requested: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    on_hold: 'bg-sky-500/10 text-sky-700 dark:text-sky-400',
    deleting: 'bg-destructive/10 text-destructive',
    deleted: 'bg-muted text-muted-foreground',
    cancelled: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
};

export const PROPOSAL_STATUS_LABELS: Record<ProposalStatus, string> = {
    pending: 'Wartet auf Bestätigung',
    confirmed: 'Bestätigt',
    rejected: 'Abgelehnt',
    expired: 'Abgelaufen',
};

export const ORIGIN_LABELS: Record<string, string> = {
    owner: 'Verein (Vorsitz)',
    platform: 'Plattform',
};

export const EVENT_LABELS: Record<DeletionEventAction, string> = {
    expedite: 'Vorgezogen / neu gestartet',
    hold: 'Angehalten',
    unhold: 'Fortgesetzt',
    confirm: 'Vorschlag bestätigt',
    cancel: 'Von der Plattform abgebrochen',
};

export const ACTION_TITLES: Record<DeletionAction, string> = {
    expedite: 'Löschung vorziehen oder neu starten',
    hold: 'Löschung anhalten',
    unhold: 'Löschung fortsetzen',
    cancel: 'Löschung abbrechen',
};

export const ACTION_BUTTONS: Record<DeletionAction, string> = {
    expedite: 'Vorziehen / neu starten',
    hold: 'Anhalten',
    unhold: 'Fortsetzen',
    cancel: 'Abbrechen',
};

export const ACTION_HELP: Record<DeletionAction, string> = {
    expedite: 'Eine geplante Löschung läuft frühestens in 48 Stunden (nicht sofort), die Mitglieder erhalten das neue Datum. Eine fällige oder hängende Löschung ohne laufenden Prozess wird sofort neu gestartet.',
    hold: 'Stoppt den Countdown. Nur in der Wartefrist möglich.',
    unhold: 'Setzt den Countdown fort. Das Datum liegt danach mindestens 2 Tage in der Zukunft, die Mitglieder erhalten das neue Datum.',
    cancel: 'Der Verein bleibt bestehen. Alle Begründungen außer deiner eigenen werden gelöscht.',
};

export const MIN_REASON = 10;
export const MAX_REASON = 1000;
export const REASON_DELETED = 'Begründung gelöscht';

export function validateReason(input: string): string | null {
    const reason = input.trim();
    if (reason.length < MIN_REASON) return `Bitte eine Begründung mit mindestens ${MIN_REASON} Zeichen angeben.`;
    if (reason.length > MAX_REASON) return `Die Begründung darf höchstens ${MAX_REASON} Zeichen lang sein.`;
    return null;
}

/** Reason text for display: `null` (cleared by the backend) reads "Begründung gelöscht". */
export function reasonText(reason: string | null | undefined): string {
    return reason ? reason : REASON_DELETED;
}

/** Which actions the detail page offers for a request in this status. */
export function availableActions(r: Pick<DeletionRequest, 'status' | 'stuck' | 'scheduledFor'>, now = new Date()): DeletionAction[] {
    switch (r.status) {
        case 'requested': {
            // Due and not stuck: a runner is about to start, holding is no longer possible in practice (backend decides).
            const due = new Date(r.scheduledFor).getTime() <= now.getTime();
            return due ? ['expedite', 'cancel'] : ['expedite', 'hold', 'cancel'];
        }
        case 'on_hold':
            return ['unhold', 'expedite', 'cancel'];
        case 'deleting':
            return r.stuck ? ['expedite'] : [];
        default:
            return [];
    }
}

export function isOpen(status: DeletionStatus): boolean {
    return status === 'requested' || status === 'on_hold' || status === 'deleting';
}

export function originLabel(origin: string): string {
    return ORIGIN_LABELS[origin] ?? origin;
}

/** Club name as the API returns it; `null` (deleted or unknown) is shown as a neutral text. */
export function clubLabel(name: string | null): string {
    return name ?? 'Verein gelöscht';
}

/** Last completed step and attempts for the list ("Schritt files · 3 Versuche"). */
export function progressText(r: Pick<DeletionRequest, 'step' | 'attempts'>): string {
    const step = r.step ? `Schritt: ${r.step}` : 'Noch nicht gestartet';
    return r.attempts > 0 ? `${step} · ${r.attempts} ${r.attempts === 1 ? 'Versuch' : 'Versuche'}` : step;
}

type ErrLike = { detailsCode?: string | null; code?: string | null; status?: number } | null;

const CODE_TEXTS: Record<string, string> = {
    deletion_already_imminent: 'Die Löschung ist ohnehin schon innerhalb der nächsten 48 Stunden fällig. Früher geht es nicht, damit die Mitglieder ihre Daten noch exportieren können.',
    independent_admin_required: 'Bei einer Löschung, die die Plattform gestartet hat, dürfen die Person, die sie vorgeschlagen hat, und die Person, die sie bestätigt hat, die Frist nicht verkürzen. Bitte eine dritte Admin-Person bitten.',
    deletion_running: 'Die Löschung läuft gerade. Bitte kurz warten und die Seite neu laden.',
    deletion_not_open: 'Die Löschung ist schon abgeschlossen oder abgebrochen. Seite neu laden.',
    deletion_not_holdable: 'Anhalten ist nur in der Wartefrist möglich.',
    deletion_already_on_hold: 'Die Löschung ist schon angehalten. Seite neu laden.',
    deletion_not_on_hold: 'Die Löschung ist nicht angehalten. Seite neu laden.',
    deletion_already_requested: 'Für diesen Verein läuft schon eine Löschung.',
    proposal_pending: 'Für diesen Verein wartet schon ein Löschvorschlag auf Bestätigung.',
    proposal_expired: 'Der Vorschlag ist abgelaufen (48 Stunden). Er kann nicht mehr bestätigt werden.',
    proposal_decided: 'Über diesen Vorschlag wurde schon entschieden. Seite neu laden.',
    second_admin_required: 'Du hast diese Löschung selbst vorgeschlagen. Eine zweite Admin-Person muss sie bestätigen.',
    platform_deletion: 'Diese Löschung hat die Plattform gestartet.',
};

/** Fixed German texts for backend error codes (the backend message is never shown). */
export function deletionErrorText(err: unknown, fallback = 'Die Aktion konnte nicht ausgeführt werden. Bitte erneut versuchen.'): string {
    const e = err as ErrLike;
    const byCode = e?.detailsCode ? CODE_TEXTS[e.detailsCode] : undefined;
    if (byCode) return byCode;
    if (e?.status === 401 || e?.status === 403) return 'Dafür fehlt die Berechtigung. Bitte neu anmelden.';
    if (e?.status === 404) return 'Nicht gefunden. Seite neu laden. Bei einem Löschvorschlag: Prüfe die Vereins-ID.';
    if (e?.status === 422) return 'Die Eingabe ist ungültig. Die Begründung braucht 10 bis 1000 Zeichen.';
    if (e?.status === 429) return 'Zu viele Anfragen. Bitte kurz warten.';
    return fallback;
}

/** The row is outdated (decided elsewhere or the state moved on): reload instead of leaving the admin stuck. */
export function isStateConflict(err: unknown): boolean {
    const c = (err as ErrLike)?.detailsCode;
    return c === 'deletion_not_open' || c === 'deletion_already_on_hold' || c === 'deletion_not_on_hold' || c === 'deletion_not_holdable' || c === 'proposal_decided' || c === 'proposal_expired' || c === 'deletion_running';
}

/** Fixed German text for a failed server-side load (status 0 = backend unreachable). */
export function deletionLoadErrorText(status: number): string {
    if (status === 0) return 'Das Backend ist nicht erreichbar.';
    if (status === 401 || status === 403) return 'Dafür fehlt die Berechtigung. Bitte neu anmelden.';
    if (status >= 500) return 'Das Backend hat einen Fehler gemeldet. Bitte später erneut versuchen.';
    return 'Die Daten konnten nicht geladen werden.';
}
