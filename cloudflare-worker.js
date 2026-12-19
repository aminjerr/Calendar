/* OPTIONAL Cloudflare Worker proxy for JAKIM e-Solat.
   Only needed if your hosting origin is blocked by CORS when calling
   e-solat.gov.my directly from the browser. It forwards ONLY to the official
   JAKIM endpoint with a fixed zone/period allowlist — no credentials involved.
   Deploy (free tier is sufficient), then set KM_PRAYER_PROXY in js/prayer.js
   to e.g. 'https://kalendar-solat.<your-subdomain>.workers.dev/?url=' */
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const zone = (url.searchParams.get('zone') || '').toUpperCase();
    const start = url.searchParams.get('datestart') || '';
    const end = url.searchParams.get('dateend') || '';
    if (!/^[A-Z]{3}\d{2}$/.test(zone) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) {
      return new Response(JSON.stringify({ status: 'ERROR', message: 'Bad parameters' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
    const target = 'https://www.e-solat.gov.my/index.php?r=esolatApi/TakwimSolat' +
      `&period=duration&zone=${zone}`;
    const upstream = await fetch(target, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `datestart=${start}&dateend=${end}`,
    });
    const body = await upstream.text();
    return new Response(body, {
      status: upstream.status,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  },
};
