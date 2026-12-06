// Google Analytics 4 for docs.apertis.ai: the same two measurement IDs as apertis.ai
// (stima-api web/next/app/_components/analytics/analyticsBootstrap.ts GA_MEASUREMENT_IDS), loaded async.
// Privacy posture mirrors apertis.ai: Consent Mode v2 defaults, ad personalisation always denied, no Google
// signals. This site has no consent banner, so the default is region-scoped: denied for the EEA, the United
// Kingdom and Switzerland (gtag `region`, ISO 3166-1 alpha-2), granted elsewhere. Cross-domain: the linker
// joins apertis.ai and docs.apertis.ai.
// Pure and build-time only: BaseLayout writes `analyticsScript()` into one inline <script> in <head>.

export const GA_MEASUREMENT_IDS = ['G-MSN3C1QEC5', 'G-NCSCEBNZMP'] as const;

/** EEA member states (EU 27 + Iceland, Liechtenstein, Norway), the United Kingdom and Switzerland. */
export const GA_DENIED_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'GB', 'CH',
] as const;

export const GA_LINKER_DOMAINS = ['apertis.ai', 'docs.apertis.ai'] as const;

/** Local and preview hosts never report: they would pollute the production property. */
const NOT_PRODUCTION = String.raw`h==='localhost'||h==='127.0.0.1'||h==='[::1]'||/\.pages\.dev$/.test(h)`;

export function analyticsScript(): string {
  const configs = GA_MEASUREMENT_IDS.map((id) => `gtag('config','${id}',{allow_google_signals:false,allow_ad_personalization_signals:false,linker:{domains:${JSON.stringify(GA_LINKER_DOMAINS)}}});`).join('');
  return [
    `(function(){var h=String(location.hostname||'').toLowerCase();if(${NOT_PRODUCTION})return;`,
    `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;`,
    `gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',region:${JSON.stringify(GA_DENIED_REGIONS)}});`,
    `gtag('consent','default',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted',ad_personalization:'denied'});`,
    `gtag('js',new Date());`,
    configs,
    `var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_IDS[0]}';document.head.appendChild(s)})();`,
  ].join('');
}
