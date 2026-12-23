# Next.js HTML to PDF Starter (Zero Puppeteer)

Generate print-ready Chromium PDFs (invoices, receipts, reports) from a Next.js App Router Route Handler on Vercel—without bundling Puppeteer, hitting the 250 MB serverless function limit, or fighting headless Chrome cold starts.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fspork-run%2Fvercel-html-to-pdf-starter&env=SPORK_API_KEY&envDescription=Optional%20Spork%20API%20key%20(1,000%20free%20trial%20credits)%20for%20zero-retention%20binary%20PDFs.&envLink=https%3A%2F%2Fspork.run%2Fapp%2Fkeys)

**Live demo:** [vercel-html-to-pdf-starter.vercel.app](https://vercel-html-to-pdf-starter.vercel.app) *(runs keyless in Spork's `/v1/try/pdf` sandbox)*

## How It Works

- **`src/app/api/pdf/route.ts`** calls [`@spork-run/sdk`](https://www.npmjs.com/package/@spork-run/sdk) (`spork.htmlToPdfBinary()`) with `store: false` so raw PDF bytes stream directly back without touching disk.
- **Works immediately with zero config:** If `SPORK_API_KEY` is omitted, the route falls back to Spork's keyless `/v1/try/pdf` sandbox (10 free PDFs/week). Add `SPORK_API_KEY` for 1,000 free trial credits, 2 MB HTML payloads, custom headers/footers, and Zero Data Retention.
- **Tiny bundle:** `@spork-run/sdk` has **zero runtime dependencies**.

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000 and click **Generate PDF**.

## Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `SPORK_API_KEY` | Optional (Recommended) | Get 1,000 free trial credits at [spork.run/app/keys](https://spork.run/app/keys). |

## Learn More

- [Why Puppeteer OOMs on Vercel (250 MB limit guide)](https://spork.run/guides/vercel-puppeteer-250mb-oom-html-to-pdf)
- [Spork HTML-to-PDF API Docs](https://spork.run/tools/html-to-pdf-api)
- [Free Online HTML-to-PDF Converter](https://spork.run/convert/html-to-pdf)

## License

MIT
