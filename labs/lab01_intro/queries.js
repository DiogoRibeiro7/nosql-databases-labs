// Thin wrapper so README instructions (`mongosh --file queries.js`) work out of the box.
// The real logic lives in queries_mongosh.js to avoid duplicating the exercises.
load(require("path").join(__dirname, "queries_mongosh.js"));
