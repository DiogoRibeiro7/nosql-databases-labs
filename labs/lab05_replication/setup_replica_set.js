/**
 * Lab 05 - Replica Set Setup Script
 *
 * Starts a three-member replica set on this machine (ports 27017-27019),
 * initiates it, loads a little sample data and prints its status.
 *
 *   node setup_replica_set.js
 *
 * Re-running it is safe: members that are already running are reused and an
 * initiated replica set is not initiated again. Stop everything with
 * `node shutdown_replica_set.js`.
 *
 * mongod must be on your PATH, or point MONGOD_PATH at it, for example
 *   MONGOD_PATH="C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe"
 *
 * The other Lab 05 scripts import the helpers exported at the bottom.
 */

const { MongoClient } = require("mongodb");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

// Configuration
const REPLICA_SET_NAME = "lab05-rs";
const BASE_PORT = 27017;
const MEMBERS = [
  { port: 27017, priority: 2, name: "primary" },
  { port: 27018, priority: 1, name: "secondary1" },
  { port: 27019, priority: 1, name: "secondary2" },
];
const DATA_ROOT = path.join(__dirname, "data");
const LOG_ROOT = path.join(__dirname, "logs");
const MONGOD = process.env.MONGOD_PATH || (process.platform === "win32" ? "mongod.exe" : "mongod");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Connection string for the whole replica set (append options with `extra`). */
function replicaSetUri(extra = "") {
  const hosts = MEMBERS.map((member) => `localhost:${member.port}`).join(",");
  return `mongodb://${hosts}/?replicaSet=${REPLICA_SET_NAME}${extra}`;
}

/** Connection string for one member, bypassing replica set discovery. */
function directUri(port) {
  return `mongodb://localhost:${port}/?directConnection=true`;
}

/** Runs `fn(client)` against a single member and always closes the client. */
async function withMember(port, fn, timeoutMs = 2000) {
  const client = new MongoClient(directUri(port), {
    serverSelectionTimeoutMS: timeoutMs,
    connectTimeoutMS: timeoutMs,
  });
  try {
    await client.connect();
    return await fn(client);
  } finally {
    await client.close().catch(() => {});
  }
}

/** Returns the member's `hello` reply, or null when nothing answers on the port. */
async function probe(port) {
  try {
    return await withMember(port, (client) => client.db("admin").command({ hello: 1 }));
  } catch {
    return null;
  }
}

/** Waits until a mongod answers on `port`. */
async function waitForMongod(port, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await probe(port)) return;
    await sleep(500);
  }
  throw new Error(`mongod on port ${port} did not start within ${timeoutMs / 1000}s`);
}

/**
 * Starts a replica set member in the background and waits until it answers.
 * Its data lives in data/node<port> and its log in logs/mongod-<port>.log.
 */
async function startMongod(port, { replSet = REPLICA_SET_NAME } = {}) {
  const dbPath = path.join(DATA_ROOT, `node${port}`);
  const logPath = path.join(LOG_ROOT, `mongod-${port}.log`);
  fs.mkdirSync(dbPath, { recursive: true });
  fs.mkdirSync(LOG_ROOT, { recursive: true });

  const args = [
    "--replSet",
    replSet,
    "--port",
    String(port),
    "--bind_ip",
    "127.0.0.1",
    "--dbpath",
    dbPath,
    "--logpath",
    logPath,
    "--logappend",
    "--oplogSize",
    "100",
  ];

  await new Promise((resolve, reject) => {
    // Detached + unref keeps mongod running after this script exits, on every OS
    // (mongod's own --fork option does not exist on Windows).
    const child = spawn(MONGOD, args, { detached: true, stdio: "ignore", windowsHide: true });
    child.once("error", (error) => {
      if (error.code === "ENOENT") {
        reject(
          new Error(
            `Could not run "${MONGOD}". Install MongoDB Community Server and add its bin folder ` +
              "to PATH, or set MONGOD_PATH to the full path of mongod."
          )
        );
      } else {
        reject(error);
      }
    });
    child.once("spawn", () => {
      child.unref();
      resolve();
    });
  });

  try {
    await waitForMongod(port);
  } catch (error) {
    throw new Error(`${error.message}. Check ${logPath} for the reason.`, { cause: error });
  }
}

