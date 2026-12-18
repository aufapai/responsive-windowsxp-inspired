import { getSql } from '../api/_lib/db.js';
import { ensureDatabaseReady } from '../api/_lib/bootstrap.js';

async function run() {
  const sql = getSql();
  console.log('Pushing Neon Postgres schema & seeding data...');
  const result = await ensureDatabaseReady(sql, { resetAdminPassword: true });
  console.log(`Done! ${result.tables} tables verified. Admin account ready: ${result.adminEmail}`);
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
