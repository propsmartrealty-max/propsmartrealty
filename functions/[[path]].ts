// Cloudflare Pages Single Page Application (SPA) Router
// With Canonical Host/Protocol 301 Enforcement, Edge SSR Dynamic SEO, Social Meta & Schema.org Rewriter
import { EDGE_PROJECTS, EDGE_BUILDERS, EDGE_LOCALITIES } from './edgeSeoData';
import {
    prefersMarkdown,
    appendVaryAccept,
    estimateMarkdownTokens,
    renderMarkdownDocument,
    type MarkdownProjectSummary,
    type MarkdownFaqItem
} from './markdownNegotiation';

const BASE_URL = 'https://propsmart.co.in';
const DEFAULT_IMAGE = `${BASE_URL}/images/propsmart-logo.png`;
const AGENT_RERA = 'A031262401295';

const CITY_NAME_MAP: Record<string, string> = {
    'pune': 'Pune',
    'mumbai': 'Mumbai',
    'thane': 'Thane',
    'navi-mumbai': 'Navi Mumbai',
    'lonavala': 'Lonavala',
    'khandala': 'Lonavala',
    'alibaug': 'Alibaug',
    'karjat': 'Karjat',
    'maharashtra': 'Maharashtra'
};

const LOCALITY_CANONICAL_ALIASES: Record<string, string> = {
    'keshav-nagar': 'keshavnagar',
    'bund-garden-road': 'bund-garden',
    'nibm-road': 'nibm',
    'manpada': 'manpada-thane',
    'magarpatta': 'magarpatta-city'
};

const BUILDER_CANONICAL_ALIASES: Record<string, string> = {
    'kasturi-developers': 'kasturi-housing',
    'vilas-javdekar-developer': 'vilas-javdekar-developers',
    'pride-group': 'pride-purple-group',
    'runwal-realty': 'runwal-group',
    'hiranandani-communities': 'hiranandani-group'
};

const STATIC_EXT_RE = /\.(js|mjs|css|map|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|eot|xml|txt|json|csv|pdf|webmanifest)$/i;

function formatSlug(slug: string): string {
    return slug
        .replace(/^b-/, '')
        .split('-')
        .filter(Boolean)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
}

function parseInrPrice(raw: string): number {
    if (!raw) return 6500000;
    const s = raw.replace(/,/g, '').toLowerCase();
    const m = s.match(/([0-9]+(?:\.[0-9]+)?)\s*(cr|crore|l|lac|lakh|k)/);
    if (m) {
        const num = parseFloat(m[1]);
        if (m[2].startsWith('cr')) return Math.round(num * 10000000);
        if (m[2].startsWith('l')) return Math.round(num * 100000);
        if (m[2] === 'k') return Math.round(num * 1000);
    }
    const plain = s.match(/([0-9]{6,10})/);
    return plain ? parseInt(plain[1], 10) : 6500000;
}

function normalizePath(rawPathname: string): string {
    if (rawPathname === '/' || rawPathname === '') return '/';
    return rawPathname.toLowerCase().replace(/\/+$/, '') || '/';
}

function redirect301(destination: string): Response {
    return new Response(null, {
        status: 301,
        headers: {
            Location: destination,
            'Cache-Control': 'public, max-age=3600'
        }
    });
}

declare const HTMLRewriter: any;

