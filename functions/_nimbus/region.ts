/// <reference types="@cloudflare/workers-types" />

// GET /_nimbus/region: whether this visitor may be counted by GA4 (site-nimbus/src/lib/analytics.ts). The
// decision is made here from Cloudflare's resolved country, so the page never loads gtag.js for a visitor in
// the consent-required list or with an unknown country. Per visitor, so never cached.
import { analyticsAllowed } from '../../site-nimbus/src/lib/analytics.ts'

export const onRequestGet: PagesFunction = async ({ request }) =>
  Response.json({ analytics: analyticsAllowed(request.cf?.country) }, { headers: { 'cache-control': 'private, no-store' } })
