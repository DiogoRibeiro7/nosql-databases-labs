// Lab 04 - Solutions runner (mongosh)
// Run via: mongosh labs/lab04_aggregation/solutions.js   (or `mongosh --file solutions.js` from this folder)
//
// Imports the dataset into lab04_analytics and runs the reference pipelines.
// The Node.js test suite is separate: `node labs/lab04_aggregation/test_lab04.js`.

const here = (file) => require("path").join(__dirname, file);

print("\n=== Import dataset ===");
load(here("import_data_mongosh.js"));

print("\n=== Basic pipelines ===");
load(here("aggregation_basics_mongosh.js"));

print("\n=== Advanced pipelines ===");
load(here("aggregation_advanced_mongosh.js"));

print("\n=== Sales analytics ===");
load(here("sales_analytics_mongosh.js"));

print("\nLab 04 solutions executed successfully.");
