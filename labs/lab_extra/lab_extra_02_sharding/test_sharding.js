// Test file for Lab Extra 02 - Sharding
// Needs a sharded cluster: MONGODB_URI (default mongodb://localhost:27017) must point at a
// mongos router. `npm run cluster:start` starts one on this machine.
const assert = require("node:assert/strict");
const {
  ShardingManager,
  ShardingDataGenerator,
  ShardingPerformanceTester,
} = require("./sharding_demo");

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017";
const dbName = "lab_extra_sharding";

async function runTests() {
  const manager = new ShardingManager(uri);
  await manager.connect();

  try {
    const hello = await manager.adminDb.command({ hello: 1 });
    if (hello.msg !== "isdbgrid") {
      throw new Error(`${uri} is not a mongos router. Start a cluster with npm run cluster:start`);
    }

    console.log("Test 1: Cluster has shards");
    const shards = await manager.getStatus();
    console.log("Shards:", shards.map((shard) => shard._id).join(", "));
    assert.ok(shards.length >= 1, "The cluster should have at least one shard");
    console.log("✓ Test 1 passed\n");

    console.log("Test 2: Shard two collections");
    const db = manager.client.db(dbName);
    await db.dropDatabase();
    await manager.enableSharding(dbName);
    await manager.shardCollection(`${dbName}.orders`, { customerId: "hashed" });
    await manager.shardCollection(`${dbName}.users`, { region: 1, userId: 1 });

    const generator = new ShardingDataGenerator(db);
    await generator.generateUsers(2000);
    await generator.generateOrders(10000);
    console.log("✓ Test 2 passed\n");

    console.log("Test 3: Distribution of a hashed shard key");
    const orders = await manager.getShardDistribution(dbName, "orders");
    console.log("Orders:", JSON.stringify(orders, null, 2));
    assert.equal(orders.sharded, true, "orders should be sharded");
    assert.equal(orders.count, 10000, "every order should be counted once");
    assert.ok(orders.chunks.length >= 1, "orders should have chunks");
    if (shards.length > 1) {
      assert.ok(
        Object.keys(orders.shards).length > 1,
        "a hashed shard key should spread the orders over several shards"
      );
    }
    const plain = await manager.getShardDistribution(dbName, "not_sharded");
    assert.equal(plain.sharded, false, "an unsharded collection should be reported as such");
    console.log("✓ Test 3 passed\n");

    console.log("Test 4: Targeted and scatter-gather queries");
    const targeted = await manager.analyzeQuery(dbName, "orders", { customerId: "USER000001" });
    console.log("With the shard key:", targeted);
    assert.equal(targeted.shardsQueried, 1, "an equality on the shard key should reach one shard");
    const scattered = await manager.analyzeQuery(dbName, "orders", {
      totalAmount: { $gte: 500 },
    });
    console.log("Without the shard key:", scattered);
    assert.equal(
      scattered.shardsQueried,
      Object.keys(orders.shards).length,
      "a query without the shard key should reach every shard that holds orders"
    );
    console.log("✓ Test 4 passed\n");

    console.log("Test 5: Balancer and query timings");
    const balancer = await manager.getBalancerState();
    console.log("Balancer mode:", balancer.mode);
    assert.ok(typeof balancer.mode === "string", "the balancer should report a mode");
    const timings = await new ShardingPerformanceTester(db).compareQueryPerformance();
    console.log("Timings (ms):", timings);
    console.log("✓ Test 5 passed\n");

    console.log("All sharding tests passed!");
  } finally {
    await manager.disconnect();
  }
}

runTests().catch((error) => {
  console.error("Test failed:", error.message);
  process.exitCode = 1;
});
