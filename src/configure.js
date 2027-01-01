const express = require('express');
const path = require('node:path');

function configure(app, db) {
  app.locals.pool = db;
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.set('Content-Security-Policy', "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    res.set('X-Content-Type-Options', 'nosniff');
    next();
  });
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', async (req, res) => {
    const { rows } = await db.query("SELECT current_database() = 'portfolio_db' AS ready");
    if (!rows[0]?.ready) return res.status(503).json({ status: 'unavailable' });
    res.json({ status: 'ok' });
  });

  app.get('/api/projects', async (req, res) => {
    const { rows } = await db.query(
      'SELECT id, title, description, technologies, status, github_url, live_demo_url FROM public.projects ORDER BY id'
    );
    res.json(rows);
  });

  app.use(express.static(path.join(__dirname, '../public'), { dotfiles: 'ignore' }));
  app.use((req, res) => res.status(404).json({ error: 'Not found' }));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.status === 400) return res.status(400).json({ error: 'Bad request' });
    console.error('Request failed.');
    if (req.path === '/api/health') return res.status(503).json({ status: 'unavailable' });
    res.status(500).json({ error: 'Unable to process request' });
  });
}

module.exports = configure;
