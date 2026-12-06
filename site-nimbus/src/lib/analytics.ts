// Google Analytics 4 for docs.apertis.ai: the same two measurement IDs as apertis.ai
// (stima-api web/next/app/_components/analytics/analyticsBootstrap.ts GA_MEASUREMENT_IDS), loaded async.
// This site has no consent banner, so nothing loads and nothing is sent until GET /_nimbus/region
// (functions/_nimbus/region.ts) says the visitor's country is known and outside the consent-required list:
// the EEA, its GDPR territories, the United Kingdom and Switzerland. An unknown country loads nothing, as on
// apertis.ai. A visitor who declined analytics on apertis.ai carries the shared `.apertis.ai` cookie
// CONSENT_COOKIE=denied, and then nothing is fetched or loaded either. When it loads: ad personalisation denied, no Google signals, and the linker joins apertis.ai and
// docs.apertis.ai. Pure and build-time only: BaseLayout writes `analyticsScript()` into one inline <script>.

export const GA_MEASUREMENT_IDS = ['G-MSN3C1QEC5', 'G-NCSCEBNZMP'] as const;

/** EEA member states (EU 27 + Iceland, Liechtenstein, Norway), EU territories with their own ISO code, the United Kingdom and Switzerland. */
export const GA_DENIED_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'GB', 'CH',
  'GF', 'GP', 'MQ', 'RE', 'YT', 'MF', 'AX',
] as const;

export const GA_LINKER_DOMAINS = ['apertis.ai', 'docs.apertis.ai'] as const;

export const REGION_PATH = '/_nimbus/region';

/** Written by apertis.ai on the parent domain when the visitor answers its consent banner. */
export const CONSENT_COOKIE = 'apertis_analytics_consent';

/** True only for a two-letter country Cloudflare resolved (not XX, unknown, or T1, Tor) outside GA_DENIED_REGIONS. */
export function analyticsAllowed(country: unknown): boolean {
  if (typeof country !== 'string' || !/^[A-Z]{2}$/.test(country)) return false;
  if (country === 'XX' || country === 'T1') return false;
  return !(GA_DENIED_REGIONS as readonly string[]).includes(country);
}

/** Local and preview hosts never report: they would pollute the production property. */
const NOT_PRODUCTION = String.raw`h==='localhost'||h==='127.0.0.1'||h==='[::1]'||/\.pages\.dev$/.test(h)`;

export function analyticsScript(): string {
  const configs = GA_MEASUREMENT_IDS.map((id) => `gtag('config','${id}',{allow_google_signals:false,allow_ad_personalization_signals:false,linker:{domains:${JSON.stringify(GA_LINKER_DOMAINS)}}});`).join('');
  return [
    `(function(){var h=String(location.hostname||'').toLowerCase();if(${NOT_PRODUCTION})return;if(/(?:^|; )${CONSENT_COOKIE}=denied(?:;|$)/.test(document.cookie))return;`,
    `fetch('${REGION_PATH}',{credentials:'omit'}).then(function(r){return r.ok?r.json():null}).then(function(d){if(!d||d.analytics!==true)return;`,
    `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;`,
    `gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});`,
    `gtag('js',new Date());`,
    configs,
    `var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_IDS[0]}';document.head.appendChild(s)}).catch(function(){})})();`,
  ].join('');
}
