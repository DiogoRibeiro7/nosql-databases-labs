// Benchmark for Lab Extra 03 - Indexing
// Rebuilds the lab database at full size (INDEXING_SCALE, default 1 = 100,000 users) and
// times four queries with and without the index that serves them.
const { IndexingLab, PerformanceTester } = require("./indexing_lab");

const scale = Number(process.env.INDEXING_SCALE || 1);

async function runBenchmark() {
  const lab = new IndexingLab();
  await lab.connect();

  try {
    await lab.db.dropDatabase();
    const tester = new PerformanceTester(lab.db);
    await tester.generateTestData(scale);

    const results = await tester.runBenchmark();
    const rows = Object.keys(results.withoutIndex).map((name) => ({
      query: name,
      "without index (ms)": results.withoutIndex[name],
      "with index (ms)": results.withIndex[name],
    }));
    console.table(rows);
  } finally {
    await lab.disconnect();
  }
}

runBenchmark().catch((error) => {
  console.error("Benchmark failed:", error);
  process.exitCode = 1;
});
