import { describe, it, expect } from 'vitest';
import { onRequest } from '../../functions/[[path]]';

function makeEnv() {
    return {
        ASSETS: {
            fetch: async () => new Response('not found', { status: 404 })
        }
    };
}

describe('RFC 9727 API Catalog (/.well-known/api-catalog)', () => {
    it('serves application/linkset+json with linkset entries', async () => {
        const res = await onRequest({
            request: new Request('https://propsmart.co.in/.well-known/api-catalog'),
            env: makeEnv(),
            next: async () => new Response('ok')
        });

        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toContain('application/linkset+json');
        expect(res.headers.get('access-control-allow-origin')).toBe('*');

        const catalog = (await res.json()) as { linkset: Array<Record<string, any>> };
        expect(Array.isArray(catalog.linkset)).toBe(true);
        expect(catalog.linkset.length).toBeGreaterThan(0);

        for (const entry of catalog.linkset) {
            expect(typeof entry.anchor).toBe('string');
            expect(entry.anchor).toMatch(/^https:\/\/propsmart\.co\.in\//);
            expect(Array.isArray(entry['service-desc'])).toBe(true);
            expect(entry['service-desc'][0].href).toBe('https://propsmart.co.in/openapi.json');
            expect(Array.isArray(entry['service-doc'])).toBe(true);
            expect(entry['service-doc'][0].href).toBe('https://propsmart.co.in/llms.txt');
            expect(Array.isArray(entry.status)).toBe(true);
            expect(entry.status[0].href).toBe('https://propsmart.co.in/api/health');
        }
    });

    it('serves OpenAPI 3.1 JSON at /openapi.json', async () => {
        const res = await onRequest({
            request: new Request('https://propsmart.co.in/openapi.json'),
            env: makeEnv(),
            next: async () => new Response('ok')
        });

        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toContain('application/openapi+json');
        const spec = (await res.json()) as { openapi: string; paths: Record<string, unknown> };
        expect(spec.openapi).toBe('3.1.0');
        expect(spec.paths['/api/projects']).toBeDefined();
        expect(spec.paths['/api/health']).toBeDefined();
    });
});
