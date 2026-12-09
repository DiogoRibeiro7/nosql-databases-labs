/**
 * Lab 05 - Network partition (Task 6.3)
 *
 *   node simulate_network_partition.js
 *
 * On one machine we cannot cut the network between processes, so the script
 * reproduces what the primary sees in a partition: it stops both secondaries,
 * leaving the primary alone on the "minority side". A primary that cannot
 * reach a majority of voting members steps down within about 10 seconds
 * (electionTimeoutMillis) and refuses writes. That is how MongoDB avoids two
 * primaries ("split brain"): only the side with the majority can elect one.
 * The script then restarts the secondaries and waits for a new election.
 *
 * Real partitions (firewall rules, `docker network disconnect`) behave the
 * same way for the minority side, with the majority side electing its own
 * primary meanwhile.
 */

const {
  MEMBERS,
  withMember,
  probe,
  startMongod,
  shutdownMember,
  waitForPrimary,
  sleep,
} = require("./setup_replica_set");

async function tryWrite(port) {
  try {
    await withMember(port, (client) =>
      client
        .db("lab05_replication")
        .collection("partition_demo")
        .insertOne({ at: new Date(), via: port }, { writeConcern: { w: 1 } })
    );
    return "accepted";
  } catch (error) {
    return `rejected (${error.codeName || error.message})`;
  }
}

async function main() {
  const primaryHost = await waitForPrimary(15000);
  const primaryPort = Number(primaryHost.split(":")[1]);
  const secondaries = [];
  for (const { port } of MEMBERS) {
    const hello = await probe(port);
    if (hello && hello.secondary) secondaries.push(port);
  }
  if (secondaries.length < 2) {
    throw new Error("Needs a healthy three-member replica set. Run: node setup_replica_set.js");
  }

  console.log(`Primary: ${primaryHost}   Secondaries: ${secondaries.join(", ")}`);
  console.log(`Write to the primary before the partition: ${await tryWrite(primaryPort)}`);

  console.log("\n--- Partition: the primary loses contact with both secondaries ---");
  for (const port of secondaries) {
    await shutdownMember(port);
    console.log(`  stopped localhost:${port}`);
  }

  console.log("\nWatching the isolated member (it can still see only itself):");
  const start = Date.now();
  let steppedDown = false;
  while (Date.now() - start < 45000) {
    const hello = await probe(primaryPort);
    const state = hello && hello.isWritablePrimary ? "PRIMARY" : "SECONDARY";
    console.log(`  t+${String(Math.round((Date.now() - start) / 1000)).padStart(2)}s  ${state}`);
    if (state !== "PRIMARY") {
      steppedDown = true;
      break;
    }
    await sleep(2000);
  }
  if (!steppedDown) throw new Error("The isolated primary did not step down within 45s");

  console.log(`\nWrite to the isolated member now: ${await tryWrite(primaryPort)}`);
  console.log("No majority means no primary, so the minority side becomes read-only.");

  console.log("\n--- Partition heals: the secondaries come back ---");
  for (const port of secondaries) {
    await startMongod(port);
    console.log(`  restarted localhost:${port}`);
  }

  const newPrimary = await waitForPrimary(60000);
  console.log(`\n✓ Majority restored, ${newPrimary} is primary again`);
}

main().catch((error) => {
  console.error(`✗ ${error.message}`);
  process.exitCode = 1;
});
