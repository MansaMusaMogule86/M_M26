import { chromium } from 'playwright';
import { validatePublicUrl } from './security.js';
export async function scanWebsite(rawUrl: string, maxPages = 25) {
  const start = await validatePublicUrl(rawUrl);
  const origin = start.origin;
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ userAgent: 'MOGULS-OS-Audit/2.0' });
  const queue = [start.href];
  const seen = new Set<string>();
  const pages: any[] = [];
  try {
    while (queue.length && pages.length < maxPages) {
      const current = queue.shift()!;
      if (seen.has(current)) continue;
      seen.add(current);
      const page = await context.newPage();
      try {
        await page.goto(current, {
          waitUntil: 'domcontentloaded',
          timeout: Number(process.env.BROWSER_TIMEOUT_MS ?? 30000),
        });
        const data = await page.evaluate(() => ({
          url: location.href,
          title: document.title,
          description:
            (document.querySelector('meta[name="description"]') as HTMLMetaElement | null)?.content ?? '',
          headings: [...document.querySelectorAll('h1,h2')]
            .slice(0, 30)
            .map((x) => x.textContent?.trim())
            .filter(Boolean),
          links: [...document.querySelectorAll('a[href]')]
            .slice(0, 300)
            .map((a) => ({ text: a.textContent?.trim() ?? '', href: (a as HTMLAnchorElement).href })),
          forms: [...document.forms].map((f) => ({
            action: f.action,
            method: f.method,
            fields: [...f.elements].map((e: any) => e.name || e.type).filter(Boolean),
          })),
          scripts: [...document.scripts].map((s) => s.src).filter(Boolean),
          text: document.body?.innerText.slice(0, 30000) ?? '',
        }));
        pages.push(data);
        for (const link of data.links) {
          try {
            const u = new URL(link.href);
            u.hash = '';
            if (u.origin === origin && !seen.has(u.href) && !queue.includes(u.href)) queue.push(u.href);
          } catch {}
        }
      } catch (error) {
        pages.push({ url: current, error: error instanceof Error ? error.message : String(error) });
      } finally {
        await page.close();
      }
    }
    return {
      root: start.href,
      origin,
      pagesScanned: pages.length,
      capturedAt: new Date().toISOString(),
      pages,
    };
  } finally {
    await browser.close();
  }
}
