import { describe, it, expect } from 'vitest';
import { onRequest } from '../../functions/[[path]]';

function makeEnv() {
    return {
        ASSETS: {
            fetch: async () => new Response('not found', { status: 404 })
        }
    };
}

describe('OAuth / OIDC Discovery Endpoints', () => {
    it.each([
        'https://propsmart.co.in/.well-known/openid-configuration',
        'https://propsmart.co.in/.well-known/oauth-authorization-server'
    ])('serves valid discovery JSON at %s', async (url) => {
        const res = await onRequest({
            request: new Request(url),
            env: makeEnv(),
            next: async () => new Response('ok')
        });

        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toBe('application/json; charset=utf-8');
        expect(res.headers.get('access-control-allow-origin')).toBe('*');

        const json = (await res.json()) as Record<string, unknown>;
        expect(json.issuer).toBe('https://propsmart.co.in');
        expect(json.authorization_endpoint).toBe('https://propsmart.co.in/login');
        expect(json.token_endpoint).toBe('https://propsmart.co.in/api/auth/login');
        expect(json.jwks_uri).toBe('https://propsmart.co.in/.well-known/jwks.json');
        expect(Array.isArray(json.grant_types_supported)).toBe(true);
        expect(json.grant_types_supported).toContain('authorization_code');
        expect(Array.isArray(json.response_types_supported)).toBe(true);
        expect(json.response_types_supported).toContain('code');
    });

    it('serves valid JWKS JSON at /.well-known/jwks.json', async () => {
        const res = await onRequest({
            request: new Request('https://propsmart.co.in/.well-known/jwks.json'),
            env: makeEnv(),
            next: async () => new Response('ok')
        });

        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toBe('application/json; charset=utf-8');
        const json = (await res.json()) as { keys: unknown[] };
        expect(Array.isArray(json.keys)).toBe(true);
    });
});
