import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';

import { CONSENT_COOKIE, GA_DENIED_REGIONS, REGION_PATH, analyticsAllowed, analyticsScript } from '../src/lib/analytics.ts';

test('analyticsAllowed: only a resolved country outside the consent-required list', () => {
  for (const c of ['US', 'JP', 'TW', 'SG', 'BR']) assert.equal(analyticsAllowed(c), true, c);
  for (const c of [...GA_DENIED_REGIONS, 'XX', 'T1', '', 'us', 'USA', undefined, null, 1]) assert.equal(analyticsAllowed(c), false, String(c));
});

test('the consent-required list holds the EEA, its GDPR territories, the UK and Switzerland', () => {
  assert.equal(new Set(GA_DENIED_REGIONS).size, GA_DENIED_REGIONS.length);
  for (const c of ['DE', 'FR', 'IS', 'LI', 'NO', 'GB', 'CH', 'GF', 'GP', 'MQ', 'RE', 'YT', 'MF', 'AX']) assert.ok((GA_DENIED_REGIONS as readonly string[]).includes(c), c);
  assert.equal(GA_DENIED_REGIONS.length, 39);
});

test('the inline script skips local and preview hosts, then sends and loads nothing unless the region answer allows it', () => {
  const s = analyticsScript();
  assert.ok(s.indexOf('pages\\.dev') < s.indexOf(`fetch('${REGION_PATH}'`));
  const gate = s.indexOf('d.analytics!==true)return;');
  assert.ok(gate > 0);
  for (const later of ['window.dataLayer', "gtag('js'", "gtag('config'", 'googletagmanager.com']) assert.ok(s.indexOf(later) > gate, later);
  assert.ok(!s.includes("analytics_storage:'denied'"), 'no cookieless consent-mode pings');
});

test('a visitor who declined on apertis.ai is never asked about and never loaded', () => {
  const asked = (cookie: string) => {
    let calls = 0;
    const fetch = () => { calls++; return { then: () => ({ then: () => ({ catch: () => {} }) }) }; };
    vm.runInNewContext(analyticsScript(), { location: { hostname: 'docs.apertis.ai' }, document: { cookie }, fetch, window: {} });
    return calls;
  };
  assert.equal(asked(''), 1);
  assert.equal(asked(`${CONSENT_COOKIE}=granted`), 1);
  assert.equal(asked(`x${CONSENT_COOKIE}=denied`), 1);
  assert.equal(asked(`${CONSENT_COOKIE}=denied`), 0);
  assert.equal(asked(`_ga=1; ${CONSENT_COOKIE}=denied; x=1`), 0);
});
