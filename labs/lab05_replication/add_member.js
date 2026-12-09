/**
 * Lab 05 - Add (or remove) a replica set member (Task 5.3)
 *
 *   node add_member.js --port 27020           # start mongod on 27020 and add it
 *   node add_member.js --port 27020 --remove  # remove it from the set and stop it
 *
 * The new member starts empty and copies everything from the others (initial
 * sync) before it becomes a SECONDARY. It joins with priority 0 and votes 0:
 * a fourth voting member would make an even-sized set, which raises the
 * majority to 3 without surviving any more failures.
 */

const { MongoClient } = require("mongodb");
const {
  replicaSetUri,
  probe,
  startMongod,
  shutdownMember,
  getConfig,
  reconfigure,
  sleep,
  REPLICA_SET_NAME,
} = require("./setup_replica_set");

function parsePort(argv) {
  const index = argv.findIndex((arg) => arg === "--port" || arg.startsWith("--port="));
  if (index === -1) return 27020;
  const value = argv[index].includes("=") ? argv[index].split("=")[1] : argv[index + 1];
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error(`Invalid port "${value}"`);
  }
  return port;
}

async function waitForState(client, host, wanted, timeoutMs = 120000) {
  const deadline = Date.now() + timeoutMs;
  let last = "";
  while (Date.now() < deadline) {
    const status = await client.db("admin").command({ replSetGetStatus: 1 });
    const member = status.members.find((m) => m.name === host);
    if (member && member.stateStr !== last) {
      last = member.stateStr;
      console.log(`  ${host}: ${last}`);
    }
    if (member && member.stateStr === wanted) return;
    await sleep(1000);
  }
  throw new Error(`${host} did not reach ${wanted} within ${timeoutMs / 1000}s`);
}

async function addMember(client, port) {
  const host = `localhost:${port}`;
  const config = await getConfig(client);

  if (config.members.some((member) => member.host === host)) {
    console.log(`${host} is already in the replica set.`);
  } else {
    const hello = await probe(port);
    if (hello && hello.setName !== REPLICA_SET_NAME) {
      throw new Error(`Port ${port} is used by another mongod. Pick a free port.`);
    }
    if (!hello) {
      console.log(`Starting mongod on port ${port}...`);
      await startMongod(port);
    }

    const nextId = Math.max(...config.members.map((member) => member._id)) + 1;
    config.members.push({ _id: nextId, host, priority: 0, votes: 0 });
    await reconfigure(client, config);
    console.log(`✓ Added ${host} (priority 0, votes 0)`);
  }

  console.log("\nWaiting for initial sync to finish...");
  await waitForState(client, host, "SECONDARY");

  const after = await getConfig(client);
  console.log("\nMembers now:");
  after.members.forEach((member) =>
    console.log(`  ${member.host}  priority=${member.priority}  votes=${member.votes}`)
  );
}

async function removeMember(client, port) {
  const host = `localhost:${port}`;
  const config = await getConfig(client);
  const before = config.members.length;
  config.members = config.members.filter((member) => member.host !== host);

  if (config.members.length === before) {
    console.log(`${host} is not in the replica set.`);
  } else {
    await reconfigure(client, config);
    console.log(`✓ Removed ${host} from the replica set`);
  }

  if (await shutdownMember(port)) {
    console.log(`✓ Stopped mongod on port ${port}`);
  }
}

async function main() {
  const port = parsePort(process.argv.slice(2));
  const client = new MongoClient(replicaSetUri(), { serverSelectionTimeoutMS: 10000 });

  try {
    await client.connect();
    if (process.argv.includes("--remove")) {
      await removeMember(client, port);
    } else {
      await addMember(client, port);
    }
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(`✗ ${error.message}`);
  process.exitCode = 1;
});
