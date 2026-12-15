import { EDGE_PROJECTS } from './edgeSeoData';

export interface MarkdownProjectSummary {
    slug: string;
    title: string;
    builder?: string;
    location: string;
    city: string;
    price: string;
    rera: string;
    description: string;
    configs: string[];
}

export interface MarkdownFaqItem {
    question: string;
    answer: string;
}

export interface MarkdownRenderOptions {
    pathname: string;
    canonicalUrl: string;
    baseUrl: string;
    agentRera: string;
    metaTitle: string;
    metaDesc: string;
    httpStatus: number;
    project?: MarkdownProjectSummary;
    builderName?: string;
    locationFilter?: string;
    cityFilter?: string;
    faqs?: MarkdownFaqItem[];
}

interface MediaRange {
    type: string;
    subtype: string;
    q: number;
}

function parseMediaRanges(acceptHeader: string): MediaRange[] {
    return acceptHeader
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => {
            const segments = part.split(';').map((s) => s.trim());
            const [rawType = '', rawSubtype = ''] = segments[0].toLowerCase().split('/');
            let q = 1;
            for (let i = 1; i < segments.length; i++) {
                const match = segments[i].match(/^q\s*=\s*([0-9]+(?:\.[0-9]+)?)$/i);
                if (match) {
                    const parsed = parseFloat(match[1]);
                    if (!Number.isNaN(parsed)) {
                        q = Math.min(1, Math.max(0, parsed));
                    }
                    break;
                }
            }
            return { type: rawType, subtype: rawSubtype, q };
        })
        .filter((r) => r.type && r.subtype);
}

/**
 * Determines whether the client prefers `text/markdown` over `text/html`
 * based on RFC 9110 HTTP `Accept` header content negotiation.
 */
export function prefersMarkdown(acceptHeader: string | null): boolean {
    if (!acceptHeader) return false;
    const ranges = parseMediaRanges(acceptHeader);
    if (ranges.length === 0) return false;

    let exactMarkdown: number | null = null;
    let exactHtml: number | null = null;
    let textWildcard: number | null = null;

    for (const r of ranges) {
        if (r.type === 'text' && r.subtype === 'markdown') {
            exactMarkdown = exactMarkdown === null ? r.q : Math.max(exactMarkdown, r.q);
        } else if (r.type === 'text' && r.subtype === 'html') {
            exactHtml = exactHtml === null ? r.q : Math.max(exactHtml, r.q);
        } else if (r.type === 'text' && r.subtype === '*') {
            textWildcard = textWildcard === null ? r.q : Math.max(textWildcard, r.q);
        }
    }

    if (exactMarkdown !== null) {
        if (exactMarkdown === 0) return false;
        return exactMarkdown > (exactHtml ?? 0);
    }

    if (textWildcard !== null && textWildcard > 0) {
        return exactHtml === null || textWildcard > exactHtml;
    }

    return false;
}

/**
 * Ensures `Accept` is included in the `Vary` response header so caches
 * key HTML and Markdown variants separately.
 */
export function appendVaryAccept(headers: Headers): void {
    const existing = headers.get('Vary');
    if (!existing) {
        headers.set('Vary', 'Accept');
        return;
    }
    const tokens = existing
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    if (!tokens.some((t) => t.toLowerCase() === 'accept')) {
        tokens.push('Accept');
        headers.set('Vary', tokens.join(', '));
    }
}

export function estimateMarkdownTokens(markdown: string): number {
    return Math.max(1, Math.ceil(markdown.length / 4));
}

function escapeYamlString(value: string): string {
    return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ').trim();
}

function findMatchingProjects(opts: {
    builderName?: string;
    locationFilter?: string;
    cityFilter?: string;
    limit?: number;
}): Array<{ slug: string; title: string; location: string; city: string; price: string; rera: string; configs: string[] }> {
    const limit = opts.limit ?? 15;
    const results: Array<{ slug: string; title: string; location: string; city: string; price: string; rera: string; configs: string[] }> = [];
    const builderNeedle = opts.builderName?.toLowerCase().trim();
    const locNeedle = opts.locationFilter?.toLowerCase().trim();
    const cityNeedle = opts.cityFilter?.toLowerCase().trim();

    for (const [slug, raw] of Object.entries(EDGE_PROJECTS as Record<string, any>)) {
        if (builderNeedle && !(raw.b || '').toLowerCase().includes(builderNeedle)) {
            continue;
        }
        if (locNeedle && !(raw.l || '').toLowerCase().includes(locNeedle)) {
            continue;
        }
        if (cityNeedle && !(raw.c || '').toLowerCase().includes(cityNeedle)) {
            continue;
        }
        results.push({
            slug,
            title: raw.t,
            location: raw.l,
            city: raw.c,
            price: raw.p,
            rera: raw.r,
            configs: Array.isArray(raw.cf) ? raw.cf : []
        });
        if (results.length >= limit) break;
    }
    return results;
}

