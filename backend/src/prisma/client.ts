import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import os from 'os';
import path from 'path';

function resolveDatabaseUrl(): string | undefined {
  const existingUrl = process.env.DATABASE_URL;

  // On Vercel serverless, the deployment filesystem is read-only except /tmp.
  // Copy the bundled SQLite database to os.tmpdir() (/tmp on Linux) once per cold start so writes work.
  if (process.env.VERCEL && (!existingUrl || existingUrl.startsWith('file:'))) {
    const tmpDbPath = path.join(os.tmpdir(), 'fitwise-dev.db');
    if (!fs.existsSync(tmpDbPath)) {
      const candidatePaths = [
        path.resolve(__dirname, '../../prisma/dev.db'),
        path.resolve(process.cwd(), 'backend/prisma/dev.db'),
        path.resolve(process.cwd(), 'prisma/dev.db'),
      ];
      const sourceDb = candidatePaths.find((p) => fs.existsSync(p));
      if (sourceDb) {
        fs.copyFileSync(sourceDb, tmpDbPath);
      } else {
        console.warn('FitWise AI: Bundled SQLite dev.db not found in:', candidatePaths);
      }
    }
    const tmpUrl = `file:${tmpDbPath}`;
    process.env.DATABASE_URL = tmpUrl;
    return tmpUrl;
  }

  return existingUrl;
}

const resolvedUrl = resolveDatabaseUrl();

export const prisma = resolvedUrl
  ? new PrismaClient({ datasources: { db: { url: resolvedUrl } } })
  : new PrismaClient();
