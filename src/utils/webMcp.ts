export interface WebMcpToolDefinition {
    name: string;
    description: string;
    inputSchema: Record<string, unknown>;
    annotations?: {
        readOnlyHint?: boolean;
    };
    execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}

export interface WebMcpModelContext {
    registerTool: (
        tool: WebMcpToolDefinition,
        options?: { signal?: AbortSignal }
    ) => Promise<void> | void;
}

function getModelContext(): WebMcpModelContext | undefined {
    const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { modelContext?: WebMcpModelContext }) : undefined;
    const doc = typeof document !== 'undefined' ? (document as Document & { modelContext?: WebMcpModelContext }) : undefined;
    const mc = nav?.modelContext || doc?.modelContext;
    if (mc && typeof mc.registerTool === 'function') {
        return mc;
    }
    return undefined;
}

export function buildWebMcpTools(): WebMcpToolDefinition[] {
    return [
        {
            name: 'search_properties',
            description:
                'Search MahaRERA-verified residential and commercial properties in Pune, Mumbai, Thane, and Maharashtra with 0% buyer brokerage.',
            inputSchema: {
                type: 'object',
                properties: {
                    query: {
                        type: 'string',
                        description: 'Natural language search query, locality, builder, or project name (e.g. "3 BHK in Hinjewadi").'
                    },
                    city: {
                        type: 'string',
                        description: 'Optional city filter (e.g. "Pune", "Mumbai", "Thane").'
                    }
                },
                required: ['query']
            },
            annotations: { readOnlyHint: true },
            execute: async (args) => {
                const query = String(args?.query || '').trim();
                const city = String(args?.city || '').trim();
                const searchParams = new URLSearchParams();
                if (query) searchParams.set('q', query);
                if (city) searchParams.set('city', city);

                const res = await fetch(`/api/ai/search?${searchParams.toString()}`);
                if (!res.ok) {
                    const fallback = await fetch('/api/projects');
                    return fallback.json();
                }
                return res.json();
            }
        },
        {
            name: 'get_project_details',
            description:
                'Retrieve verified project details, starting price, MahaRERA registration number, configurations, and builder info by project slug.',
            inputSchema: {
                type: 'object',
                properties: {
                    slug: {
                        type: 'string',
                        description: 'Canonical project slug (e.g. "godrej-elanor", "nanded-city-harmony").'
                    }
                },
                required: ['slug']
            },
            annotations: { readOnlyHint: true },
            execute: async (args) => {
                const slug = String(args?.slug || '').trim().toLowerCase();
                if (!slug) {
                    return { error: 'Project slug is required' };
                }
                const res = await fetch(`/api/projects/${encodeURIComponent(slug)}`);
                return res.json();
            }
        },
        {
            name: 'list_builders',
            description:
                'List accredited real estate builders and developers in Pune, Mumbai, and Maharashtra with MahaRERA-verified projects.',
            inputSchema: {
                type: 'object',
                properties: {}
            },
            annotations: { readOnlyHint: true },
            execute: async () => {
                const res = await fetch('/api/builders');
                return res.json();
            }
        },
        {
            name: 'navigate_to_page',
            description:
                'Navigate to a Propsmart Realty page such as /directory, /search, /verify-rera, /project/:slug, /flats-in-:locality, /about, or /contact.',
            inputSchema: {
                type: 'object',
                properties: {
                    path: {
                        type: 'string',
                        description: 'Relative path on propsmart.co.in (e.g. "/directory", "/verify-rera", "/project/godrej-elanor").'
                    }
                },
                required: ['path']
            },
            execute: async (args) => {
                const rawPath = String(args?.path || '/').trim();
                const path = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
                if (typeof window !== 'undefined' && window.location) {
                    window.location.assign(path);
                }
                return { navigatedTo: path };
            }
        }
    ];
}

/**
 * Registers Propsmart Realty's WebMCP tools with the browser's `modelContext`
 * on page load and binds their lifecycle to an `AbortController`.
 */
export function registerWebMcpTools(): () => void {
    const modelContext = getModelContext();
    if (!modelContext) {
        return () => {};
    }

    const controller = new AbortController();
    const tools = buildWebMcpTools();

    for (const tool of tools) {
        try {
            Promise.resolve(modelContext.registerTool(tool, { signal: controller.signal })).catch(() => {
                // Ignore registration rejections in unsupported contexts
            });
        } catch {
            // Ignore synchronous registration errors
        }
    }

    const cleanup = () => controller.abort();
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('pagehide', cleanup, { once: true });
    }

    return cleanup;
}
