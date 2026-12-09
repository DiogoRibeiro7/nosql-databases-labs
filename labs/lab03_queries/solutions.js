// Lab 03 – Solutions runner (mongosh-compatible)
// Run via: mongosh labs/lab03_queries/solutions.js

// Paths are resolved from this file, so it works from the repo root or the lab folder.
const here = (file) => require("path").join(__dirname, file);

db = db.getSiblingDB("lab03_movies");

print("\n=== Import dataset ===");
load(here("import_data_mongosh.js"));

print("\n=== Data integrity tests ===");
load(here("test_lab03_mongosh.js"));

print("\n=== Aggregation/Query examples ===");
load(here("queries_mongosh.js"));

print("\nLab 03 solutions executed successfully.");
