/**
 * Lab 05 - Election priorities (Task 6.2)
 *
 *   node configure_priorities.js                           # prefer localhost:27018 as primary
 *   node configure_priorities.js --prefer=localhost:27019
 *   node configure_priorities.js --reset                   # back to the setup's 2 / 1 / 1
 *
 * Priority decides which member a replica set wants as primary. When a
 * caught-up secondary has a higher priority than the current primary, it calls
 * an election and takes over ("priority takeover"). The script changes the
 * priorities and times how long the takeover takes.
 */

const { MongoClient } = require("mongodb");
const {
  MEMBERS,
  replicaSetUri,
  getConfig,
  reconfigure,
  waitForPrimary,
  sleep,
} = require("./setup_replica_set");

function option(name, fallback) {
  const arg = process.argv.find((item) => item.startsWith(`--${name}=`));
  return arg ? arg.split("=")[1] : fallback;
}

async function main() {
  const reset = process.argv.includes("--reset");
  const preferred = reset ? `localhost:${MEMBERS[0].port}` : option("prefer", "localhost:27018");
  const client = new MongoClient(replicaSetUri(), { serverSelectionTimeoutMS: 15000 });

  try {
    await client.connect();
    const config = await getConfig(client);
    if (!config.members.some((m) => m.host === preferred)) {
      throw new Error(`${preferred} is not a member of the replica set`);
    }

    for (const member of config.members) {
      if (member.votes === 0 || member.hidden || member.secondaryDelaySecs > 0) continue;
      if (reset) {
        const setupMember = MEMBERS.find((m) => `localhost:${m.port}` === member.host);
        member.priority = setupMember ? setupMember.priority : 1;
      } else {
        member.priority = member.host === preferred ? 10 : 1;
      }
    }

    const before = (await client.db("admin").command({ hello: 1 })).primary;
    console.log(`Primary before: ${before}`);
    await reconfigure(client, config);
    console.log("✓ New priorities:");
    config.members.forEach((m) => console.log(`  ${m.host}  priority=${m.priority}`));

    if (before === preferred) {
      console.log(`\n${preferred} is already primary: nothing to elect.`);
      return;
    }

    console.log(`\nWaiting for ${preferred} to take over...`);
    const start = Date.now();
    const deadline = start + 60000;
    let primary = before;
    while (Date.now() < deadline) {
      primary = await waitForPrimary(30000);
      if (primary === preferred) break;
      await sleep(1000);
    }

    if (primary !== preferred) {
      throw new Error(`${preferred} did not become primary within 60s (primary: ${primary})`);
    }
    console.log(`✓ ${preferred} is primary after ${((Date.now() - start) / 1000).toFixed(1)}s`);
    console.log("\nWrites failed for a moment during that election: check with rs.status() which");
    console.log("member stepped down and how the term number changed.");
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(`✗ ${error.message}`);
  process.exitCode = 1;
});
