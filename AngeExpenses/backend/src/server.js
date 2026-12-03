import dotenv from 'dotenv';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env') });

const [{ default: app }, { initializeDatabase, pool }] = await Promise.all([
  import('./app.js'),
  import('./db/pool.js'),
]);

const port = Number(process.env.PORT) || 3001;

try {
  await initializeDatabase();
  app.listen(port, '0.0.0.0', () => {
    console.log(`Ange Expenses API listening on port ${port}`);
  });
} catch (error) {
  console.error('Unable to start the API. Check DATABASE_URL and database availability.', error);
  await pool.end();
  process.exitCode = 1;
}
