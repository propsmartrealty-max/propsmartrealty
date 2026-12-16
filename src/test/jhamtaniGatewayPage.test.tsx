import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import JhamtaniGatewayOfEurope from '../pages/JhamtaniGatewayOfEurope';
import { onRequest } from '../../functions/[[path]]';

function makeEnv() {
    const html = `<!DOCTYPE html><html><head><title>Home</title><meta name="description" content="desc"><meta name="robots" content="index, follow"><link rel="canonical" href="https://propsmart.co.in/"></head><body><div id="root"></div></body></html>`;
    return {
        ASSETS: {
            fetch: async () =>
                new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } })
        }
    };
}

describe('Jhamtani Gateway of Europe, Charholi Independent SEO Page', () => {
    it('renders H1, configurations table, connectivity, and FAQs', () => {
        render(
            <HelmetProvider>
                <MemoryRouter>
                    <JhamtaniGatewayOfEurope />
                </MemoryRouter>
            </HelmetProvider>
        );

        expect(
            screen.getByRole('heading', { level: 1, name: /Jhamtani Gateway of Europe, Charholi, Pune/i })
        ).toBeInTheDocument();
        expect(screen.getByText('2 BHK Compact')).toBeInTheDocument();
        expect(screen.getByText('3 BHK Large')).toBeInTheDocument();
        expect(screen.getAllByText(/Pathare Chowk, Charholi Budruk/i).length).toBeGreaterThan(0);
        expect(screen.getByText(/Request Brochure, Floor Plans & Site Visit/i)).toBeInTheDocument();
    });

    it('returns HTTP 200 with indexable SEO headers on Edge SSR', async () => {
        const res = await onRequest({
            request: new Request('https://propsmart.co.in/jhamtani-gateway-of-europe-charholi'),
            env: makeEnv(),
            next: async () => new Response('ok')
        });

        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toBe('text/html; charset=utf-8');
        expect(res.headers.get('x-robots-tag')).toContain('index, follow');
    });

    it('supports Markdown negotiation at /jhamtani-gateway-of-europe-charholi', async () => {
        const res = await onRequest({
            request: new Request('https://propsmart.co.in/jhamtani-gateway-of-europe-charholi', {
                headers: { Accept: 'text/markdown' }
            }),
            env: makeEnv(),
            next: async () => new Response('ok')
        });

        expect(res.status).toBe(200);
        expect(res.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
        const body = await res.text();
        expect(body).toContain('Jhamtani Gateway of Europe');
        expect(body).toContain('Charholi Budruk');
    });

    it('301 redirects /jhamtani-gateway-of-europe to /jhamtani-gateway-of-europe-charholi', async () => {
        const res = await onRequest({
            request: new Request('https://propsmart.co.in/jhamtani-gateway-of-europe'),
            env: makeEnv(),
            next: async () => new Response('ok')
        });

        expect(res.status).toBe(301);
        expect(res.headers.get('location')).toBe('https://propsmart.co.in/jhamtani-gateway-of-europe-charholi');
    });
});
