import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildStandaloneHtml } from './bundle_html.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Dynamic download route for self-contained single .html game file
app.get(['/download', '/download/game.html', '/The_Final_Earth_2.html'], (req, res) => {
  try {
    const standaloneHtml = buildStandaloneHtml();
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="The_Final_Earth_2.html"');
    res.send(standaloneHtml);
  } catch (err) {
    console.error('Error generating standalone HTML:', err);
    res.status(500).send('Error generating standalone HTML package');
  }
});

// Serve static files from root directory
app.use(express.static(__dirname));

// Fallback to index.html for root route, but return 404 for missing static assets
app.get('*', (req, res) => {
  if (path.extname(req.path)) {
    return res.status(404).send('Not Found');
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});

