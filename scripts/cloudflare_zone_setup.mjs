#!/usr/bin/env node
/**
 * Programmatic Cloudflare Zone, Bot Whitelisting, WWW Redirect & Cache Setup
 * Usage:
 *   CLOUDFLARE_API_TOKEN=<token> node scripts/cloudflare_zone_setup.mjs
 * Optional:
 *   CLOUDFLARE_ZONE_ID=<zone_id> (auto-discovered for propsmart.co.in if omitted)
 */

const DOMAIN = 'propsmart.co.in';
const WWW_DOMAIN = 'www.propsmart.co.in';
const CF_API = 'https://api.cloudflare.com/client/v4';

const TOKEN = process.env.CLOUDFLARE_API_TOKEN || process.env.CF_API_TOKEN;
if (!TOKEN) {
    console.error('❌ Missing CLOUDFLARE_API_TOKEN environment variable.');
    console.error('   Create a Cloudflare API Token with Zone:Edit, Firewall Services:Edit, Dynamic Redirects:Edit, Cache Purge:Purge.');
    process.exit(1);
}

async function cfRequest(method, path, body) {
    const res = await fetch(`${CF_API}${path}`, {
        method,
        headers: {
            Authorization: `Bearer ${TOKEN}`,
            'Content-Type': 'application/json'
        },
        body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json();
    if (!data.success) {
        throw new Error(`Cloudflare API ${method} ${path} failed: ${JSON.stringify(data.errors)}`);
    }
    return data.result;
}

async function getZoneId() {
    if (process.env.CLOUDFLARE_ZONE_ID) return process.env.CLOUDFLARE_ZONE_ID;
    const zones = await cfRequest('GET', `/zones?name=${DOMAIN}`);
    if (!zones || zones.length === 0) {
        throw new Error(`Zone ${DOMAIN} not found under this Cloudflare API token.`);
    }
    return zones[0].id;
}

async function upsertRulesetRule(zoneId, phase, ruleDescription, newRule) {
    let ruleset = null;
    try {
        ruleset = await cfRequest('GET', `/zones/${zoneId}/rulesets/phases/${phase}/entrypoint`);
    } catch {
        ruleset = null;
    }

    const existingRules = (ruleset?.rules || []).filter(r => r.description !== ruleDescription);
    const updatedRules = [newRule, ...existingRules];

    return cfRequest('PUT', `/zones/${zoneId}/rulesets/phases/${phase}/entrypoint`, {
        rules: updatedRules
    });
}

async function main() {
    const zoneId = await getZoneId();
    console.log(`✅ Found Cloudflare Zone for ${DOMAIN}: ${zoneId}`);

    // 1. Harden SSL/TLS, HTTPS & Crawler Hints
    const settings = [
        ['ssl', 'strict'],
        ['always_use_https', 'on'],
        ['automatic_https_rewrites', 'on'],
        ['min_tls_version', '1.2'],
        ['crawlhints', 'on'],
        ['browser_check', 'off']
    ];
    for (const [id, value] of settings) {
        await cfRequest('PATCH', `/zones/${zoneId}/settings/${id}`, { value });
        console.log(`   ✔ Setting ${id} = ${value}`);
    }

    // 2. Enforce HSTS at Zone level
    await cfRequest('PATCH', `/zones/${zoneId}/settings/security_header`, {
        value: {
            strict_transport_security: {
                enabled: true,
                max_age: 31536000,
                include_subdomains: true,
                preload: true,
                nosniff: true
            }
        }
    });
    console.log('   ✔ HSTS security_header enabled');

    // 3. Zone-level 301 Redirect: www.propsmart.co.in -> https://propsmart.co.in
    await upsertRulesetRule(
        zoneId,
        'http_request_dynamic_redirect',
        'Canonical 301 Redirect: www to apex propsmart.co.in',
        {
            description: 'Canonical 301 Redirect: www to apex propsmart.co.in',
            enabled: true,
            expression: `(http.host eq "${WWW_DOMAIN}")`,
            action: 'redirect',
            action_parameters: {
                from_value: {
                    status_code: 301,
                    target_url: {
                        expression: `concat("https://${DOMAIN}", http.request.uri.path)`
                    },
                    preserve_query_string: true
                }
            }
        }
    );
    console.log('   ✔ Zone 301 Redirect Rule active: www.propsmart.co.in -> propsmart.co.in');

    // 4. Bot Whitelisting WAF Skip Rule (Search Engines, AI/LLM Crawlers & Social Preview Bots)
    const botAgents = [
        'Googlebot', 'Google-Extended', 'GoogleOther', 'Google-InspectionTool',
        'Bingbot', 'bingpreview', 'Applebot', 'DuckDuckBot', 'YandexBot', 'Baiduspider',
        'OAI-SearchBot', 'GPTBot', 'ChatGPT-User',
        'ClaudeBot', 'Claude-Web', 'anthropic-ai', 'Claude-SearchBot',
        'PerplexityBot', 'Perplexity-User',
        'Meta-ExternalAgent', 'FacebookBot', 'facebookexternalhit',
        'Twitterbot', 'LinkedInBot', 'WhatsApp', 'TelegramBot', 'cohere-ai', 'Amazonbot'
    ];
    const uaExpr = botAgents.map(ua => `http.user_agent contains "${ua}"`).join(' or ');

    await upsertRulesetRule(
        zoneId,
        'http_request_firewall_custom',
        'Allow Verified Search, AI & Social Crawlers',
        {
            description: 'Allow Verified Search, AI & Social Crawlers',
            enabled: true,
            expression: `(cf.client.bot) or (${uaExpr})`,
            action: 'skip',
            action_parameters: {
                ruleset: 'current',
                phases: [
                    'http_ratelimit',
                    'http_request_sbfm',
                    'http_request_firewall_managed'
                ],
                products: ['bic', 'hot', 'rateLimit', 'securityLevel', 'uaBlock', 'waf', 'zoneLockdown']
            }
        }
    );
    console.log('   ✔ WAF Bot Whitelist Skip Rule active for Search, AI & Social crawlers');

    // 5. Purge Zone Cache (clears stale robots.txt / sitemaps / edge caches)
    await cfRequest('POST', `/zones/${zoneId}/purge_cache`, { purge_everything: true });
    console.log('   ✔ Purged entire Cloudflare Zone cache');

    console.log('🎉 Cloudflare Zone configuration complete!');
}

main().catch((err) => {
    console.error('❌ Cloudflare setup failed:', err.message);
    process.exit(1);
});
