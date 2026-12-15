import { describe, it, expect } from 'vitest';
import { onRequest } from '../../functions/[[path]]';

function makeEnv() {
    return {
        ASSETS: {
            fetch: async () => new Response('not found', { status: 404 })
        }
    };
}

describe('A2A Agent Card Discovery (/.well-known/agent-card.json)', () => {
    it('serves a valid A2A Agent Card JSON with HTTP 200', async () => {
        const res = await onRequest({
            request: new Request('https://propsmart.co.in/.well-known/agent-card.json'),
            env: makeEnv(),
            next: async () => new Response('ok')
        });

        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toBe('application/json; charset=utf-8');
        expect(res.headers.get('access-control-allow-origin')).toBe('*');

        const card = (await res.json()) as Record<string, any>;
        expect(typeof card.name).toBe('string');
        expect(card.version).toBe('1.0.0');
        expect(typeof card.description).toBe('string');

        expect(Array.isArray(card.supportedInterfaces)).toBe(true);
        expect(card.supportedInterfaces.length).toBeGreaterThan(0);
        expect(card.supportedInterfaces[0].url).toMatch(/^https:\/\/propsmart\.co\.in\//);
        expect(card.supportedInterfaces[0].protocolBinding).toBe('HTTP+JSON');

        expect(card.capabilities).toBeDefined();
        expect(Array.isArray(card.skills)).toBe(true);
        expect(card.skills.length).toBeGreaterThan(0);
        for (const skill of card.skills) {
            expect(typeof skill.id).toBe('string');
            expect(typeof skill.name).toBe('string');
            expect(typeof skill.description).toBe('string');
        }
    });
});
