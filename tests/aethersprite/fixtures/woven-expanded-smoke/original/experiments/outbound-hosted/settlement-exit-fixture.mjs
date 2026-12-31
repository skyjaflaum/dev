// Local child: commit a fenced synthetic retry, then wait to be killed before
// any Queue publication. The parent owns and removes the database and process.
import pg from 'pg';
import { origin } from '../outbound-local/origin.mjs';

const address = new URL(process.env.FIXTURE_DB ?? '');
if (address.protocol !== 'postgresql:' || address.hostname !== '127.0.0.1' ||
    !/^[1-9][0-9]*$/.test(process.env.FIXTURE_ATTEMPT ?? '') ||
    !/^[1-9][0-9]*$/.test(process.env.FIXTURE_EPOCH ?? '')) throw new Error('invalid local fixture');
const pool = new pg.Pool({connectionString: address.href});
try {
  const store = origin(pool, Date.now, {leaseMilliseconds:30_000});
  if (!await store.settle({id:process.env.FIXTURE_ATTEMPT, epoch:Number(process.env.FIXTURE_EPOCH)}, 'retry')) {
    throw new Error('fixture settlement rejected');
  }
  process.stdout.write('committed\n');
  await new Promise(() => {});
} catch {
  process.stderr.write('fixture settlement failed\n');
  process.exitCode = 1;
  await pool.end();
}
