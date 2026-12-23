'use client';

import { useState } from 'react';

const SAMPLE_HTML = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @page { size: A4; margin: 18mm; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #141413; margin: 0; font-size: 13px; line-height: 1.5; }
  .hd { display: flex; justify-content: space-between; border-bottom: 2px solid #141413; padding-bottom: 14px; margin-bottom: 22px; }
  h1 { margin: 0; font-size: 22px; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; }
  th { text-align: left; font-size: 11px; text-transform: uppercase; color: #555; border-bottom: 1px solid #ddd; padding: 8px 4px; }
  td { padding: 10px 4px; border-bottom: 1px solid #eee; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .tot { margin-top: 16px; text-align: right; font-size: 16px; font-weight: 700; }
</style>
</head>
<body>
  <div class="hd">
    <div><h1>Acme Studio</h1><div>Invoice #1042</div></div>
    <div style="text-align:right">Issued: Dec 23, 2026<br/>Due: Jan 22, 2027</div>
  </div>
  <table>
    <thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Total</th></tr></thead>
    <tbody>
      <tr><td>Next.js PDF Pipeline (Zero Puppeteer)</td><td class="num">1</td><td class="num">$1,200.00</td></tr>
      <tr><td>Automated Screenshot QA</td><td class="num">1</td><td class="num">$650.00</td></tr>
    </tbody>
  </table>
  <div class="tot">Total Due: $1,850.00</div>
</body>
</html>`;

export default function HomePage() {
  const [html, setHtml] = useState(SAMPLE_HTML);
  const [format, setFormat] = useState<'a4' | 'letter'>('a4');
  const [loading, setLoading] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [mode, setMode] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  async function generatePdf() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html, format }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      setMode(res.headers.get('x-spork-mode') ?? '');
      const blob = await res.blob();
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
      setPdfUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'PDF generation failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 1080, margin: '0 auto', padding: '40px 20px', fontFamily: 'system-ui, sans-serif' }}>
      <p style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#555' }}>
        Next.js + Spork HTML-to-PDF Starter
      </p>
      <h1 style={{ fontSize: 34, margin: '8px 0 10px', letterSpacing: '-0.02em' }}>
        Generate Chromium PDFs on Vercel without Puppeteer.
      </h1>
      <p style={{ color: '#444', marginBottom: 24, maxWidth: 680, lineHeight: 1.55 }}>
        Zero 250 MB serverless bundle limits and zero headless Chrome cold starts. Powered by{' '}
        <a href="https://spork.run/tools/html-to-pdf-api" style={{ color: '#141413' }}>
          Spork&apos;s HTML-to-PDF API
        </a>{' '}
        via <code>@spork-run/sdk</code> (streams raw PDF bytes with <code>store: false</code>).
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <label htmlFor="html-input" style={{ fontWeight: 600, fontSize: 14 }}>HTML / CSS Template</label>
            <select
              aria-label="Paper format"
              value={format}
              onChange={(e) => setFormat(e.target.value as 'a4' | 'letter')}
              style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #ccc' }}
            >
              <option value="a4">A4</option>
              <option value="letter">US Letter</option>
            </select>
          </div>
          <textarea
            id="html-input"
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            rows={18}
            spellCheck={false}
            style={{
              width: '100%',
              fontFamily: 'ui-monospace, SFMono-Regular, monospace',
              fontSize: 12.5,
              padding: 12,
              borderRadius: 10,
              border: '1px solid #d4d4d0',
              background: '#faf9f6',
              boxSizing: 'border-box',
            }}
          />
          <div style={{ marginTop: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
            <button
              type="button"
              onClick={generatePdf}
              disabled={loading}
              style={{
                padding: '10px 18px',
                borderRadius: 8,
                border: 0,
                background: '#141413',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {loading ? 'Rendering PDF…' : 'Generate PDF'}
            </button>
            {pdfUrl && (
              <a
                href={pdfUrl}
                download="invoice.pdf"
                style={{ padding: '9px 14px', borderRadius: 8, border: '1px solid #141413', color: '#141413', textDecoration: 'none', fontWeight: 600, fontSize: 14 }}
              >
                Download PDF
              </a>
            )}
            {mode && <span style={{ fontSize: 12, color: '#666' }}>Mode: {mode}</span>}
          </div>
          {error && <p style={{ color: '#b91c1c', marginTop: 10, fontSize: 13 }}>{error}</p>}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>Rendered PDF Preview</div>
          {pdfUrl ? (
            <iframe
              src={pdfUrl}
              title="Generated PDF preview"
              style={{ width: '100%', flex: 1, minHeight: 420, border: '1px solid #d4d4d0', borderRadius: 10 }}
            />
          ) : (
            <div
              style={{
                flex: 1,
                minHeight: 420,
                border: '1px dashed #c8c6c0',
                borderRadius: 10,
                background: '#faf9f6',
                display: 'grid',
                placeItems: 'center',
                color: '#666',
                fontSize: 14,
                padding: 24,
                textAlign: 'center',
              }}
            >
              Click &ldquo;Generate PDF&rdquo; to render the HTML template via /api/pdf.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
