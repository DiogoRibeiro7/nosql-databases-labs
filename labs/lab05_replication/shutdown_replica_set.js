/**
 * Lab 05 - Stop the replica set
 *
 *   node shutdown_replica_set.js          # stop every member (27017-27020)
 *   node shutdown_replica_set.js --clean  # also delete data/ and logs/ for a fresh start
 *
 * Secondaries are stopped before the primary so it does not wait for them.
 * Port 27020 is included for the member that add_member.js creates.
 */

const fs = require("fs");
const { MEMBERS, DATA_ROOT, LOG_ROOT, probe, shutdownMember } = require("./setup_replica_set");

const EXTRA_PORTS = [27020];

async function main() {
  const clean = process.argv.includes("--clean");
  const ports = [...MEMBERS.map((member) => member.port), ...EXTRA_PORTS];

  // Secondaries first, primary last
  const states = await Promise.all(ports.map(async (port) => ({ port, hello: await probe(port) })));
  const ordered = [
    ...states.filter(({ hello }) => hello && !hello.isWritablePrimary),
    ...states.filter(({ hello }) => hello && hello.isWritablePrimary),
  ];

  if (ordered.length === 0) {
    console.log("No mongod is running on ports 27017-27020.");
  }

  for (const { port } of ordered) {
    process.stdout.write(`Stopping mongod on port ${port}... `);
    await shutdownMember(port);
    console.log("stopped");
  }

  if (clean) {
    fs.rmSync(DATA_ROOT, { recursive: true, force: true });
    fs.rmSync(LOG_ROOT, { recursive: true, force: true });
    console.log("Deleted data/ and logs/. The next setup starts from an empty replica set.");
  }
}

main().catch((error) => {
  console.error(`✗ ${error.message}`);
  process.exitCode = 1;
});
