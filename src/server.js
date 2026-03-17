import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    // Use originalUrl so query strings (e.g. /?post=p1) appear in logs
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} — ${duration}ms`);
  });
  next();
});

// Health check endpoint — defined BEFORE static middleware so it
// cannot be shadowed by a dist/health file
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    service: 'rizzometer'
  });
});

// Serve static files from the Vite build output
app.use(express.static(join(__dirname, '../dist')));

// SPA fallback — serve index.html for all unmatched routes.
// Using a specific wildcard avoids ambiguity with the health route above.
app.get('/*', (req, res) => {
  const indexPath = join(__dirname, '../dist/index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      console.error(`Failed to serve index.html: ${err.message}`);
      res.status(500).json({ error: 'Failed to serve application' });
    }
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`🔥 Rizzometer running on port ${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received — shutting down gracefully...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received — shutting down gracefully...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});
