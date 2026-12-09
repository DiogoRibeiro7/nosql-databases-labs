/**
 * Lab 05 - Read preference benchmark (Task 2.2)
 *
 *   node benchmark_reads.js [--queries=200]
 *
 * Runs the same point queries under each read preference and reports the
 * latency and which member answered. On one laptop the latency differences
 * are small (every member shares the same CPU and disk); the point is to see
 * where the reads go, and that `secondary` reads may return slightly old data.
 */

const { MongoClient, ReadPreference } = require("mongodb");
const { MEMBERS, replicaSetUri, probe, withMember, sleep } = require("./setup_replica_set");

const MODES = ["primary", "primaryPreferred", "secondary", "secondaryPreferred", "nearest"];
const DOCS = 1000;

function argValue(name, fallback) {
  const arg = process.argv.find((item) => item.startsWith(`--${name}=`));
  return arg ? Number(arg.split("=")[1]) : fallback;
}

function percentile(sorted, p) {
  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
}

async function seed(collection) {
  if ((await collection.countDocuments()) === DOCS) return;
  await collection.deleteMany({});
  const docs = Array.from({ length: DOCS }, (_, i) => ({
    _id: i,
    sku: `SKU-${String(i).padStart(4, "0")}`,
    price: Math.round(Math.random() * 10000) / 100,
  }));
  await collection.insertMany(docs, { writeConcern: { w: "majority" } });

  // "majority" means two of three members have the data. Wait for every running
  // member, so the secondary reads below do not miss documents.
  for (const { port } of MEMBERS) {
    if (!(await probe(port))) continue;
    const deadline = Date.now() + 15000;
    while (Date.now() < deadline) {
      const count = await withMember(port, (c) =>
        c.db("lab05_replication").collection("bench_reads").countDocuments()
      );
      if (count === DOCS) break;
      await sleep(250);
    }
  }
}

async function benchmark(client, mode, queries) {
  const readPreference = new ReadPreference(mode);
  const db = client.db("lab05_replication");
  const collection = db.collection("bench_reads", { readPreference });
  const timings = [];
  const servedBy = {};
  let missing = 0;

  for (let i = 0; i < queries; i++) {
    const id = Math.floor(Math.random() * DOCS);
    const start = process.hrtime.bigint();
    const doc = await collection.findOne({ _id: id });
    timings.push(Number(process.hrtime.bigint() - start) / 1e6);
    if (!doc) missing++; // only possible when a secondary has not caught up yet

    // Every 10th query, ask which member the read preference selects
    if (i % 10 === 0) {
      const hello = await db.command({ hello: 1 }, { readPreference });
      servedBy[hello.me] = (servedBy[hello.me] || 0) + 1;
    }
  }

  timings.sort((a, b) => a - b);
  const avg = timings.reduce((sum, t) => sum + t, 0) / timings.length;
  return { mode, avg, p95: percentile(timings, 95), servedBy, missing };
}

async function main() {
  const queries = argValue("queries", 200);
  const client = new MongoClient(replicaSetUri(), { serverSelectionTimeoutMS: 10000 });

  try {
    await client.connect();
    await seed(client.db("lab05_replication").collection("bench_reads"));

    console.log(`Read preference benchmark: ${queries} findOne() calls per mode\n`);
    console.log("mode                 avg ms   p95 ms   members that answered");
    console.log("-".repeat(72));

    for (const mode of MODES) {
      const result = await benchmark(client, mode, queries);
      const members = Object.entries(result.servedBy)
        .map(([host, count]) => `${host} (${count})`)
        .join(", ");
      const stale = result.missing ? `  (${result.missing} reads found nothing yet)` : "";
      console.log(
        `${mode.padEnd(20)} ${result.avg.toFixed(2).padStart(6)}   ${result.p95
          .toFixed(2)
          .padStart(6)}   ${members}${stale}`
      );
    }

    console.log("\nThings to notice:");
    console.log("  - primary always reads from one member; secondary never reads from it");
    console.log("  - nearest picks among members within 15 ms of the fastest (localThresholdMS)");
    console.log("  - reading from secondaries trades freshness for load distribution");
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(`✗ ${error.message}`);
  process.exitCode = 1;
});
