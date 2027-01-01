try {
  const app = require('./app');
  const port = Number(process.env.PORT || 3001);
  const server = app.listen(port, '127.0.0.1', error => {
    if (error) {
      console.error('Cannot start server. Check PORT and whether it is in use.');
      process.exitCode = 1;
      return;
    }
    console.log('Portfolio running at http://127.0.0.1:' + port);
  });
  function shutdown() {
    server.close(() => app.locals.pool.end());
  }
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
} catch {
  console.error('Invalid configuration. Check PORT and DATABASE_URL.');
  process.exitCode = 1;
}
