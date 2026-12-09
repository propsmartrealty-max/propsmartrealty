/**
 * Canonical URL and Slug Normalization Utilities
 * Single source of truth for canonical domain (https://propsmart.co.in) and slug aliases.
 */

export const CANONICAL_ORIGIN = 'https://propsmart.co.in';

export const LOCALITY_CANONICAL_ALIASES: Record<string, string> = {
    'keshav-nagar': 'keshavnagar',
    'bund-garden-road': 'bund-garden',
    'nibm-road': 'nibm',
    'manpada': 'manpada-thane',
    'magarpatta': 'magarpatta-city',
    'hinjawadi': 'hinjewadi',
    'hinjewadi-phase-1': 'hinjewadi',
    'hinjewadi-phase-2': 'hinjewadi',
    'hinjewadi-phase-3': 'hinjewadi',
    'baner-annex': 'baner',
    'sb-road': 'senapati-bapat-road',
    'charoli': 'charholi',
    'shivajinagar': 'shivaji-nagar',
    'model-colony': 'shivaji-nagar',
    'manjari': 'manjri',
    'kolshet': 'kolshet-road',
    'pokhran': 'pokhran-road',
    'ghodbunder': 'ghodbunder-road',
    'borivali': 'borivali-east',
    'goregaon': 'goregaon-east',
    'kandivali': 'kandivali-east',
    'mulund': 'mulund-west',
    'kanjurmarg-east': 'kanjurmarg',
    'bandra': 'bandra-west',
    'bkc': 'bandra-east',
    'vikhroli': 'vikhroli-east',
};

export const BUILDER_CANONICAL_ALIASES: Record<string, string> = {
    'kasturi-developers': 'kasturi-housing',
    'vilas-javdekar-developer': 'vilas-javdekar-developers',
    'pride-group': 'pride-purple-group',
    'runwal-realty': 'runwal-group',
    'hiranandani-communities': 'hiranandani-group',
};

export function slugifySegment(raw: string): string {
    return (raw || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export function resolveCanonicalLocalitySlug(raw: string): string {
    const slug = slugifySegment(raw);
    return LOCALITY_CANONICAL_ALIASES[slug] || slug;
}

export function resolveCanonicalBuilderSlug(raw: string): string {
    const slug = slugifySegment(raw);
    return BUILDER_CANONICAL_ALIASES[slug] || slug;
}

/**
 * Normalizes any path or URL onto https://propsmart.co.in with no trailing slash (except '/').
 */
export function buildCanonicalUrl(pathOrUrl?: string): string {
    if (!pathOrUrl) {
        if (typeof window !== 'undefined' && window.location?.pathname) {
            const p = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
            return `${CANONICAL_ORIGIN}${p}`;
        }
        return `${CANONICAL_ORIGIN}/`;
    }

    let path = pathOrUrl.trim();
    if (/^https?:\/\//i.test(path)) {
        try {
            const parsed = new URL(path);
            path = `${parsed.pathname}${parsed.search}`;
        } catch {
            // Keep as-is
        }
    }

    const qIdx = path.indexOf('?');
    let pathname = qIdx >= 0 ? path.slice(0, qIdx) : path;
    const search = qIdx >= 0 ? path.slice(qIdx) : '';

    if (!pathname.startsWith('/')) {
        pathname = `/${pathname}`;
    }
    pathname = pathname.toLowerCase().replace(/\/+$/, '') || '/';

    return `${CANONICAL_ORIGIN}${pathname}${search}`;
}