/** Asks the member on `port` to shut down. Returns false when nothing was running. */
async function shutdownMember(port, { force = true } = {}) {
  if (!(await probe(port))) return false;
  try {
    await withMember(port, (client) => client.db("admin").command({ shutdown: 1, force }));
  } catch {
    // The server closes the connection while shutting down: that is the success case.
  }
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline && (await probe(port))) await sleep(500);
  return true;
}

/** Waits until some member reports itself as primary and returns its host. */
async function waitForPrimary(timeoutMs = 60000, ports = MEMBERS.map((member) => member.port)) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    for (const port of ports) {
      const hello = await probe(port);
      if (hello && hello.isWritablePrimary && hello.setName === REPLICA_SET_NAME) return hello.me;
    }
    await sleep(1000);
  }
  throw new Error(`No primary elected within ${timeoutMs / 1000}s`);
}

/** Reads the current replica set configuration from any reachable member. */
async function getConfig(client) {
  const { config } = await client.db("admin").command({ replSetGetConfig: 1 });
  return config;
}

/** Applies a new configuration (bumping its version) through `client`. */
async function reconfigure(client, config, { force = false } = {}) {
  // The server assigns the term itself, so it is left out of the new config.
  // eslint-disable-next-line no-unused-vars
  const { term, ...rest } = config;
  const next = { ...rest, version: config.version + 1 };
  await client.db("admin").command({ replSetReconfig: next, force });
  return next;
}

// ---------------------------------------------------------------------------
// Setup steps
// ---------------------------------------------------------------------------

async function checkPorts() {
  console.log("Checking ports 27017-27019...");
  const running = [];

  for (const member of MEMBERS) {
    const hello = await probe(member.port);
    if (!hello) continue;

    if (hello.setName === REPLICA_SET_NAME) {
      running.push(member.port);
      console.log(`✓ Port ${member.port}: already a ${REPLICA_SET_NAME} member, reusing it`);
      continue;
    }

    const what = hello.setName
      ? `a member of replica set "${hello.setName}"`
      : "a standalone mongod";
    throw new Error(
      `Port ${member.port} is already used by ${what}, probably the server from Labs 01-04.\n` +
        "  Stop it first, then run this script again:\n" +
        "    macOS (Homebrew):  brew services stop mongodb-community\n" +
        "    Linux (systemd):   sudo systemctl stop mongod\n" +
        "    Windows (service): net stop MongoDB   (in an administrator terminal)\n" +
        "    Docker Compose:    docker compose stop"
    );
  }

  return running;
}

async function startMembers(alreadyRunning) {
  console.log("\nStarting MongoDB instances...");
  for (const member of MEMBERS) {
    if (alreadyRunning.includes(member.port)) continue;
    console.log(`Starting mongod on port ${member.port}...`);
    await startMongod(member.port);
    console.log(`✓ mongod is up on port ${member.port}`);
  }
}

async function initializeReplicaSet() {
  console.log("\nInitializing replica set...");

  await withMember(
    BASE_PORT,
    async (client) => {
      const admin = client.db("admin");
      try {
        await admin.command({ replSetGetStatus: 1 });
        console.log("Replica set already initialized. Skipping initialization.");
        return;
      } catch (error) {
        // 94 = NotYetInitialized; anything else is a real problem
        if (error.code !== 94) throw error;
      }

      const config = {
        _id: REPLICA_SET_NAME,
        members: MEMBERS.map((member, index) => ({
          _id: index,
          host: `localhost:${member.port}`,
          priority: member.priority,
        })),
      };
      console.log("Replica set configuration:", JSON.stringify(config, null, 2));
      await admin.command({ replSetInitiate: config });
      console.log("✓ Replica set initialized");
    },
    5000
  );

  console.log("\nWaiting for primary election...");
  const primary = await waitForPrimary();
  console.log(`✓ Primary elected: ${primary}`);
}

