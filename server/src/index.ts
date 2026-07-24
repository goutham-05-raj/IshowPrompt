// FORCED RESTART — 2026-07-24T11:49 — switching to Pollinations (free, no quota)
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import blueprintsRouter from './routes/blueprints';
import path from 'path';
import fs from 'fs';

const dotenvResult = dotenv.config({ path: path.join(__dirname, '../.env'), override: true });
try {
  const logPath = path.join(__dirname, '../error.log');
  const msg = `[${new Date().toISOString()}] Dotenv load in index.ts: ` +
    (dotenvResult.error ? `Error: ${dotenvResult.error.message}` : `Success. Parsed keys: ${JSON.stringify(Object.keys(dotenvResult.parsed || {}))}`) +
    `\n__dirname: ${__dirname}\nResolved path: ${path.join(__dirname, '../.env')}\n\n`;
  fs.appendFileSync(logPath, msg, 'utf8');

  // Auto-copy the user's logo file into the client's public folder to bypass Vite restrictions
  const sourceImage = 'C:/Users/deepi/Downloads/download (2).jpeg';
  const destImage = path.join(__dirname, '../../client/public/logo.jpeg');
  if (fs.existsSync(sourceImage)) {
    fs.copyFileSync(sourceImage, destImage);
    console.log("Successfully copied logo image to client/public!");
  }
} catch (e) {
  console.error("Failed to write diagnostics in index.ts:", e);
}

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/blueprints', blueprintsRouter);
// Also support POST /api/generate-blueprint
app.post('/api/generate-blueprint', (req, res, next) => {
    req.url = '/generate';
    blueprintsRouter(req, res, next);
});

// Start express server listening on port 3000
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
