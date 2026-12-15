import { describe, it, expect } from 'vitest';
import { onRequest } from '../../functions/[[path]]';
import { prefersMarkdown } from '../../functions/markdownNegotiation';

function makeEnv() {
    const html = `<!DOCTYPE html><html><head><title>Home</title><meta name="description" content="desc"><meta name="robots" content="index, follow"><link rel="canonical" href="https://propsmart.co.in/"></head><body><div id="root"></div></body></html>`;
    return {
        ASSETS: {
            fetch: async () =>
                new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } })
        }
    };
}

describe('Accept header content negotiation (prefersMarkdown)', () => {
    it('returns true when text/markdown is explicitly requested or preferred', () => {
        expect(prefersMarkdown('text/markdown')).toBe(true);
        expect(prefersMarkdown('text/markdown; charset=utf-8')).toBe(true);
        expect(prefersMarkdown('text/markdown, text/html;q=0.9')).toBe(true);
        expect(prefersMarkdown('text/html;q=0.8, text/markdown;q=0.9')).toBe(true);
        expect(prefersMarkdown('text/*')).toBe(true);
    });

    it('returns false for standard browser Accept headers, wildcards, or q=0', () => {
        expect(prefersMarkdown(null)).toBe(false);
        expect(prefersMarkdown('')).toBe(false);
        expect(prefersMarkdown('*/*')).toBe(false);
        expect(
            prefersMarkdown('text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8')
        ).toBe(false);
        expect(prefersMarkdown('text/html, text/markdown')).toBe(false);
        expect(prefersMarkdown('text/html, text/markdown;q=0.9')).toBe(false);
        expect(prefersMarkdown('text/html, text/*;q=0.8')).toBe(false);
        expect(prefersMarkdown('text/markdown;q=0')).toBe(false);
    });
});

describe('Markdown for Agents edge handler', () => {
    it('serves HTML by default with Vary: Accept for browser requests', async () => {
        const res = await onRequest({
            request: new Request('https://propsmart.co.in/', {
                headers: { Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' }
            }),
            env: makeEnv(),
            next: async () => new Response('ok')
        });

        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toBe('text/html; charset=utf-8');
        expect(res.headers.get('vary')).toContain('Accept');
        const body = await res.text();
        expect(body).toContain('<!DOCTYPE html>');
    });

    it('serves clean Markdown on homepage when Accept: text/markdown is sent', async () => {
        const res = await onRequest({
            request: new Request('https://propsmart.co.in/', {
                headers: { Accept: 'text/markdown' }
            }),
            env: makeEnv(),
            next: async () => new Response('ok')
        });

        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
        expect(res.headers.get('vary')).toContain('Accept');
        expect(Number(res.headers.get('x-markdown-tokens'))).toBeGreaterThan(0);
        expect(res.headers.get('content-signal')).toBe('ai-train=yes, search=yes, ai-input=yes');

        const body = await res.text();
        expect(body).toContain('---');
        expect(body).toContain('# Buy Directly With Builder. 100% Brokerage Free.');
        expect(body).toContain('A031262401295');
        expect(body).not.toContain('<html');
    });

    it('serves structured project Markdown with RERA, price, and FAQs on /project/:slug', async () => {
        const res = await onRequest({
            request: new Request('https://propsmart.co.in/project/godrej-elanor', {
                headers: { Accept: 'text/markdown, text/html;q=0.9' }
            }),
            env: makeEnv(),
            next: async () => new Response('ok')
        });

        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
        expect(res.headers.get('vary')).toContain('Accept');

        const body = await res.text();
        expect(body).toContain('# Godrej Elanor by Godrej Properties in Mahalunge, Pune');
        expect(body).toContain('PR1260002602617');
        expect(body).toContain('## Frequently Asked Questions');
        expect(body).not.toContain('<div');
    });

    it('serves locality hub Markdown with matching verified projects', async () => {
        const res = await onRequest({
            request: new Request('https://propsmart.co.in/flats-in-hinjewadi', {
                headers: { Accept: 'text/markdown' }
            }),
            env: makeEnv(),
            next: async () => new Response('ok')
        });

        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
        const body = await res.text();
        expect(body).toContain('# Flats in Hinjewadi, Pune');
        expect(body).toContain('## Verified Projects');
    });

    it('returns 404 Markdown with noindex on unknown routes', async () => {
        const res = await onRequest({
            request: new Request('https://propsmart.co.in/non-existent-route-xyz', {
                headers: { Accept: 'text/markdown' }
            }),
            env: makeEnv(),
            next: async () => new Response('ok')
        });

        expect(res.status).toBe(404);
        expect(res.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
        expect(res.headers.get('vary')).toContain('Accept');
        expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
        expect(res.headers.get('content-signal')).toBe('ai-train=no, search=no, ai-input=no');
    });
});
