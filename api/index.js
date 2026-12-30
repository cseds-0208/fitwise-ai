const path = require('path');
const fs = require('fs');
const os = require('os');

// Ensure Prisma finds the bundled SQLite seed DB and copies it to writable /tmp on Vercel
if (process.env.VERCEL && (!process.env.DATABASE_URL || process.env.DATABASE_URL.startsWith('file:'))) {
  const tmpDbPath = path.join(os.tmpdir(), 'fitwise-dev.db');
  if (!fs.existsSync(tmpDbPath)) {
    const candidates = [
      path.resolve(__dirname, '../backend/prisma/dev.db'),
      path.resolve(process.cwd(), 'backend/prisma/dev.db'),
    ];
    const source = candidates.find((p) => fs.existsSync(p));
    if (source) {
      fs.copyFileSync(source, tmpDbPath);
    }
  }
  process.env.DATABASE_URL = `file:${tmpDbPath}`;
}

const appModule = require('../backend/dist/app');
const app = appModule.default || appModule;

module.exports = app;
