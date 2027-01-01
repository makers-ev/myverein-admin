import { describe, expect, it } from 'vitest';

import { availableActions, clubLabel, deletionErrorText, isStateConflict, progressText, reasonText, validateReason } from './clubDeletions';

describe('validateReason', () => {
    it('enforces 10 to 1000 characters after trimming', () => {
        expect(validateReason('   kurz   ')).toContain('mindestens 10');
        expect(validateReason('a'.repeat(1001))).toContain('höchstens 1000');
        expect(validateReason('Rechtsgrundlage Art. 17')).toBeNull();
    });
});

describe('reasonText and clubLabel', () => {
    it('renders cleared reasons and unknown clubs neutrally', () => {
        expect(reasonText(null)).toBe('Begründung gelöscht');
        expect(reasonText('Weil es nötig ist')).toBe('Weil es nötig ist');
        expect(clubLabel(null)).toBe('Verein gelöscht');
        expect(clubLabel('FC Test')).toBe('FC Test');
    });
});

describe('deletionErrorText', () => {
    it('maps the semantic codes', () => {
        expect(deletionErrorText({ status: 409, detailsCode: 'deletion_already_imminent' })).toContain('48 Stunden');
        expect(deletionErrorText({ status: 403, detailsCode: 'independent_admin_required' })).toContain('dritte Admin-Person');
        expect(deletionErrorText({ status: 403, detailsCode: 'second_admin_required' })).toContain('zweite Admin-Person');
    });
    it('falls back by status and never shows the backend message', () => {
        expect(deletionErrorText({ status: 422 })).toContain('10 bis 1000');
        expect(deletionErrorText({ status: 429 })).toContain('Zu viele');
        expect(deletionErrorText({ status: 500 }, 'Fallback')).toBe('Fallback');
    });
});

describe('isStateConflict', () => {
    it('flags stale state codes only', () => {
        expect(isStateConflict({ detailsCode: 'deletion_not_open' })).toBe(true);
        expect(isStateConflict({ detailsCode: 'deletion_already_imminent' })).toBe(false);
        expect(isStateConflict(null)).toBe(false);
    });
});

describe('availableActions', () => {
    const now = new Date('2026-01-10T00:00:00Z');
    it('offers hold only while the grace period runs', () => {
        expect(availableActions({ status: 'requested', stuck: false, scheduledFor: '2026-02-01T00:00:00Z' }, now)).toEqual(['expedite', 'hold', 'cancel']);
        expect(availableActions({ status: 'requested', stuck: true, scheduledFor: '2026-01-01T00:00:00Z' }, now)).toEqual(['expedite', 'cancel']);
    });
    it('offers unhold on hold and restart only for a stuck run', () => {
        expect(availableActions({ status: 'on_hold', stuck: false, scheduledFor: '2026-02-01T00:00:00Z' }, now)).toContain('unhold');
        expect(availableActions({ status: 'deleting', stuck: true, scheduledFor: '2026-01-01T00:00:00Z' }, now)).toEqual(['expedite']);
        expect(availableActions({ status: 'deleting', stuck: false, scheduledFor: '2026-01-01T00:00:00Z' }, now)).toEqual([]);
        expect(availableActions({ status: 'deleted', stuck: false, scheduledFor: '2026-01-01T00:00:00Z' }, now)).toEqual([]);
    });
});

describe('progressText', () => {
    it('shows step and attempts', () => {
        expect(progressText({ step: null, attempts: 0 })).toBe('Noch nicht gestartet');
        expect(progressText({ step: 'files', attempts: 1 })).toBe('Schritt: files · 1 Versuch');
        expect(progressText({ step: 'files', attempts: 3 })).toBe('Schritt: files · 3 Versuche');
    });
});
