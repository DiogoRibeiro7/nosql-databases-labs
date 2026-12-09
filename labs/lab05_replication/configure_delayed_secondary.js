/**
 * Lab 05 - Delayed secondary (Task 6.1)
 *
 *   node configure_delayed_secondary.js                    # delay localhost:27019 by 300 s
 *   node configure_delayed_secondary.js --delay=60         # other delay, in seconds
 *   node configure_delayed_secondary.js --member=localhost:27018
 *   node configure_delayed_secondary.js --reset            # back to a normal secondary
 *
 * A delayed member applies the oplog `delay` seconds late, so it still has the
 * data as it was before an accidental delete or a bad deploy. It must have
 * priority 0 (it should never become primary) and is usually hidden (clients
 * do not read from it). The script writes a document and shows that the
 * delayed member does not have it yet.
 */

const { MongoClient } = require("mongodb");
const { replicaSetUri, withMember, getConfig, reconfigure, sleep } = require("./setup_replica_set");

function option(name, fallback) {
  const arg = process.argv.find((item) => item.startsWith(`--${name}=`));
  return arg ? arg.split("=")[1] : fallback;
}

async function showMembers(client) {
  const config = await getConfig(client);
  console.log("\nCurrent configuration:");
  config.members.forEach((member) =>
    console.log(
      `  ${member.host}  priority=${member.priority}  hidden=${member.hidden}  delay=${member.secondaryDelaySecs}s`
    )
  );
}

async function main() {
  const host = option("member", "localhost:27019");
  const delay = Number(option("delay", 300));
  const reset = process.argv.includes("--reset");
  const client = new MongoClient(replicaSetUri(), { serverSelectionTimeoutMS: 10000 });

  try {
    await client.connect();
    const config = await getConfig(client);
    const member = config.members.find((m) => m.host === host);
    if (!member) throw new Error(`${host} is not a member of the replica set`);

    const hello = await client.db("admin").command({ hello: 1 });
    if (!reset && hello.primary === host) {
      throw new Error(`${host} is the primary. Pick a secondary with --member=host:port`);
    }

    if (reset) {
      member.priority = 1;
      member.hidden = false;
      member.secondaryDelaySecs = 0;
    } else {
      member.priority = 0; // never elected
      member.hidden = true; // invisible to client reads
      member.secondaryDelaySecs = delay; // "slaveDelay" before MongoDB 5.0
    }

    await reconfigure(client, config);
    console.log(
      reset
        ? `✓ ${host} is a normal secondary again`
        : `✓ ${host} now applies writes ${delay}s late`
    );
    await showMembers(client);
    if (reset) return;

    // Demonstrate the delay: the write is on the primary but not on the delayed member
    const marker = { _id: `delay-demo-${Date.now()}`, at: new Date() };
    await client
      .db("lab05_replication")
      .collection("delay_demo")
      .insertOne(marker, { writeConcern: { w: "majority" } });
    await sleep(3000);

    const port = Number(host.split(":")[1]);
    const found = await withMember(port, (direct) =>
      direct.db("lab05_replication").collection("delay_demo").findOne({ _id: marker._id })
    );

    console.log(`\nInserted ${marker._id} with w: "majority" and waited 3 s.`);
    console.log(
      found
        ? `  ${host} already has it (it was written before the delay took effect)`
        : `  ${host} does not have it yet: it will appear in about ${delay}s`
    );
    console.log("\nRun with --reset when you are done.");
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(`✗ ${error.message}`);
  process.exitCode = 1;
});
