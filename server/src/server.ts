// Minimal grading API. Run with: ANTHROPIC_API_KEY=... npm start
// POST /grade  { grade, subject, paperId, pages: [{ mediaType, data }] }
import Anthropic from '@anthropic-ai/sdk';
import { createServer } from 'node:http';
import { gradePaper, loadPaper, type UploadedPage } from './grade.ts';

const client = new Anthropic();
const PORT = Number(process.env.PORT ?? 8787);
const MAX_BODY = 30 * 1024 * 1024; // 30 MB
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();
  if (req.method === 'GET' && req.url === '/health') return res.writeHead(200).end('ok');
  if (req.method !== 'POST' || req.url !== '/grade') return res.writeHead(404).end();

  const send = (status: number, body: unknown) => res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
  try {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const c of req) {
      size += c.length;
      if (size > MAX_BODY) return send(413, { error: 'Upload too large (max 30 MB).' });
      chunks.push(c);
    }
    const { grade, subject, paperId, pages } = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!Array.isArray(pages) || pages.length === 0 || pages.length > 20) return send(400, { error: 'Send 1 to 20 pages.' });
    for (const p of pages) if (!ALLOWED_TYPES.has(p?.mediaType) || typeof p?.data !== 'string') return send(400, { error: 'Unsupported file type.' });

    const paper = loadPaper(String(grade), String(subject), String(paperId));
    const started = Date.now();
    const result = await gradePaper(client, String(grade), paper, pages as UploadedPage[]);
    console.log(`${paperId}: ${result.score}/${result.totalMarks}, ${pages.length} pages, ${result.usage.inputTokens} in / ${result.usage.outputTokens} out tokens, ${Date.now() - started} ms`);
    send(200, result);
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) return send(500, { error: 'Grader API key is missing or invalid.' });
    if (e instanceof Anthropic.RateLimitError) return send(429, { error: 'Too many requests. Please try again in a minute.' });
    if (e instanceof Anthropic.APIError) return send(502, { error: `Grading service error (${e.status}).` });
    console.error(e);
    send(400, { error: e instanceof Error ? e.message : 'Grading failed.' });
  }
}).listen(PORT, () => console.log(`Grader listening on http://localhost:${PORT}`));
