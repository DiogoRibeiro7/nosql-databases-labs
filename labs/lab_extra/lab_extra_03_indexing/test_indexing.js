// Test file for Lab Extra 03 - Indexing
// Builds a small data set (INDEXING_SCALE, default 0.1 = 10,000 users), creates the sample
// indexes and checks that the query planner uses them. Any failed check ends the run with
// exit code 1.
const assert = require("node:assert/strict");
const { IndexingLab, PerformanceTester } = require("./indexing_lab");

const scale = Number(process.env.INDEXING_SCALE || 0.1);

async function runTests() {
  const lab = new IndexingLab();
  await lab.connect();

  try {
    await lab.db.dropDatabase();

    console.log("Test 1: Generate test data");
    await new PerformanceTester(lab.db).generateTestData(scale);
    const userCount = await lab.db.collection("users").countDocuments();
    assert.equal(userCount, Math.round(100000 * scale), "every user should be inserted");
    console.log(`✓ Test 1 passed (${userCount} users)\n`);

    console.log("Test 2: Collection scan without an index");
    const before = await lab.analyzeQuery("users", { email: "user42@example.com" });
    console.log(before);
    assert.equal(before.stage, "COLLSCAN", "without an index the query scans the collection");
    assert.equal(before.indexUsed, "NONE");
    console.log("✓ Test 2 passed\n");

    console.log("Test 3: Sample indexes and an index scan");
    await lab.createSampleIndexes();
    const after = await lab.analyzeQuery("users", { email: "user42@example.com" });
    console.log(after);
    assert.notEqual(after.indexUsed, "NONE", "the email index should be used");
    assert.equal(after.nReturned, 1);
    assert.ok(after.totalDocsExamined <= 1, "an index scan should examine one document");
    console.log("✓ Test 3 passed\n");

    console.log("Test 4: Compound index against a collection scan");
    const comparison = await lab.comparePerformance(
      "users",
      { city: "Chicago", status: "active" },
      { city: 1, status: 1 }
    );
    console.log(comparison);
    assert.equal(comparison.withoutIndex.stage, "COLLSCAN");
    assert.equal(comparison.withIndex.indexUsed, "city_1_status_1");
    assert.ok(
      comparison.withIndex.docsExamined < comparison.withoutIndex.docsExamined,
      "the compound index should examine fewer documents"
    );
    console.log("✓ Test 4 passed\n");

    console.log("Test 5: Text search");
    const text = await lab.testTextSearch(["mongodb", "performance"]);
    console.log(text);
    assert.ok(text.mongodb.found > 0, "the text index should find articles about mongodb");
    assert.ok(text.mongodb.topScore > 0, "text results should carry a score");
    console.log("✓ Test 5 passed\n");

    console.log("Test 6: Geospatial query");
    const geo = await lab.testGeoQueries([-73, 41], [5000, 20000]);
    console.log(geo);
    assert.ok(geo["20000m"].found > 0, "there should be locations within 20 km");
    assert.ok(geo["20000m"].found >= geo["5000m"].found, "a wider radius finds at least as many");
    console.log("✓ Test 6 passed\n");

    console.log("Test 7: Index usage statistics");
    await lab.db.collection("users").find({ city: "Chicago", status: "active" }).toArray();
    const usage = await lab.getIndexUsageStats("users");
    console.log(usage);
    const compound = usage.find((idx) => idx.name === "city_1_status_1");
    assert.ok(compound, "the compound index should be listed");
    assert.equal(compound.usage, "USED", "the compound index should have been used");
    console.log("✓ Test 7 passed\n");

    console.log("Test 8: Profiler");
    await lab.enableProfiling(2);
    await lab.db
      .collection("users")
      .find({ age: { $gte: 30 } })
      .limit(10)
      .toArray();
    const profile = await lab.analyzeProfile();
    console.log(profile);
    assert.ok(profile.length > 0, "the profiler should record operations");
    await lab.enableProfiling(0);
    const missing = await lab.findMissingIndexes();
    console.log("Suggested indexes:", missing);
    console.log("✓ Test 8 passed\n");

    console.log("All indexing tests passed!");
  } finally {
    await lab.disconnect();
  }
}

runTests().catch((error) => {
  console.error("Test failed:", error);
  process.exitCode = 1;
});
