/**
 * Lab 05 - Write concern benchmark (Task 3.2)
 *
 *   node benchmark_writes.js [--writes=200]
 *
 * Inserts the same documents under different write concerns and reports the
 * latency of each. Stronger guarantees wait for more members (or the journal),
 * so they cost more: this is the durability/latency trade-off of Task 3.
 */

const { MongoClient } = require("mongodb");
const { MEMBERS, replicaSetUri, probe } = require("./setup_replica_set");

function argValue(name, fallback) {
  const arg = process.argv.find((item) => item.startsWith(`--${name}=`));
  return arg ? Number(arg.split("=")[1]) : fallback;
}

function percentile(sorted, p) {
  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
}

async function benchmark(collection, label, writeConcern, writes) {
  const timings = [];
  let errors = 0;

  for (let i = 0; i < writes; i++) {
    const start = process.hrtime.bigint();
    try {
      await collection.insertOne({ label, i, at: new Date() }, { writeConcern });
    } catch {
      errors++; // e.g. a wtimeout when not enough members are up
    }
    timings.push(Number(process.hrtime.bigint() - start) / 1e6);
  }

  timings.sort((a, b) => a - b);
  const total = timings.reduce((sum, t) => sum + t, 0);
  return {
    label,
    avg: total / writes,
    p95: percentile(timings, 95),
    perSecond: (writes / total) * 1000,
    errors,
  };
}

async function main() {
  const writes = argValue("writes", 200);
  const running = (await Promise.all(MEMBERS.map(({ port }) => probe(port)))).filter(Boolean);

  const concerns = [
    ["w: 0 (fire and forget)", { w: 0 }],
    ["w: 1", { w: 1 }],
    ["w: 1, j: true", { w: 1, j: true }],
    ['w: "majority"', { w: "majority", wtimeoutMS: 5000 }],
    [`w: ${running.length} (every running member)`, { w: running.length, wtimeoutMS: 5000 }],
  ];

  const client = new MongoClient(replicaSetUri(), { serverSelectionTimeoutMS: 10000 });

  try {
    await client.connect();
    const collection = client.db("lab05_replication").collection("bench_writes");
    await collection.deleteMany({});

    console.log(`Write concern benchmark: ${writes} insertOne() calls per setting`);
    console.log(`Running members: ${running.length} of ${MEMBERS.length}\n`);
    console.log("write concern                     avg ms   p95 ms   writes/s   errors");
    console.log("-".repeat(72));

    for (const [label, writeConcern] of concerns) {
      const r = await benchmark(collection, label, writeConcern, writes);
      console.log(
        `${label.padEnd(32)} ${r.avg.toFixed(2).padStart(6)}   ${r.p95.toFixed(2).padStart(6)}   ${r.perSecond
          .toFixed(0)
          .padStart(8)}   ${r.errors}`
      );
    }

    await collection.deleteMany({});

    console.log("\nThings to notice:");
    console.log("  - w: 0 is fastest because nobody confirms anything: errors are invisible");
    console.log("  - j: true waits for the journal, so the write survives a crash of the primary");
    console.log('  - w: "majority" survives the loss of the primary: it cannot be rolled back');
    console.log("  - asking for every member blocks (until wtimeout) as soon as one is down");
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(`✗ ${error.message}`);
  process.exitCode = 1;
});