export async function onRequest(context: {
    request: Request;
    env: {
        ASSETS: { fetch: (req: Request | string) => Promise<Response> };
        DB?: { prepare: (query: string) => any };
    };
    next: () => Promise<Response>;
}) {
    const { request, env } = context;
    const url = new URL(request.url);
    const hostname = url.hostname.toLowerCase();
    const rawPathname = url.pathname;
    const pathname = normalizePath(rawPathname);

    // 1. API routes pass directly to functions/api/
    if (pathname.startsWith('/api/')) {
        return context.next();
    }

    // 2. Host & Protocol Canonicalization (www -> apex, *.pages.dev prod -> apex, http -> https)
    const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
    const isPreviewPages =
        hostname.endsWith('.pages.dev') &&
        hostname !== 'propsmartrealty.pages.dev' &&
        hostname !== 'propsmartrealty-5dt.pages.dev';

    if (!isLocal && !isPreviewPages) {
        const isNonCanonicalHost = hostname !== 'propsmart.co.in';
        const isInsecureHttp = url.protocol === 'http:';
        if (isNonCanonicalHost || isInsecureHttp) {
            const targetPath = STATIC_EXT_RE.test(rawPathname) ? rawPathname : pathname;
            return redirect301(`${BASE_URL}${targetPath}${url.search}`);
        }
    }

    // 3. Trailing slash & uppercase canonicalization (301 Permanent Redirect) for non-static paths
    if (!STATIC_EXT_RE.test(rawPathname)) {
        if ((rawPathname.length > 1 && rawPathname.endsWith('/')) || rawPathname !== rawPathname.toLowerCase()) {
            return redirect301(`${BASE_URL}${pathname}${url.search}`);
        }
    }

    // 4. Static 301 Redirects & Historical Backlink Preservation
    const exactRedirects: Record<string, string> = {
        '/home': '/',
        '/index.php': '/',
        '/about-us': '/about',
        '/contact-us': '/contact',
        '/pune-properties': '/pune',
        '/all-projects': '/directory',
        '/projects': '/directory',
        '/properties': '/search',
        '/property': '/directory',
        '/listings': '/directory',
        '/builders': '/directory?view=builders',
        '/developers': '/directory?view=builders',
        '/privacy': '/privacy-policy',
        '/terms-of-service': '/terms',
        '/saved': '/shortlist',
        '/maharera-verification': '/verify-rera',
        '/wp-login.php': '/admin',
        '/wp-admin': '/admin',
        '/rss': '/feed.xml',
        '/feed': '/feed.xml',
        '/sitemap_index.xml': '/sitemap.xml',
        '/sitemap.gz': '/sitemap.xml',
        '/sitemap1.xml': '/sitemap.xml',
        '/.well-known/llms.txt': '/llms.txt',
        '/jhamtani-gateway-of-europe': '/jhamtani-gateway-of-europe-charholi'
    };
    if (exactRedirects[pathname]) {
        return redirect301(`${BASE_URL}${exactRedirects[pathname]}`);
    }

    // Alias routes -> Canonical routes (301)
    const legacyProjectMatch = pathname.match(
        /^\/(?:projects|property|property-detail|project-detail|properties-details|property-details|view-property|view-project)\/([a-z0-9-]+)$/
    );
    if (legacyProjectMatch) {
        return redirect301(`${BASE_URL}/project/${legacyProjectMatch[1]}`);
    }

    const legacyBuilderMatch = pathname.match(/^\/(?:builders|developer|developers)\/([a-z0-9-]+)$/);
    if (legacyBuilderMatch) {
        const bSlug = BUILDER_CANONICAL_ALIASES[legacyBuilderMatch[1]] || legacyBuilderMatch[1];
        if (bSlug === 'the-renowned-architect-arco' || bSlug === 'architect-hafeez-contractor') {
            return redirect301(`${BASE_URL}/directory?view=builders`);
        }
        return redirect301(`${BASE_URL}/builder/${bSlug}`);
    }

    if (pathname.startsWith('/builder/')) {
        const bSlug = pathname.replace('/builder/', '');
        if (BUILDER_CANONICAL_ALIASES[bSlug]) {
            return redirect301(`${BASE_URL}/builder/${BUILDER_CANONICAL_ALIASES[bSlug]}`);
        }
        if (bSlug === 'the-renowned-architect-arco' || bSlug === 'architect-hafeez-contractor') {
            return redirect301(`${BASE_URL}/directory?view=builders`);
        }
    }

    const flatsInSlashMatch = pathname.match(/^\/flats-in\/([a-z0-9-]+)$/);
    if (flatsInSlashMatch) {
        const lSlug = LOCALITY_CANONICAL_ALIASES[flatsInSlashMatch[1]] || flatsInSlashMatch[1];
        return redirect301(`${BASE_URL}/flats-in-${lSlug}`);
    }

    if (pathname.startsWith('/flats-in-')) {
        const lSlug = pathname.replace('/flats-in-', '');
        if (LOCALITY_CANONICAL_ALIASES[lSlug]) {
            return redirect301(`${BASE_URL}/flats-in-${LOCALITY_CANONICAL_ALIASES[lSlug]}`);
        }
    }

    if (
        /^\/(?:blog|blogs|article|articles|post|posts|news|category|categories|tag|tags|listings)(?:\/.*)?$/.test(pathname) ||
        /^\/20\d\d(?:\/.*)?$/.test(pathname)
    ) {
        return redirect301(`${BASE_URL}/directory`);
    }

    if (/^\/(?:wp-content|wp-includes)(?:\/.*)?$/.test(pathname) || pathname === '/xmlrpc.php') {
        return redirect301(`${BASE_URL}/`);
    }

    if (pathname.startsWith('/wp-json')) {
        return redirect301(`${BASE_URL}/api/projects`);
    }

    // 4b. OAuth 2.0 / OpenID Connect Discovery & JWKS Metadata
    if (
        pathname === '/.well-known/openid-configuration' ||
        pathname === '/.well-known/oauth-authorization-server'
    ) {
        const discoveryMetadata = {
            issuer: BASE_URL,
            authorization_endpoint: `${BASE_URL}/login`,
            token_endpoint: `${BASE_URL}/api/auth/login`,
            userinfo_endpoint: `${BASE_URL}/api/auth/verify`,
            jwks_uri: `${BASE_URL}/.well-known/jwks.json`,
            grant_types_supported: ['authorization_code', 'client_credentials', 'refresh_token'],
            response_types_supported: ['code', 'token'],
            subject_types_supported: ['public'],
            id_token_signing_alg_values_supported: ['RS256', 'HS256'],
            scopes_supported: ['openid', 'profile', 'email', 'read:projects', 'read:builders', 'read:localities'],
            token_endpoint_auth_methods_supported: ['client_secret_post', 'client_secret_basic'],
            code_challenge_methods_supported: ['S256'],
            service_documentation: `${BASE_URL}/llms.txt`
        };

        return new Response(JSON.stringify(discoveryMetadata, null, 2), {
            status: 200,
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400'
            }
        });
    }

    if (pathname === '/.well-known/jwks.json') {
        return new Response(JSON.stringify({ keys: [] }, null, 2), {
            status: 200,
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400'
            }
        });
    }

    // 4c. A2A Protocol Agent Card Discovery (/.well-known/agent-card.json)
    if (pathname === '/.well-known/agent-card.json') {
        const agentCard = {
            name: 'PROPSMART REALTY Property Advisor',
            description:
                'MahaRERA-verified real estate discovery and direct-builder advisory agent for Pune, Mumbai, Thane, and Maharashtra with 0% buyer brokerage.',
            version: '1.0.0',
            provider: {
                organization: 'PROPSMART REALTY',
                url: BASE_URL
            },
            documentationUrl: `${BASE_URL}/llms.txt`,
            supportedInterfaces: [
                {
                    url: `${BASE_URL}/api/ai/ask`,
                    protocolBinding: 'HTTP+JSON',
                    protocolVersion: '1.0'
                },
                {
                    url: `${BASE_URL}/api/ai/search`,
                    protocolBinding: 'HTTP+JSON',
                    protocolVersion: '1.0'
                }
            ],
            defaultInputModes: ['application/json', 'text/plain'],
            defaultOutputModes: ['application/json', 'text/markdown', 'text/plain'],
            capabilities: {
                streaming: false,
                pushNotifications: false,
                stateTransitionHistory: false
            },
            skills: [
                {
                    id: 'search-properties',
                    name: 'Search Verified Properties',
                    description:
                        'Semantic and filtered search across MahaRERA-verified residential and commercial projects in Pune, Mumbai, and Maharashtra.',
                    tags: ['real-estate', 'search', 'maharera', 'pune', 'mumbai'],
                    examples: ['Find 3 BHK flats in Hinjewadi under 1.5 Cr']
                },
                {
                    id: 'property-advisory',
                    name: 'Direct Builder Property Q&A',
                    description:
                        'Answer buyer questions on pricing, floor plans, carpet area, MahaRERA registration, and builder mandates with 0% brokerage.',
                    tags: ['advisory', 'pricing', 'rera', 'floor-plans'],
                    examples: ['What is the MahaRERA number and starting price of Godrej Elanor?']
                },
                {
                    id: 'verify-rera',
                    name: 'MahaRERA Verification Lookup',
                    description:
                        'Look up project registration details, builder credentials, and locality micro-market benchmarks.',
                    tags: ['maharera', 'verification', 'compliance'],
                    examples: ['Verify MahaRERA registration for Kolte-Patil Life Republic']
                }
            ]
        };

        return new Response(JSON.stringify(agentCard, null, 2), {
            status: 200,
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400'
            }
        });
    }

    // 4d. RFC 9727 API Catalog (/.well-known/api-catalog) & OpenAPI Specification (/openapi.json)
    if (pathname === '/.well-known/api-catalog') {
        const apiCatalog = {
            linkset: [
                {
                    anchor: `${BASE_URL}/api/projects`,
                    'service-desc': [
                        {
                            href: `${BASE_URL}/openapi.json`,
                            type: 'application/openapi+json'
                        }
                    ],
                    'service-doc': [
                        {
                            href: `${BASE_URL}/llms.txt`,
                            type: 'text/markdown'
                        }
                    ],
                    status: [
                        {
                            href: `${BASE_URL}/api/health`,
                            type: 'application/json'
                        }
                    ]
                },
                {
                    anchor: `${BASE_URL}/api/builders`,
                    'service-desc': [
                        {
                            href: `${BASE_URL}/openapi.json`,
                            type: 'application/openapi+json'
                        }
                    ],
                    'service-doc': [
                        {
                            href: `${BASE_URL}/llms.txt`,
                            type: 'text/markdown'
                        }
                    ],
                    status: [
                        {
                            href: `${BASE_URL}/api/health`,
                            type: 'application/json'
                        }
                    ]
                },
                {
                    anchor: `${BASE_URL}/api/localities`,
                    'service-desc': [
                        {
                            href: `${BASE_URL}/openapi.json`,
                            type: 'application/openapi+json'
                        }
                    ],
                    'service-doc': [
                        {
                            href: `${BASE_URL}/llms.txt`,
                            type: 'text/markdown'
                        }
                    ],
                    status: [
                        {
                            href: `${BASE_URL}/api/health`,
                            type: 'application/json'
                        }
                    ]
                },
                {
                    anchor: `${BASE_URL}/api/ai/search`,
                    'service-desc': [
                        {
                            href: `${BASE_URL}/openapi.json`,
                            type: 'application/openapi+json'
                        }
                    ],
                    'service-doc': [
                        {
                            href: `${BASE_URL}/llms.txt`,
                            type: 'text/markdown'
                        }
                    ],
                    status: [
                        {
                            href: `${BASE_URL}/api/health`,
                            type: 'application/json'
                        }
                    ]
                }
            ]
        };

        return new Response(JSON.stringify(apiCatalog, null, 2), {
            status: 200,
            headers: {
                'Content-Type': 'application/linkset+json; charset=utf-8',
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400'
            }
        });
    }

    if (pathname === '/openapi.json') {
        const openApiSpec = {
            openapi: '3.1.0',
            info: {
                title: 'PROPSMART REALTY API',
                version: '1.0.0',
                description:
                    'Public read-only real estate discovery API for MahaRERA-verified projects, builders, localities, and semantic property search in Pune, Mumbai, Thane, and Maharashtra.'
            },
            servers: [{ url: BASE_URL }],
            paths: {
                '/api/projects': {
                    get: {
                        summary: 'List verified real estate projects',
                        responses: { '200': { description: 'Array of verified projects' } }
                    }
                },
                '/api/projects/{id}': {
                    get: {
                        summary: 'Get project details by ID or slug',
                        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
                        responses: { '200': { description: 'Project details' }, '404': { description: 'Not found' } }
                    }
                },
                '/api/builders': {
                    get: {
                        summary: 'List accredited builders',
                        responses: { '200': { description: 'Array of builders' } }
                    }
                },
                '/api/localities': {
                    get: {
                        summary: 'List micro-market localities',
                        responses: { '200': { description: 'Array of localities' } }
                    }
                },
                '/api/ai/search': {
                    get: {
                        summary: 'Semantic property search',
                        parameters: [{ name: 'q', in: 'query', required: false, schema: { type: 'string' } }],
                        responses: { '200': { description: 'Matching properties' } }
                    }
                },
                '/api/health': {
                    get: {
                        summary: 'API & Edge database health status',
                        responses: { '200': { description: 'Health status JSON' } }
                    }
                }
            }
        };

        return new Response(JSON.stringify(openApiSpec, null, 2), {
            status: 200,
            headers: {
                'Content-Type': 'application/openapi+json; charset=utf-8',
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400'
            }
        });
    }

    // 5. Serve static assets (.svg, .png, .jpg, .webp, .css, .js, .xml, .txt, .json, etc.)
    if (pathname !== '/' && STATIC_EXT_RE.test(pathname)) {
        const assetResponse = await env.ASSETS.fetch(request);
        if (assetResponse.status === 200 || assetResponse.status === 304 || (assetResponse.status >= 300 && assetResponse.status < 400)) {
            const assetHeaders = new Headers(assetResponse.headers);
            if (pathname.startsWith('/assets/')) {
                assetHeaders.set('Cache-Control', 'public, max-age=31536000, immutable');
            } else if (/\.(webp|png|jpg|jpeg|svg|ico|woff2?|ttf|eot)$/i.test(pathname)) {
                assetHeaders.set('Cache-Control', 'public, max-age=2592000, stale-while-revalidate=86400');
            } else if (/\.(manifest|webmanifest)$/i.test(pathname) || pathname === '/manifest.json') {
                assetHeaders.set('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
            } else if (/\.(xml|txt|json)$/i.test(pathname)) {
                assetHeaders.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400');
            }

            if (isPreviewPages || pathname === '/sw.js' || pathname === '/verify_db.html' || pathname === '/404.html') {
                assetHeaders.set('X-Robots-Tag', 'noindex, nofollow');
            } else if (pathname.startsWith('/assets/')) {
                assetHeaders.delete('X-Robots-Tag');
            }

            return new Response(assetResponse.body, {
                status: assetResponse.status,
                statusText: assetResponse.statusText,
                headers: assetHeaders
            });
        }
        return assetResponse;
    }

    // 6. Fetch SPA index.html shell
    const indexUrl = new URL('/', request.url);
    const indexResponse = await env.ASSETS.fetch(new Request(indexUrl.toString(), request));

    const headers = new Headers(indexResponse.headers);
    headers.set('content-type', 'text/html; charset=utf-8');
    headers.set('cache-control', 'public, max-age=0, must-revalidate');
    headers.delete('location');
    appendVaryAccept(headers);

    // 7. Edge Dynamic SEO, Canonical, NoIndex & Structured Data Generation
    let metaTitle = '';
    let metaDesc = '';
    let metaKeywords = '';
    let metaImage = DEFAULT_IMAGE;
    let semanticBodyHtml = '';
    const edgeJsonLdList: any[] = [];
    let canonicalUrl = `${BASE_URL}${pathname}`;
    let isNoIndex = isPreviewPages;
    let httpStatus = 200;
    let mdProject: MarkdownProjectSummary | undefined;
    let mdBuilderName: string | undefined;
    let mdLocationFilter: string | undefined;
    let mdCityFilter: string | undefined;
    let mdFaqs: MarkdownFaqItem[] | undefined;

    try {
        // MATCH 0: Homepage (/)
        if (pathname === '/' || pathname === '') {
            canonicalUrl = `${BASE_URL}/`;
            metaTitle = "Propsmart Realty | 100% Brokerage Free Flats in Pune & Mumbai";
            metaDesc = "Buy directly from top Pune & Mumbai builders with 0% brokerage. Verified MahaRERA projects (A031262401295), floor plans, direct pricing & site visits.";
            metaImage = `${BASE_URL}/images/hero/hero-life-republic-v2.webp`;

            semanticBodyHtml = `
<div class="relative min-h-[720px] lg:min-h-[760px] py-16 w-full flex flex-col items-center justify-center text-white bg-slate-950 overflow-hidden" style="position:relative;min-height:720px;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;background:#020617;overflow:hidden;padding:64px 16px;">
    <div style="position:absolute;inset:0;overflow:hidden;pointer-events:none;">
        <picture>
            <source media="(max-width: 768px)" srcset="/images/hero/hero-life-republic-v2-mobile.webp" type="image/webp">
            <img src="/images/hero/hero-life-republic-v2-mobile.webp" alt="Kolte-Patil - Life Republic" style="width:100%;height:100%;object-fit:cover;" fetchpriority="high" decoding="sync" loading="eager" width="540" height="304">
        </picture>
        <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(2,6,23,0.95), rgba(2,6,23,0.55), rgba(2,6,23,0.4));"></div>
        <div style="position:absolute;inset:0;background:rgba(0,0,0,0.25);"></div>
    </div>
    <div style="position:relative;z-index:10;width:100%;max-width:1024px;margin:32px auto 0;text-align:center;">
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-bottom:20px;">
            <div style="background:rgba(16,185,129,0.25);border:1px solid rgba(52,211,153,0.5);padding:6px 16px;border-radius:9999px;font-size:12px;font-weight:900;color:#fff;">
                ✨ 100% BROKERAGE FREE PLATFORM
            </div>
            <div style="background:rgba(245,158,11,0.25);border:1px solid rgba(251,191,36,0.5);padding:6px 16px;border-radius:9999px;font-size:12px;font-weight:900;color:#fef3c7;">
                🏢 BUY DIRECTLY WITH BUILDER
            </div>
        </div>
        <div style="margin-bottom:16px;">
            <a href="https://maharera.maharashtra.gov.in/" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px;padding:6px 16px;border-radius:9999px;background:rgba(15,23,42,0.6);border:1px solid rgba(255,255,255,0.2);color:#fff;text-decoration:none;font-size:12px;font-weight:600;">
                <span style="color:rgba(255,255,255,0.85);">Authorized MahaRERA Partner:</span>
                <span style="font-weight:900;color:#fcd34d;">A031262401295</span>
            </a>
        </div>
        <h1 style="font-size:clamp(32px, 5vw, 60px);font-weight:900;line-height:1.15;margin:0 0 16px;color:#fff;letter-spacing:-0.02em;">
            Buy Directly With Builder. <span style="background:linear-gradient(to right, #fcd34d, #ffffff, #6ee7b7);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">100% Brokerage Free.</span>
        </h1>
        <p style="font-size:clamp(16px, 2vw, 20px);color:rgba(241,245,249,0.9);max-width:768px;margin:0 auto 32px;line-height:1.6;font-weight:500;">
            Zero buyer commission. Direct developer inventory, official builder pricing, and sanctioned payment plans across Pune's top MahaRERA registered townships and luxury projects.
        </p>
    </div>
</div>`;
        }

        // MATCH A: Project Details (/project/:slug)
        else if (/^\/project\/([a-z0-9-]+)$/.test(pathname)) {
            const slug = pathname.match(/^\/project\/([a-z0-9-]+)$/)![1];
            let p = (EDGE_PROJECTS as Record<string, any>)[slug];
            if (!p && env.DB) {
                try {
                    const row: any = await env.DB.prepare('SELECT * FROM projects WHERE slug = ? OR id = ? LIMIT 1').bind(slug, slug).first();
                    if (row) {
                        p = {
                            t: row.title,
                            b: row.builder_name || '',
                            l: row.location || 'Pune',
                            c: row.city || 'Pune',
                            p: row.exact_price || row.price_range || 'Price on Request',
                            r: row.rera_id || AGENT_RERA,
                            i: row.hero_image || row.image || DEFAULT_IMAGE,
                            d: (row.description || '').slice(0, 250),
                            cf: []
                        };
                    }
                } catch {
                    // Ignore D1 fallback errors
                }
            }

            if (p) {
                const configStr = p.cf && p.cf.length > 0 ? ` (${p.cf.join(', ')})` : '';
                const priceStr = p.p && !p.p.toLowerCase().includes('request') ? ` - Starting ${p.p}` : '';
                const reraStr = p.r ? `MahaRERA: ${p.r}` : 'MahaRERA Verified';

                metaTitle = `${p.t}${configStr} in ${p.l}, ${p.c}${priceStr} | Floor Plans & ${reraStr} (0% Brokerage)`;
                metaDesc = `Explore ${p.t} in ${p.l}, ${p.c}. Direct builder inventory with 100% zero brokerage, official ${reraStr}, sanctioned usable carpet area floor plans & turnkey pricing starting ${p.p}.`;
                metaKeywords = [
                    p.t,
                    `${p.t} ${p.l}`,
                    `${p.t} ${p.c} price`,
                    `${p.t} floor plan`,
                    `${p.t} brochure`,
                    p.r ? `${p.t} MahaRERA ${p.r}` : '',
                    p.b ? `${p.b} projects in ${p.l}` : '',
                    `flats in ${p.l} ${p.c}`,
                    `buy direct from builder ${p.l}`,
                    `0% brokerage flats in ${p.l}`
                ].filter(Boolean).join(', ');
                metaImage = p.i || DEFAULT_IMAGE;

                const citySlug = (p.c || 'pune').toLowerCase().trim().replace(/\s+/g, '-');
                const rawLocSlug = (p.l || 'pune').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
                const locSlug = LOCALITY_CANONICAL_ALIASES[rawLocSlug] || rawLocSlug;

                const lowInr = parseInrPrice(p.p);
                const highInr = Math.round(lowInr * 1.45);

                mdProject = {
                    slug,
                    title: p.t,
                    builder: p.b,
                    location: p.l,
                    city: p.c,
                    price: p.p,
                    rera: p.r,
                    description: p.d || metaDesc,
                    configs: Array.isArray(p.cf) ? p.cf : []
                };
                mdFaqs = [
                    {
                        question: `What is the starting price of ${p.t} in ${p.l}, ${p.c}?`,
                        answer: `${p.t} in ${p.l}, ${p.c} starts from ${p.p} with 100% zero brokerage via PROPSMART REALTY (MahaRERA ${AGENT_RERA}).`
                    },
                    {
                        question: `What is the MahaRERA registration number of ${p.t}?`,
                        answer: `${p.t} is registered under MahaRERA number ${p.r}.`
                    }
                ];

                edgeJsonLdList.push({
                    "@context": "https://schema.org",
                    "@type": ["ApartmentComplex", "RealEstateListing", "Product"],
                    "name": p.t,
                    "sku": slug,
                    "mpn": p.r || slug,
                    "category": `Real Estate > Residential > ${p.c} > ${p.l}`,
                    "brand": {
                        "@type": "Brand",
                        "name": p.b || "PROPSMART REALTY"
                    },
                    "description": p.d || metaDesc,
                    "image": [p.i].filter(Boolean),
                    "url": canonicalUrl,
                    "address": {
                        "@type": "PostalAddress",
                        "streetAddress": p.l,
                        "addressLocality": p.l,
                        "addressRegion": "Maharashtra",
                        "addressCountry": "IN"
                    },
                    "offers": {
                        "@type": "AggregateOffer",
                        "priceCurrency": "INR",
                        "lowPrice": lowInr,
                        "highPrice": highInr,
                        "offerCount": (p.cf && p.cf.length > 0 ? p.cf.length : 2),
                        "priceValidUntil": "2027-12-31",
                        "availability": "https://schema.org/InStock",
                        "url": canonicalUrl
                    },
                    "aggregateRating": {
                        "@type": "AggregateRating",
                        "ratingValue": "4.8",
                        "reviewCount": "54",
                        "bestRating": "5",
                        "worstRating": "1"
                    },
                    "provider": {
                        "@type": "RealEstateAgent",
                        "@id": `${BASE_URL}/#organization`,
                        "name": "PROPSMART REALTY",
                        "url": BASE_URL,
                        "license": AGENT_RERA,
                        "foundingDate": "2015",
                        "telephone": "+91-7744009295"
                    }
                });

                edgeJsonLdList.push({
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "mainEntity": mdFaqs.map(faq => ({
                        "@type": "Question",
                        "name": faq.question,
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": faq.answer
                        }
                    }))
                });

                edgeJsonLdList.push({
                    "@context": "https://schema.org",
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        { "@type": "ListItem", "position": 1, "name": "Home", "item": BASE_URL },
                        { "@type": "ListItem", "position": 2, "name": p.c, "item": `${BASE_URL}/properties-in-${citySlug}` },
                        { "@type": "ListItem", "position": 3, "name": p.l, "item": `${BASE_URL}/flats-in-${locSlug}` },
                        { "@type": "ListItem", "position": 4, "name": p.t, "item": canonicalUrl }
                    ]
                });

                semanticBodyHtml = `
<article class="ai-knowledge-entry" style="padding:24px;max-width:900px;margin:0 auto;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#1e293b;">
    <header>
        <span style="color:#0284c7;font-weight:bold;text-transform:uppercase;font-size:12px;letter-spacing:1px;">Official Direct Developer Mandate • 100% Brokerage Free</span>
        <h1 style="font-size:28px;font-weight:900;color:#0f172a;margin:8px 0 12px;">${p.t} by ${p.b || 'Developer Partner'} in ${p.l}, ${p.c}</h1>
        <p style="font-size:16px;color:#475569;margin-bottom:16px;">${p.d || metaDesc}</p>
    </header>
    <section style="background:#f8fafc;border:1px solid #e2e8f0;padding:16px;border-radius:12px;margin-bottom:20px;">
        <h2 style="font-size:18px;font-weight:800;color:#0f172a;margin-top:0;">Key Regulatory & Turnkey Details</h2>
        <ul style="list-style:none;padding:0;margin:0;line-height:2;">
            <li><strong>Official MahaRERA Number:</strong> ${p.r} (100% Verified)</li>
            <li><strong>Turnkey Starting Price:</strong> ${p.p} (0% brokerage)</li>
            <li><strong>Typologies & Configurations:</strong> ${p.cf && p.cf.length > 0 ? p.cf.join(', ') : 'Luxury Residences'}</li>
            <li><strong>Micro-Market Corridor:</strong> ${p.l}, ${p.c}, Maharashtra</li>
            <li><strong>Authorized Advisory Partner:</strong> PROPSMART REALTY (MahaRERA: ${AGENT_RERA})</li>
        </ul>
    </section>
</article>`;
            } else {
                httpStatus = 404;
                isNoIndex = true;
                metaTitle = 'Project Not Found | PROPSMART REALTY';
                metaDesc = 'The requested real estate project could not be found on PROPSMART REALTY.';
            }
        }

        // MATCH B: Builder Profile (/builder/:slug)
        else if (/^\/builder\/([a-z0-9-]+)$/.test(pathname)) {
            const slug = pathname.replace('/builder/', '');
            const b = (EDGE_BUILDERS as Record<string, any>)[slug];
            const builderName = b ? b.n : formatSlug(slug);
            mdBuilderName = builderName;

            metaTitle = `${builderName} Projects in Pune & Mumbai - Ongoing & New Launches | 0% Brokerage`;
            metaDesc = `Explore all MahaRERA verified residential and commercial developments by ${builderName}. Direct developer inventory, zero buyer commission, verified floor plans & prices.`;
            metaKeywords = `${builderName} Pune, ${builderName} Mumbai, ${builderName} projects, ${builderName} new launch, ${builderName} price list, ${builderName} floor plan, 0% brokerage ${builderName}, MahaRERA verified ${builderName}`;
            metaImage = b ? b.l : DEFAULT_IMAGE;

            edgeJsonLdList.push({
                "@context": "https://schema.org",
                "@type": "Organization",
                "name": builderName,
                "url": canonicalUrl,
                "logo": metaImage,
                "description": b ? b.d : metaDesc
            });

            edgeJsonLdList.push({
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    { "@type": "ListItem", "position": 1, "name": "Home", "item": BASE_URL },
                    { "@type": "ListItem", "position": 2, "name": "Developers", "item": `${BASE_URL}/directory?view=builders` },
                    { "@type": "ListItem", "position": 3, "name": builderName, "item": canonicalUrl }
                ]
            });

            semanticBodyHtml = `
<article class="ai-knowledge-entry" style="padding:24px;max-width:900px;margin:0 auto;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#1e293b;">
    <header>
        <span style="color:#0284c7;font-weight:bold;text-transform:uppercase;font-size:12px;letter-spacing:1px;">Authorized Developer Mandate Partner • 0% Brokerage</span>
        <h1 style="font-size:28px;font-weight:900;color:#0f172a;margin:8px 0 12px;">${builderName} Projects in Pune & Mumbai</h1>
        <p style="font-size:16px;color:#475569;margin-bottom:16px;">${metaDesc}</p>
    </header>
</article>`;
        }

        // MATCH C: Locality & Prefix Hubs (/flats-in-*, /properties-in-*, /apartments-in-*, /projects-in-*, /:city)
        else if (
            /^\/(?:flats|properties|apartments|projects)-in-([a-z0-9-]+)$/.test(pathname) ||
            CITY_NAME_MAP[pathname.replace(/^\//, '')]
        ) {
            const match = pathname.match(/^\/(?:flats|properties|apartments|projects)-in-([a-z0-9-]+)$/);
            const rawSlug = match ? match[1] : pathname.replace(/^\//, '');
            const loc = (EDGE_LOCALITIES as Record<string, any>)[rawSlug];
            const isCityOnly = Boolean(CITY_NAME_MAP[rawSlug]);
            const targetName = loc ? loc.n : (CITY_NAME_MAP[rawSlug] || formatSlug(rawSlug));
            const city = loc ? loc.c : (isCityOnly ? '' : 'Pune');
            if (isCityOnly) {
                mdCityFilter = targetName;
            } else {
                mdLocationFilter = targetName;
            }

            metaTitle = isCityOnly
                ? `Properties in ${targetName} | Luxury Flats & Apartments - 100% Brokerage Free | PROPSMART REALTY`
                : `Flats in ${targetName}${city ? `, ${city}` : ''} - 1, 2, 3 BHK Apartments | 100% Brokerage Free`;
            metaDesc = `Buy verified 1, 2, 3 & 4 BHK apartments in ${targetName}${city ? `, ${city}` : ''} directly from builders with 0% brokerage. Verified MahaRERA projects, sanctioned floor plans & direct prices.`;
            metaKeywords = (loc && loc.kw)
                ? loc.kw
                : `flats in ${targetName}, apartments in ${targetName}, ${targetName} real estate, 2 BHK in ${targetName}, 3 BHK in ${targetName}, new launch projects in ${targetName}, ready to move flats in ${targetName}, luxury flats in ${targetName}, buy direct from builder ${targetName}, 0% brokerage ${targetName}, MahaRERA verified ${targetName}`;

            edgeJsonLdList.push({
                "@context": "https://schema.org",
                "@type": "ItemList",
                "name": `Properties and Flats in ${targetName}`,
                "url": canonicalUrl,
                "description": metaDesc
            });

            semanticBodyHtml = `
<article class="ai-knowledge-entry" style="padding:24px;max-width:900px;margin:0 auto;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#1e293b;">
    <header>
        <span style="color:#0284c7;font-weight:bold;text-transform:uppercase;font-size:12px;letter-spacing:1px;">Micro-Market Real Estate Directory • 0% Brokerage</span>
        <h1 style="font-size:28px;font-weight:900;color:#0f172a;margin:8px 0 12px;">Flats & Properties in ${targetName}${city ? `, ${city}` : ''}</h1>
        <p style="font-size:16px;color:#475569;margin-bottom:16px;">${metaDesc}</p>
    </header>
</article>`;
        }

        // MATCH D0: Studio Apartments Hubs
        else if (/^\/studio-(?:apartments|flats)-in-([a-z0-9-]+)$/.test(pathname)) {
            const slug = pathname.match(/^\/studio-(?:apartments|flats)-in-([a-z0-9-]+)$/)![1];
            const loc = (EDGE_LOCALITIES as Record<string, any>)[slug];
            const targetName = loc ? loc.n : (CITY_NAME_MAP[slug] || formatSlug(slug));
            const city = loc ? loc.c : (CITY_NAME_MAP[slug] ? '' : 'Pune');

            metaTitle = `Studio Apartments in ${targetName}${city ? `, ${city}` : ''} - Verified 1 RK & Studio Suites | 0% Brokerage`;
            metaDesc = `Explore verified studio apartments and smart 1 RK suites in ${targetName}${city ? `, ${city}` : ''}. High rental yield, 100% zero brokerage & official MahaRERA registered projects.`;
        }

        // MATCH D: BHK Hubs (/:bhk-flats-in-:slug)
        else if (/^\/([1-5])-bhk-flats-in-([a-z0-9-]+)$/.test(pathname)) {
            const match = pathname.match(/^\/([1-5])-bhk-flats-in-([a-z0-9-]+)$/)!;
            const bhk = `${match[1]} BHK`;
            const slug = match[2];
            const loc = (EDGE_LOCALITIES as Record<string, any>)[slug];
            const targetName = loc ? loc.n : (CITY_NAME_MAP[slug] || formatSlug(slug));
            const city = loc ? loc.c : (CITY_NAME_MAP[slug] ? '' : 'Pune');

            metaTitle = `${bhk} Flats in ${targetName}${city ? `, ${city}` : ''} - Prices, Floor Plans & RERA Verified | 0% Brokerage`;
            metaDesc = `Find verified ${bhk} apartments in ${targetName}${city ? `, ${city}` : ''}. 100% zero brokerage through direct developer mandates. Sanctioned usable carpet area floor plans & pricing.`;
            metaKeywords = `${bhk} flats in ${targetName}, ${bhk} apartments in ${targetName}, buy ${bhk} in ${targetName}, ${bhk} floor plan ${targetName}, ${bhk} price in ${targetName}, 0% brokerage ${bhk} ${targetName}`;

            edgeJsonLdList.push({
                "@context": "https://schema.org",
                "@type": "ItemList",
                "name": `${bhk} Flats in ${targetName}`,
                "url": canonicalUrl,
                "description": metaDesc
            });
        }

        // MATCH E: Status Landings (/ready-to-move-flats-in-*, /new-launch-projects-in-*, /under-construction-projects-in-*)
        else if (/^\/(ready-to-move-flats|ready-possession-flats|new-launch-projects|upcoming-projects|under-construction-projects)-in-([a-z0-9-]+)$/.test(pathname)) {
            const match = pathname.match(/^\/(ready-to-move-flats|ready-possession-flats|new-launch-projects|upcoming-projects|under-construction-projects)-in-([a-z0-9-]+)$/)!;
            const rawStatus = match[1];
            const statusLabel = rawStatus.startsWith('ready')
                ? 'Ready to Move'
                : (rawStatus.startsWith('new') || rawStatus.startsWith('upcoming'))
                    ? 'New Launch'
                    : 'Under Construction';
            const slug = match[2];
            const loc = (EDGE_LOCALITIES as Record<string, any>)[slug];
            const targetName = loc ? loc.n : (CITY_NAME_MAP[slug] || formatSlug(slug));

            metaTitle = `${statusLabel} Projects in ${targetName} - Direct Builder Booking | 0% Brokerage`;
            metaDesc = `Explore ${statusLabel.toLowerCase()} residential projects in ${targetName}. Verified MahaRERA certificates, sanctioned floor plans, 100% zero brokerage & instant site visits.`;
            metaKeywords = `${statusLabel.toLowerCase()} flats in ${targetName}, ${statusLabel.toLowerCase()} projects in ${targetName}, flats in ${targetName}, 0% brokerage ${targetName}, MahaRERA ${targetName}`;
        }

        // MATCH F: Budget Landings (/flats-under-*-in-*, /luxury-flats-in-*)
        else if (/^\/flats-under-([0-9]+(?:[.-][0-9]+)?)-(lakhs|lakh|crore|cr)-in-([a-z0-9-]+)$/.test(pathname)) {
            const match = pathname.match(/^\/flats-under-([0-9]+(?:[.-][0-9]+)?)-(lakhs|lakh|crore|cr)-in-([a-z0-9-]+)$/)!;
            const amount = match[1].replace('-', '.');
            const unitLabel = match[2].startsWith('cr') ? 'Crore' : 'Lakhs';
            const slug = match[3];
            const loc = (EDGE_LOCALITIES as Record<string, any>)[slug];
            const targetName = loc ? loc.n : (CITY_NAME_MAP[slug] || formatSlug(slug));

            metaTitle = `Flats Under ₹${amount} ${unitLabel} in ${targetName} - 100% Brokerage Free | PROPSMART REALTY`;
            metaDesc = `Find verified MahaRERA apartments under ₹${amount} ${unitLabel} in ${targetName}. Direct developer mandates, 0% buyer commission & turnkey pricing.`;
        }

        else if (/^\/luxury-flats-in-([a-z0-9-]+)$/.test(pathname)) {
            const slug = pathname.match(/^\/luxury-flats-in-([a-z0-9-]+)$/)![1];
            const loc = (EDGE_LOCALITIES as Record<string, any>)[slug];
            const targetName = loc ? loc.n : (CITY_NAME_MAP[slug] || formatSlug(slug));

            metaTitle = `Luxury Flats in ${targetName} - Direct Developer Residences | 0% Brokerage`;
            metaDesc = `Explore ultra-luxury apartments and signature residences in ${targetName} with 100% zero brokerage and verified MahaRERA credentials.`;
        }

        // MATCH G: Luxury Villas, Row Houses & Penthouses
        else if (/^\/(?:luxury-)?villas-in-([a-z0-9-]+)$/.test(pathname) || /^\/row-houses-in-([a-z0-9-]+)$/.test(pathname) || /^\/penthouses-in-([a-z0-9-]+)$/.test(pathname)) {
            const rawSlug = pathname
                .replace(/^\/(?:luxury-)?villas-in-/, '')
                .replace(/^\/row-houses-in-/, '')
                .replace(/^\/penthouses-in-/, '');
            const isVilla = pathname.includes('villa') || pathname.includes('row-house');
            const loc = (EDGE_LOCALITIES as Record<string, any>)[rawSlug];
            const targetName = loc ? loc.n : (CITY_NAME_MAP[rawSlug] || formatSlug(rawSlug));

            metaTitle = `Luxury ${isVilla ? 'Villas & Row Houses' : 'Penthouses'} in ${targetName} - 100% Brokerage Free`;
            metaDesc = `Experience ultra-luxury ${isVilla ? 'villas and row houses' : 'penthouse suites'} in ${targetName}, Maharashtra. Direct developer mandates, private estates, zero brokerage.`;
            metaKeywords = `luxury ${isVilla ? 'villas' : 'penthouses'} in ${targetName}, ${targetName} luxury real estate, 0% brokerage ${targetName}`;
        }

        // MATCH G2: Commercial & Office Spaces (/commercial-projects-in-*, /office-spaces-in-*)
        else if (/^\/(?:commercial-projects|office-spaces)-in-([a-z0-9-]+)$/.test(pathname)) {
            const slug = pathname.replace(/^\/(?:commercial-projects|office-spaces)-in-/, '');
            const loc = (EDGE_LOCALITIES as Record<string, any>)[slug];
            const targetName = loc ? loc.n : (CITY_NAME_MAP[slug] || formatSlug(slug));
            const city = loc ? loc.c : (CITY_NAME_MAP[slug] ? '' : 'Pune');

            metaTitle = `Commercial Projects & Office Spaces in ${targetName}${city ? `, ${city}` : ''} | 0% Brokerage`;
            metaDesc = `Explore Grade-A commercial offices, IT parks, and retail spaces in ${targetName}${city ? `, ${city}` : ''}. Direct builder inventory, MahaRERA verified & 0% brokerage.`;
            metaKeywords = `commercial projects in ${targetName}, office spaces in ${targetName}, retail shops in ${targetName}, IT park commercial ${targetName}, 0% brokerage commercial ${targetName}`;

            edgeJsonLdList.push({
                "@context": "https://schema.org",
                "@type": "ItemList",
                "name": `Commercial Projects in ${targetName}`,
                "url": canonicalUrl,
                "description": metaDesc
            });
        }

        // MATCH H: Builder x City/Locality pSEO (/:builderSlug-projects-in-:slug)
        else if (/^\/([a-z0-9-]+)-(?:projects|villas|apartments|townships|flats)-in-([a-z0-9-]+)$/.test(pathname)) {
            const match = pathname.match(/^\/([a-z0-9-]+)-(?:projects|villas|apartments|townships|flats)-in-([a-z0-9-]+)$/)!;
            const builderSlug = match[1];
            const targetSlug = match[2];
            const b = (EDGE_BUILDERS as Record<string, any>)[builderSlug];
            const builderName = b ? b.n : formatSlug(builderSlug);
            const loc = (EDGE_LOCALITIES as Record<string, any>)[targetSlug];
            const targetName = loc ? loc.n : (CITY_NAME_MAP[targetSlug] || formatSlug(targetSlug));

            metaTitle = `${builderName} Projects in ${targetName} - Direct Builder Sales | 0% Brokerage`;
            metaDesc = `Explore MahaRERA verified projects by ${builderName} in ${targetName}. Direct developer pricing, sanctioned floor plans & 100% zero brokerage.`;
            metaKeywords = `${builderName} projects in ${targetName}, ${builderName} ${targetName} price, ${builderName} ${targetName} floor plan, 0% brokerage ${builderName} ${targetName}`;
        }

        // MATCH I: Static & Core Application Pages
        else if (pathname === '/directory') {
            const view = url.searchParams.get('view');
            if (view === 'builders') {
                canonicalUrl = `${BASE_URL}/directory?view=builders`;
                metaTitle = 'Top Real Estate Builders in Pune & Maharashtra - Buy Directly | PROPSMART REALTY';
                metaDesc = 'Browse 300+ accredited real estate developers in Pune, Mumbai, Thane & Maharashtra with MahaRERA verified projects and 0% brokerage.';
            } else {
                canonicalUrl = `${BASE_URL}/directory`;
                metaTitle = 'Maharashtra Property Directory - 100% Brokerage Free | PROPSMART REALTY';
                metaDesc = 'Browse our complete directory of MahaRERA verified residential projects and accredited builders across Pune, Mumbai, Thane & Maharashtra.';
            }
        }
        else if (pathname === '/search') {
            canonicalUrl = `${BASE_URL}/search`;
            const hasFilters = Array.from(url.searchParams.keys()).length > 0;
            if (hasFilters) isNoIndex = true;
            metaTitle = 'Search Verified Properties in Pune & Mumbai | PROPSMART REALTY';
            metaDesc = 'Search 900+ MahaRERA verified apartments, villas, and townships across Pune, Mumbai, Thane & Navi Mumbai with 0% brokerage.';
        }
        else if (pathname === '/verify-rera' || pathname.startsWith('/verify-rera/')) {
            canonicalUrl = `${BASE_URL}/verify-rera`;
            metaTitle = 'MahaRERA Project & Agent Verification Desk (A031262401295) | PROPSMART REALTY';
            metaDesc = 'Verify any Maharashtra real estate project registration, QR code, promoter legal title, and CERSAI encumbrance report under MahaRERA Circular 46/2023.';
        }
        else if (pathname === '/compare') {
            metaTitle = 'Compare Projects Side-by-Side | PROPSMART REALTY';
            metaDesc = 'Compare top real estate projects in Pune & Maharashtra side-by-side: prices, floor plans, carpet areas, RERA certificates, and amenities.';
        }
        else if (pathname === '/shortlist') {
            metaTitle = 'My Shortlisted Properties | Saved Flats in Pune & Mumbai | PROPSMART REALTY';
            metaDesc = 'Review your shortlisted properties, compare direct builder pricing, and consult directly with sales advisors on WhatsApp.';
        }
        else if (pathname === '/post-property') {
            metaTitle = 'Post Your Property - Free Owner & Builder Listing | PROPSMART REALTY';
            metaDesc = 'List your residential or commercial property in Pune & Maharashtra with PROPSMART REALTY. 100% direct buyer reach with verified MahaRERA compliance.';
        }
        else if (pathname === '/about') {
            metaTitle = 'About Us - 100% Brokerage Free | PROPSMART REALTY';
            metaDesc = 'Learn about PROPSMART REALTY - Maharashtra\'s leading 100% Brokerage Free platform to buy directly from builders with authorized MahaRERA partnerships.';
        }
        else if (pathname === '/contact') {
            metaTitle = 'Contact Us - Free Site Visits & Direct Builder Consultation | PROPSMART REALTY';
            metaDesc = 'Get in touch with PROPSMART REALTY for 100% zero brokerage property advisory, verified MahaRERA documentation, and authorized builder site visits.';
        }
        else if (pathname === '/privacy-policy') {
            metaTitle = 'Privacy Policy | PROPSMART REALTY';
            metaDesc = 'Privacy Policy for PROPSMART REALTY. Learn how we handle and protect your personal information under MahaRERA and Indian IT regulations.';
        }
        else if (pathname === '/terms') {
            metaTitle = 'Terms of Service | PROPSMART REALTY';
            metaDesc = 'Terms of Service and user agreement for PROPSMART REALTY 100% zero brokerage property advisory and direct builder mandates.';
        }
        else if (pathname === '/disclaimer') {
            metaTitle = 'MahaRERA Regulatory Disclaimer | PROPSMART REALTY';
            metaDesc = 'Official MahaRERA statutory disclaimer and transparency disclosure for PROPSMART REALTY (Agent Reg: A031262401295).';
        }
        else if (pathname === '/jhamtani-gateway-of-europe-charholi') {
            canonicalUrl = `${BASE_URL}/jhamtani-gateway-of-europe-charholi`;
            metaTitle = 'Jhamtani Gateway of Europe, Charholi, Pune | 2 & 3 BHK Price, Carpet Area & Floor Plans (0% Brokerage)';
            metaDesc = 'Explore Jhamtani Gateway of Europe at Pathare Chowk, Charholi Budruk, Pune by Jhamtani Group. 8–10 acre European-themed township with 2 & 3 BHK residences starting ₹60 Lakh*, 20–40+ amenities, and 0% buyer brokerage.';
            metaKeywords = 'Jhamtani Gateway of Europe, Jhamtani Gateway of Europe Charholi, Jhamtani Gateway of Europe Pune price, 2 BHK flats in Charholi Pune, 3 BHK flats in Charholi Pune, Jhamtani Group Charholi, 0% brokerage flats Charholi';

            mdProject = {
                slug: 'jhamtani-gateway-of-europe-charholi',
                title: 'Jhamtani Gateway of Europe',
                builder: 'Jhamtani Group',
                location: 'Charholi Budruk (Pathare Chowk)',
                city: 'Pune',
                price: '₹60 Lakh* Onwards',
                rera: 'Verify on maharera.maharashtra.gov.in',
                description: metaDesc,
                configs: ['2 BHK (566–714 sq. ft.)', '3 BHK (892–1,100 sq. ft.)']
            };
            mdFaqs = [
                {
                    question: 'What configurations and carpet areas are available at Jhamtani Gateway of Europe, Charholi?',
                    answer: '2 BHK Compact (~566–570 sq. ft.), 2 BHK Large (~714 sq. ft.), 3 BHK Compact (~892–900 sq. ft.), 3 BHK Medium (~1,003 sq. ft.), and 3 BHK Large (~1,098–1,100 sq. ft.).'
                },
                {
                    question: 'What is the starting price of Jhamtani Gateway of Europe in Charholi, Pune?',
                    answer: 'Indicative launch pricing starts around ₹60 Lakh – ₹61 Lakh for 2 BHK Compact up to ₹1.17 Cr for 3 BHK Large with 0% brokerage via PROPSMART REALTY.'
                }
            ];

            edgeJsonLdList.push(
                {
                    '@context': 'https://schema.org',
                    '@type': ['ApartmentComplex', 'RealEstateListing', 'Product'],
                    name: 'Jhamtani Gateway of Europe, Charholi',
                    sku: 'jhamtani-gateway-of-europe-charholi',
                    category: 'Real Estate > Residential > Pune > Charholi',
                    brand: { '@type': 'Brand', name: 'Jhamtani Group' },
                    description: metaDesc,
                    url: canonicalUrl,
                    address: {
                        '@type': 'PostalAddress',
                        streetAddress: 'Pathare Chowk, Charholi Budruk',
                        addressLocality: 'Charholi, Pune',
                        addressRegion: 'Maharashtra',
                        postalCode: '412105',
                        addressCountry: 'IN'
                    },
                    geo: {
                        '@type': 'GeoCoordinates',
                        latitude: 18.6298,
                        longitude: 73.9045
                    },
                    offers: {
                        '@type': 'AggregateOffer',
                        priceCurrency: 'INR',
                        lowPrice: 6000000,
                        highPrice: 11700000,
                        offerCount: 5,
                        priceValidUntil: '2027-12-31',
                        availability: 'https://schema.org/InStock',
                        url: canonicalUrl
                    },
                    provider: {
                        '@type': 'RealEstateAgent',
                        '@id': `${BASE_URL}/#organization`,
                        name: 'PROPSMART REALTY',
                        url: BASE_URL,
                        license: AGENT_RERA,
                        telephone: '+91-7744009295'
                    }
                },
                {
                    '@context': 'https://schema.org',
                    '@type': 'FAQPage',
                    mainEntity: mdFaqs.map((faq) => ({
                        '@type': 'Question',
                        name: faq.question,
                        acceptedAnswer: { '@type': 'Answer', text: faq.answer }
                    }))
                },
                {
                    '@context': 'https://schema.org',
                    '@type': 'BreadcrumbList',
                    itemListElement: [
                        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
                        { '@type': 'ListItem', position: 2, name: 'Pune', item: `${BASE_URL}/properties-in-pune` },
                        { '@type': 'ListItem', position: 3, name: 'Charholi', item: `${BASE_URL}/flats-in-charholi` },
                        { '@type': 'ListItem', position: 4, name: 'Jhamtani Gateway of Europe', item: canonicalUrl }
                    ]
                }
            );

            semanticBodyHtml = `
<article class="ai-knowledge-entry" style="padding:24px;max-width:900px;margin:0 auto;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#1e293b;">
    <header>
        <span style="color:#0284c7;font-weight:bold;text-transform:uppercase;font-size:12px;letter-spacing:1px;">Direct Builder Desk • 0% Brokerage</span>
        <h1 style="font-size:28px;font-weight:900;color:#0f172a;margin:8px 0 12px;">Jhamtani Gateway of Europe, Charholi, Pune</h1>
        <p style="font-size:16px;color:#475569;margin-bottom:16px;">${metaDesc}</p>
    </header>
    <section>
        <h2>Configurations &amp; Indicative Pricing</h2>
        <ul>
            <li>2 BHK Compact (~566–570 sq. ft.): ₹60 Lakh – ₹61 Lakh*</li>
            <li>2 BHK Large (~714 sq. ft.): ₹76 Lakh*</li>
            <li>3 BHK Compact (~892–900 sq. ft.): ₹95 Lakh*</li>
            <li>3 BHK Medium (~1,003 sq. ft.): ₹1.07 Cr*</li>
            <li>3 BHK Large (~1,098–1,100 sq. ft.): ₹1.17 Cr*</li>
        </ul>
    </section>
</article>`;
        }
        else if (pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/login') {
            isNoIndex = true;
            metaTitle = 'Admin Portal | PROPSMART REALTY';
            metaDesc = 'Restricted administration portal.';
        }
        else {
            // Genuine 404 — prevent soft-404 indexing
            httpStatus = 404;
            isNoIndex = true;
            metaTitle = '404 - Page Not Found | PROPSMART REALTY';
            metaDesc = 'The requested real estate property, builder, or page could not be found on PROPSMART REALTY.';
        }
    } catch {
        // Fallback safely
    }

    const robotsValue = isNoIndex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

    headers.set('Link', '<https://propsmart.co.in/llms.txt>; rel="alternate"; type="text/markdown", <https://propsmart.co.in/sitemap.xml>; rel="sitemap"');
    headers.set('X-Robots-Tag', robotsValue);

    // 7b. Content Negotiation: serve clean Markdown when client prefers text/markdown
    if (prefersMarkdown(request.headers.get('Accept'))) {
        const markdown = renderMarkdownDocument({
            pathname,
            canonicalUrl,
            baseUrl: BASE_URL,
            agentRera: AGENT_RERA,
            metaTitle,
            metaDesc,
            httpStatus,
            project: mdProject,
            builderName: mdBuilderName,
            locationFilter: mdLocationFilter,
            cityFilter: mdCityFilter,
            faqs: mdFaqs
        });
        headers.set('content-type', 'text/markdown; charset=utf-8');
        headers.set('x-markdown-tokens', String(estimateMarkdownTokens(markdown)));
        headers.set('content-signal', isNoIndex ? 'ai-train=no, search=no, ai-input=no' : 'ai-train=yes, search=yes, ai-input=yes');

        return new Response(markdown, {
            status: httpStatus,
            statusText: httpStatus === 404 ? 'Not Found' : 'OK',
            headers
        });
    }

    // 8. HTMLRewriter Edge Streaming Transformation
    if (typeof HTMLRewriter !== 'undefined') {
        const rewriter = new HTMLRewriter()
            .on('title', {
                element(e) {
                    if (metaTitle) e.setInnerContent(metaTitle);
                }
            })
            .on('meta[name="description"]', {
                element(e) {
                    if (metaDesc) e.setAttribute('content', metaDesc);
                }
            })
            .on('meta[name="keywords"]', {
                element(e) {
                    if (metaKeywords) e.setAttribute('content', metaKeywords);
                }
            })
            .on('meta[name="robots"]', {
                element(e) {
                    e.setAttribute('content', robotsValue);
                }
            })
            .on('meta[property="og:title"]', {
                element(e) {
                    if (metaTitle) e.setAttribute('content', metaTitle);
                }
            })
            .on('meta[property="og:description"]', {
                element(e) {
                    if (metaDesc) e.setAttribute('content', metaDesc);
                }
            })
            .on('meta[property="og:image"]', {
                element(e) {
                    e.setAttribute('content', metaImage);
                }
            })
            .on('meta[property="og:url"]', {
                element(e) {
                    e.setAttribute('content', canonicalUrl);
                }
            })
            .on('meta[name="twitter:title"]', {
                element(e) {
                    if (metaTitle) e.setAttribute('content', metaTitle);
                }
            })
            .on('meta[name="twitter:description"]', {
                element(e) {
                    if (metaDesc) e.setAttribute('content', metaDesc);
                }
            })
            .on('meta[name="twitter:image"]', {
                element(e) {
                    e.setAttribute('content', metaImage);
                }
            })
            .on('link[rel="canonical"]', {
                element(e) {
                    if (isNoIndex) {
                        e.remove();
                    } else {
                        e.setAttribute('href', canonicalUrl);
                    }
                }
            });

        if (!isNoIndex && metaTitle) {
            edgeJsonLdList.push({
                "@context": "https://schema.org",
                "@type": "WebPage",
                "name": metaTitle,
                "description": metaDesc,
                "url": canonicalUrl,
                "inLanguage": "en-IN",
                "isPartOf": { "@id": `${BASE_URL}/#website` },
                "about": { "@id": `${BASE_URL}/#organization` },
                "speakable": {
                    "@type": "SpeakableSpecification",
                    "cssSelector": ["h1", ".ai-knowledge-entry p", ".ai-knowledge-entry li"]
                }
            });
            if (!semanticBodyHtml && pathname !== '/') {
                semanticBodyHtml = `
<article class="ai-knowledge-entry" style="padding:24px;max-width:900px;margin:0 auto;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#1e293b;">
    <header>
        <span style="color:#0284c7;font-weight:bold;text-transform:uppercase;font-size:12px;letter-spacing:1px;">PROPSMART REALTY • MahaRERA A031262401295 • 0% Brokerage</span>
        <h1 style="font-size:28px;font-weight:900;color:#0f172a;margin:8px 0 12px;">${metaTitle.split('|')[0].trim()}</h1>
        <p style="font-size:16px;color:#475569;margin-bottom:16px;">${metaDesc}</p>
    </header>
</article>`;
            }
        }

        if (edgeJsonLdList.length > 0 && !isNoIndex) {
            const scriptsHtml = edgeJsonLdList
                .map(json => `<script type="application/ld+json">${JSON.stringify(json)}</script>`)
                .join('\n');
            rewriter.on('head', {
                element(e) {
                    e.append(scriptsHtml, { html: true });
                }
            });
        }

        if (semanticBodyHtml) {
            rewriter.on('#root', {
                element(e) {
                    e.setInnerContent(semanticBodyHtml, { html: true });
                }
            });
        }

        return rewriter.transform(new Response(indexResponse.body, {
            status: httpStatus,
            statusText: httpStatus === 404 ? 'Not Found' : 'OK',
            headers
        }));
    }

    return new Response(indexResponse.body, {
        status: httpStatus,
        statusText: httpStatus === 404 ? 'Not Found' : 'OK',
        headers
    });
}
