export default function ClubDeletionDetailLoading() {
    return (
        <div role="status" aria-label="Löschung wird geladen" className="animate-pulse">
            <div className="h-8 w-56 rounded bg-muted" />
            <div className="mt-8 h-64 rounded-xl border border-border bg-muted/40" />
        </div>
    );
}