async function loadSampleData() {
  console.log("\nLoading sample data...");
  const client = new MongoClient(replicaSetUri(), { serverSelectionTimeoutMS: 10000 });

  try {
    await client.connect();
    const db = client.db("lab05_replication");

    for (const collName of ["products", "orders", "customers"]) {
      const docs = generateSampleData(collName);
      // Replace the documents so re-running the setup does not duplicate them
      await db.collection(collName).deleteMany({});
      await db.collection(collName).insertMany(docs, { writeConcern: { w: "majority" } });
      console.log(`✓ Inserted ${docs.length} documents into ${collName}`);
    }
  } finally {
    await client.close();
  }
}

// Sample data used by the tests and demos
function generateSampleData(collection) {
  switch (collection) {
    case "products":
      return [
        { product_id: "PROD001", name: "Laptop", price: 999.99, stock: 50 },
        { product_id: "PROD002", name: "Mouse", price: 29.99, stock: 200 },
        { product_id: "PROD003", name: "Keyboard", price: 79.99, stock: 150 },
      ];

    case "orders":
      return [
        {
          order_id: "ORD001",
          customer_id: "CUST001",
          products: ["PROD001"],
          total: 999.99,
          status: "completed",
          created_at: new Date(),
        },
        {
          order_id: "ORD002",
          customer_id: "CUST002",
          products: ["PROD002", "PROD003"],
          total: 109.98,
          status: "pending",
          created_at: new Date(),
        },
      ];

    case "customers":
      return [
        {
          customer_id: "CUST001",
          name: "John Doe",
          email: "john@example.com",
          created_at: new Date(),
        },
        {
          customer_id: "CUST002",
          name: "Jane Smith",
          email: "jane@example.com",
          created_at: new Date(),
        },
      ];

    default:
      return [];
  }
}

async function verifyReplicaSet() {
  console.log("\nVerifying replica set status...");
  const client = new MongoClient(replicaSetUri(), { serverSelectionTimeoutMS: 10000 });

  try {
    await client.connect();
    const status = await client.db("admin").command({ replSetGetStatus: 1 });

    console.log("\nReplica Set Status:");
    console.log("===================");
    console.log(`Name: ${status.set}`);
    console.log(`Members: ${status.members.length}`);

    status.members.forEach((member) => {
      console.log(`\n${member.name}:`);
      console.log(`  State: ${member.stateStr}`);
      console.log(`  Health: ${member.health === 1 ? "Healthy" : "Unhealthy"}`);
      if (member.stateStr === "PRIMARY") {
        console.log("  ⭐ This is the PRIMARY");
      }
    });

    console.log("\n✓ Replica set is operational!");
  } finally {
    await client.close();
  }
}

async function setup() {
  console.log("=".repeat(60));
  console.log("Lab 05 - Replica Set Setup");
  console.log("=".repeat(60));

  const running = await checkPorts();
  await startMembers(running);
  await initializeReplicaSet();
  await loadSampleData();
  await verifyReplicaSet();

  console.log("\n" + "=".repeat(60));
  console.log("Setup Complete!");
  console.log("=".repeat(60));
  console.log("\nYou can now:");
  console.log("1. Connect to one member: mongosh --port 27017");
  console.log(`2. Connect to the replica set: mongosh "${replicaSetUri()}"`);
  console.log("3. Run the tests: node test_replication.js");
  console.log("4. Stop the replica set: node shutdown_replica_set.js");
}

if (require.main === module) {
  setup().catch((error) => {
    console.error(`\n✗ Setup failed: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = {
  setup,
  REPLICA_SET_NAME,
  MEMBERS,
  DATA_ROOT,
  LOG_ROOT,
  replicaSetUri,
  directUri,
  withMember,
  probe,
  waitForMongod,
  startMongod,
  shutdownMember,
  waitForPrimary,
  getConfig,
  reconfigure,
  sleep,
};
