import { describe, it, expect } from 'vitest';
import {
    CANONICAL_ORIGIN,
    buildCanonicalUrl,
    resolveCanonicalLocalitySlug,
    resolveCanonicalBuilderSlug
} from '../utils/seoCanonical';
import { onRequest } from '../../functions/[[path]]';

function makeEnv() {
    const html = `<!DOCTYPE html><html><head><title>Home</title><meta name="description" content="desc"><meta name="robots" content="index, follow"><link rel="canonical" href="https://propsmart.co.in/"><meta property="og:url" content="https://propsmart.co.in/"><meta property="og:title" content="Home"><meta property="og:description" content="desc"><meta property="og:image" content="https://propsmart.co.in/img.png"><meta name="twitter:title" content="Home"><meta name="twitter:description" content="desc"><meta name="twitter:image" content="https://propsmart.co.in/img.png"></head><body><div id="root"></div></body></html>`;
    return {
        ASSETS: {
            fetch: async (req: Request | string) => {
                const url = typeof req === 'string' ? req : req.url;
                if (url.endsWith('/robots.txt')) {
                    return new Response('User-agent: *\nAllow: /', { status: 200, headers: { 'content-type': 'text/plain' } });
                }
                return new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });
            }
        }
    };
}

describe('Canonical URLs, WWW Redirects, and Edge SSR', () => {
    it('normalizes canonical URLs cleanly', () => {
        expect(buildCanonicalUrl('/')).toBe(`${CANONICAL_ORIGIN}/`);
        expect(buildCanonicalUrl('/Pune/')).toBe(`${CANONICAL_ORIGIN}/pune`);
        expect(buildCanonicalUrl('https://www.propsmart.co.in/flats-in-hinjewadi/')).toBe(
            `${CANONICAL_ORIGIN}/flats-in-hinjewadi`
        );
    });

    it('resolves locality and builder canonical aliases', () => {
        expect(resolveCanonicalLocalitySlug('Keshav Nagar')).toBe('keshavnagar');
        expect(resolveCanonicalLocalitySlug('nibm-road')).toBe('nibm');
        expect(resolveCanonicalBuilderSlug('runwal-realty')).toBe('runwal-group');
        expect(resolveCanonicalBuilderSlug('hiranandani-communities')).toBe('hiranandani-group');
    });

    it('301 redirects www.propsmart.co.in to apex propsmart.co.in', async () => {
        const res = await onRequest({
            request: new Request('https://www.propsmart.co.in/flats-in-hinjewadi?utm_source=test'),
            env: makeEnv(),
            next: async () => new Response('ok')
        });
        expect(res.status).toBe(301);
        expect(res.headers.get('Location')).toBe('https://propsmart.co.in/flats-in-hinjewadi?utm_source=test');
    });

    it('301 redirects *.pages.dev production host to apex propsmart.co.in', async () => {
        const res = await onRequest({
            request: new Request('https://propsmartrealty-5dt.pages.dev/about'),
            env: makeEnv(),
            next: async () => new Response('ok')
        });
        expect(res.status).toBe(301);
        expect(res.headers.get('Location')).toBe('https://propsmart.co.in/about');
    });

    it('sets noindex, nofollow on preview *.pages.dev subdomains', async () => {
        const res = await onRequest({
            request: new Request('https://1f62a8df.propsmartrealty-5dt.pages.dev/about'),
            env: makeEnv(),
            next: async () => new Response('ok')
        });
        expect(res.status).toBe(200);
        expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    });

    it('301 redirects duplicate alias routes to canonical URLs', async () => {
        const env = makeEnv();
        const cases: Array<[string, string]> = [
            ['https://propsmart.co.in/projects/godrej-elanor', 'https://propsmart.co.in/project/godrej-elanor'],
            ['https://propsmart.co.in/flats-in/hinjewadi', 'https://propsmart.co.in/flats-in-hinjewadi'],
            ['https://propsmart.co.in/flats-in-nibm-road', 'https://propsmart.co.in/flats-in-nibm'],
            ['https://propsmart.co.in/builder/runwal-realty', 'https://propsmart.co.in/builder/runwal-group'],
            ['https://propsmart.co.in/maharera-verification', 'https://propsmart.co.in/verify-rera']
        ];
        for (const [src, dest] of cases) {
            const res = await onRequest({
                request: new Request(src),
                env,
                next: async () => new Response('ok')
            });
            expect(res.status).toBe(301);
            expect(res.headers.get('Location')).toBe(dest);
        }
    });

    it('returns 404 + noindex on unknown routes instead of soft-404', async () => {
        const res = await onRequest({
            request: new Request('https://propsmart.co.in/this-page-does-not-exist-12345'),
            env: makeEnv(),
            next: async () => new Response('ok')
        });
        expect(res.status).toBe(404);
        expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    });
});