export function renderMarkdownDocument(opts: MarkdownRenderOptions): string {
    const title = (opts.metaTitle || 'PROPSMART REALTY').split('|')[0].trim();
    const lines: string[] = [
        '---',
        `title: "${escapeYamlString(opts.metaTitle || title)}"`,
        `description: "${escapeYamlString(opts.metaDesc)}"`,
        `url: "${escapeYamlString(opts.canonicalUrl)}"`,
        '---',
        ''
    ];

    if (opts.httpStatus === 404) {
        lines.push(`# ${title}`, '', opts.metaDesc, '', `- Home: ${opts.baseUrl}/`, `- Directory: ${opts.baseUrl}/directory`);
        return lines.join('\n') + '\n';
    }

    if (opts.pathname === '/' || opts.pathname === '') {
        lines.push(
            '# Buy Directly With Builder. 100% Brokerage Free.',
            '',
            'Zero buyer commission. Direct developer inventory, official builder pricing, and sanctioned payment plans across Pune and Mumbai MahaRERA registered townships and luxury projects.',
            '',
            '## Platform Highlights',
            '',
            `- **Authorized MahaRERA Partner:** ${opts.agentRera}`,
            '- **Brokerage:** 0% buyer commission (direct developer mandate)',
            '- **Contact:** +91-7744009295',
            '',
            '## Key Resources',
            '',
            `- [Property Directory](${opts.baseUrl}/directory)`,
            `- [Search Properties](${opts.baseUrl}/search)`,
            `- [MahaRERA Verification Desk](${opts.baseUrl}/verify-rera)`,
            `- [About Propsmart Realty](${opts.baseUrl}/about)`,
            `- [Contact & Site Visits](${opts.baseUrl}/contact)`,
            `- [LLMs Index](${opts.baseUrl}/llms.txt)`
        );
        return lines.join('\n') + '\n';
    }

    if (opts.project) {
        const p = opts.project;
        lines.push(
            `# ${p.title} by ${p.builder || 'Developer Partner'} in ${p.location}, ${p.city}`,
            '',
            p.description || opts.metaDesc,
            '',
            '## Key Regulatory & Turnkey Details',
            '',
            `- **Official MahaRERA Number:** ${p.rera} (Verified)`,
            `- **Turnkey Starting Price:** ${p.price} (0% brokerage)`,
            `- **Typologies & Configurations:** ${p.configs.length > 0 ? p.configs.join(', ') : 'Luxury Residences'}`,
            `- **Micro-Market Corridor:** ${p.location}, ${p.city}, Maharashtra`,
            `- **Authorized Advisory Partner:** PROPSMART REALTY (MahaRERA: ${opts.agentRera})`,
            `- **Canonical URL:** ${opts.canonicalUrl}`
        );

        if (opts.faqs && opts.faqs.length > 0) {
            lines.push('', '## Frequently Asked Questions');
            for (const faq of opts.faqs) {
                lines.push('', `### ${faq.question}`, '', faq.answer);
            }
        }

        return lines.join('\n') + '\n';
    }

    lines.push(`# ${title}`, '', opts.metaDesc);

    if (opts.builderName || opts.locationFilter || opts.cityFilter) {
        const matches = findMatchingProjects({
            builderName: opts.builderName,
            locationFilter: opts.locationFilter,
            cityFilter: opts.cityFilter,
            limit: 15
        });

        if (matches.length > 0) {
            lines.push('', '## Verified Projects', '');
            for (const m of matches) {
                const cfg = m.configs.length > 0 ? ` (${m.configs.join(', ')})` : '';
                lines.push(
                    `- **[${m.title}](${opts.baseUrl}/project/${m.slug})**${cfg} — ${m.location}, ${m.city} | Starting ${m.price} | MahaRERA: ${m.rera}`
                );
            }
        }
    }

    lines.push(
        '',
        '---',
        `Authorized MahaRERA Partner: ${opts.agentRera} | 0% Brokerage | [Directory](${opts.baseUrl}/directory) | [Verify RERA](${opts.baseUrl}/verify-rera)`
    );

    return lines.join('\n') + '\n';
}
