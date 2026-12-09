import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { PROFILE_CONFIG } from './src/config/profile.ts';
import { getContactStatus, handleContactSubmission } from './src/server/contactService.ts';
import { generateCvPdfBuffer } from './src/server/cvPdfService.ts';
import { getGitHubProjectBySlug, getGitHubProjects } from './src/server/githubService.ts';
import type { Language } from './src/types/portfolio.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '64kb' }));

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  // Dynamic GitHub repositories endpoints (15-minute cache + lazy detail loading)
  const handleReposList = async (req: express.Request, res: express.Response) => {
    const forceRefresh = req.query.refresh === '1';
    const data = await getGitHubProjects({ forceRefresh });
    res.status(data.source === 'unavailable' ? 503 : 200).json(data);
  };

  const handleRepoDetail = async (req: express.Request, res: express.Response) => {
    const slug = String(req.params.slug || '');
    const result = await getGitHubProjectBySlug(slug);
    if (!result.project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    res.json(result);
  };

  app.get('/api/github/repos', handleReposList);
  app.get('/api/github/projects', handleReposList);
  app.get('/api/github/repos/:slug', handleRepoDetail);
  app.get('/api/github/projects/:slug', handleRepoDetail);

  // Dynamic or static CV PDF download endpoint
  app.get('/api/cv.pdf', async (req, res) => {
    try {
      const langParam: Language = req.query.lang === 'en' ? 'en' : 'fr';
      const pdfBuffer = await generateCvPdfBuffer(langParam);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `inline; filename="${PROFILE_CONFIG.cv.downloadFilename}"`,
      );
      res.setHeader('Cache-Control', 'no-store');
      res.send(pdfBuffer);
    } catch {
      res.status(500).json({ error: 'Unable to generate CV PDF' });
    }
  });

  // Contact configuration status + submission endpoint
  app.get('/api/contact/status', (_req, res) => {
    res.json(getContactStatus());
  });

  app.post('/api/contact', async (req, res) => {
    const clientIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
        : req.ip) || 'unknown';
    const result = await handleContactSubmission(req.body, clientIp);
    res.status(result.status).json(result.body);
  });

  // Robots.txt
  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      process.env.APP_URL?.replace(/\/+$/, '') ||
      `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n'),
    );
  });

  // Dynamic Sitemap.xml
  app.get('/sitemap.xml', async (req, res) => {
    const baseUrl =
      process.env.APP_URL?.replace(/\/+$/, '') ||
      `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
    const staticRoutes = ['/', '/projects'];
    let projectUrls: { loc: string; lastmod: string }[] = [];

    try {
      const data = await getGitHubProjects();
      projectUrls = data.projects.map((p) => ({
        loc: `${baseUrl}/projects/${encodeURIComponent(p.slug)}`,
        lastmod: p.updatedAt.split('T')[0],
      }));
    } catch {
      projectUrls = [];
    }

    const today = new Date().toISOString().split('T')[0];
    const urlEntries = [
      ...staticRoutes.map(
        (route) =>
          `<url><loc>${baseUrl}${route}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq></url>`,
      ),
      ...projectUrls.map(
        (u) =>
          `<url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><changefreq>weekly</changefreq></url>`,
      ),
    ].join('');

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urlEntries}</urlset>`,
      );
  });

  // Unknown API routes return JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running on http://localhost:${PORT}`);
  });
}

startServer();
