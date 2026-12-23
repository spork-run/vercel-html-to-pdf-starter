import { SporkApiError, SporkClient } from '@spork-run/sdk';

export const runtime = 'nodejs';

interface PdfRequestBody {
  html?: string;
  url?: string;
  format?: 'a4' | 'letter' | 'legal' | 'tabloid' | 'a5';
  landscape?: boolean;
}

export async function POST(request: Request) {
  let body: PdfRequestBody;
  try {
    body = (await request.json()) as PdfRequestBody;
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const format = body.format ?? 'a4';
  const landscape = Boolean(body.landscape);
  const hasHtml = typeof body.html === 'string' && body.html.trim().length > 0;
  const hasUrl = typeof body.url === 'string' && /^https?:\/\//i.test(body.url.trim());

  if (hasHtml === hasUrl) {
    return Response.json({ error: 'Provide either "html" or a public "url".' }, { status: 400 });
  }

  const apiKey = process.env.SPORK_API_KEY?.trim();

  try {
    if (apiKey) {
      // Production path: zero-retention binary streaming (nothing written to storage)
      const spork = new SporkClient({ apiKey, autoIdempotencyKey: true });
      const result = await spork.htmlToPdfBinary({
        ...(hasUrl ? { url: body.url!.trim() } : { html: body.html! }),
        format,
        landscape,
        print_background: true,
        store: false,
      });

      return new Response(new Uint8Array(result.bytes), {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'inline; filename="document.pdf"',
          'Cache-Control': 'no-store',
          'X-Spork-Mode': 'authenticated-zdr',
        },
      });
    }

    // Demo fallback: Spork keyless /v1/try/pdf sandbox (10 free credits/week, no key required)
    const tryRes = await fetch('https://api.spork.run/v1/try/pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...(hasUrl ? { url: body.url!.trim() } : { html: body.html! }),
        format,
        landscape,
        print_background: true,
      }),
    });

    const data = (await tryRes.json()) as { url?: string; message?: string; error?: string };
    if (!tryRes.ok || !data.url) {
      return Response.json(
        { error: data.message || data.error || 'Sandbox PDF render failed.' },
        { status: tryRes.status || 502 }
      );
    }

    const pdfRes = await fetch(data.url);
    if (!pdfRes.ok) {
      return Response.json({ error: 'Failed to fetch rendered PDF.' }, { status: 502 });
    }

    return new Response(pdfRes.body, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline; filename="document.pdf"',
        'Cache-Control': 'no-store',
        'X-Spork-Mode': 'sandbox',
      },
    });
  } catch (err) {
    if (err instanceof SporkApiError) {
      return Response.json({ error: err.message, code: err.code }, { status: err.status || 502 });
    }
    return Response.json({ error: 'Unexpected PDF generation error.' }, { status: 500 });
  }
}
