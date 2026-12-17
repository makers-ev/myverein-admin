import { describe, expect, it } from 'vitest';

import { betaErrorText, betaHref, betaListQuery, canDecide, credentialsMailState, filterCount, isBetaStateConflict, parseBetaFilter, usersSearchHref } from './betaRequests';

describe('parseBetaFilter and betaHref', () => {
    it('defaults to pending for unknown values', () => {
        expect(parseBetaFilter(undefined)).toBe('pending');
        expect(parseBetaFilter('nope')).toBe('pending');
        expect(parseBetaFilter('declined')).toBe('declined');
        expect(parseBetaFilter('all')).toBe('all');
    });
    it('omits defaults in the URL', () => {
        expect(betaHref('pending')).toBe('/beta-users');
        expect(betaHref('accepted')).toBe('/beta-users?status=accepted');
        expect(betaHref('all', 3)).toBe('/beta-users?status=all&page=3');
        expect(betaHref('pending', 2)).toBe('/beta-users?page=2');
    });
    it('builds the backend query', () => {
        expect(betaListQuery('accepted', 0)).toBe('status=accepted&page=1&pageSize=20');
    });
});

describe('filterCount', () => {
    it('reads counts and sums for all', () => {
        const counts = { pending: 2, accepted: 3, declined: 4 };
        expect(filterCount(counts, 'pending')).toBe(2);
        expect(filterCount(counts, 'declined')).toBe(4);
        expect(filterCount(counts, 'all')).toBe(9);
        expect(filterCount(undefined, 'all')).toBeNull();
    });
});

describe('betaErrorText', () => {
    it('maps detail codes', () => {
        expect(betaErrorText({ status: 409, detailsCode: 'account_exists' }, 'accept')).toContain('schon ein Konto');
        expect(betaErrorText({ status: 409, detailsCode: 'beta_request_not_pending' }, 'decline')).toBe('Wurde schon entschieden. Liste neu laden.');
        expect(betaErrorText({ status: 409, detailsCode: 'beta_request_not_accepted' }, 'resend')).toContain('nicht angenommen');
    });
    it('maps status codes and falls back per action', () => {
        expect(betaErrorText({ status: 404 }, 'accept')).toContain('nicht gefunden');
        expect(betaErrorText({ status: 403 }, 'accept')).toContain('Berechtigung');
        expect(betaErrorText({ status: 500 }, 'accept')).toContain('angenommen');
        expect(betaErrorText({ status: 500 }, 'decline')).toContain('abgelehnt');
        expect(betaErrorText(new Error('x'), 'resend')).toContain('neu gesendet');
        expect(betaErrorText(null, 'resend')).toContain('neu gesendet');
    });
    it('never shows the backend message', () => {
        expect(betaErrorText({ status: 500, message: 'secret' } as never, 'accept')).not.toContain('secret');
    });
});

describe('helpers', () => {
    it('detects stale-state conflicts', () => {
        expect(isBetaStateConflict({ detailsCode: 'beta_request_not_pending' })).toBe(true);
        expect(isBetaStateConflict({ detailsCode: 'account_exists' })).toBe(false);
        expect(isBetaStateConflict(null)).toBe(false);
    });
    it('classifies the credentials mail', () => {
        expect(credentialsMailState({ credentialsSentAt: '2026-01-01T00:00:00Z', mailError: null })).toBe('sent');
        expect(credentialsMailState({ credentialsSentAt: null, mailError: null })).toBe('failed');
        expect(credentialsMailState({ credentialsSentAt: '2026-01-01T00:00:00Z', mailError: 'smtp' })).toBe('failed');
    });
    it('only pending rows can be decided', () => {
        expect(canDecide({ status: 'pending' })).toBe(true);
        expect(canDecide({ status: 'accepting' })).toBe(false);
        expect(canDecide({ status: 'accepted' })).toBe(false);
    });
    it('encodes the e-mail for the user search', () => {
        expect(usersSearchHref('a+b@x.de')).toBe('/users?q=a%2Bb%40x.de');
    });
});
