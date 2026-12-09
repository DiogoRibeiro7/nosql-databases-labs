# Data Directory

This directory contains various datasets and sample data collections used for NoSQL database labs, experiments, and benchmarks. The data is organized into different folders based on their source, purpose, or database type.

## Directory Structure

### Sample MongoDB Atlas Datasets

These are standard sample datasets provided by MongoDB Atlas for learning and testing purposes:

- **`sample_airbnb/`** - Airbnb listing and review data
- **`sample_analytics/`** - Financial and customer analytics data
- **`sample_geospatial/`** - Geographic and location-based data
- **`sample_mflix/`** - Movie database with reviews, users, and theaters
- **`sample_supplies/`** - Sales and supply chain data
- **`sample_training/`** - Training dataset with various collections
- **`sample_weatherdata/`** - Weather observation data

### Domain-Specific Datasets

- **`sakila-db/`** - MySQL Sakila sample database (converted to various formats)

  - Contains SQL schema and data files
  - Output folder with converted JSON/CSV files
  - Python conversion scripts

- **`ColoradoScooters/`** - Scooter rental/sharing data from Colorado

### Utility Datasets

- **`datasets/`** - Collection of various JSON datasets including:

  - Books, companies, countries data
  - City inspections
  - Obesity statistics
  - Product catalogs
  - User profiles


### Full datasets

The full datasets are **not** versioned in this GitHub repository.

- AirportDB (MySQL HeatWave JSONL/CSV): <https://drive.google.com/file/d/1Cq4tHKu-7qcmES1-xgsgtf_gf74BPunY/view?usp=sharing>

After downloading the archive, extract it. The extracted `AirportDB` folder should be placed inside the `data/` directory alongside other datasets.

### Moved datasets

In December 2026 the datasets that no lab, exercise or setup script used moved to the
[data platform](https://github.com/DiogoRibeiro7/data-platform-lab/blob/main/docs/nosql-teaching-datasets-proposal.md)
(about 370 MB): `DBEnvyLoad`, `GraphTest`, `airbnb_data`, `crunchbase`, `enron`, `food_express`,
`foodmart`, `medical_database`, `mongomart`, `movies_kaggle`, `nyse`, `practice_data`,
`sample_databases`, `wine_quality` and `world-db`. The platform keeps their inventory (paths,
sizes, SHA-256) in
[`configs/nosql-teaching-datasets-sources.json`](https://github.com/DiogoRibeiro7/data-platform-lab/blob/main/configs/nosql-teaching-datasets-sources.json).
Each folder is also an external record in the [data registry](https://github.com/DiogoRibeiro7/data)
(`external/nosql-labs-<folder>`), which keeps a private copy of its files in the registry's R2
bucket.

The files themselves stay in this repository's history at commit `406a8b1`. To get one back:

```bash
git fetch origin 406a8b1078c24a5891fb5e6ef8253a2b9f481697
git checkout 406a8b1078c24a5891fb5e6ef8253a2b9f481697 -- data/foodmart
```

`download_sample_databases.py` still rebuilds `sample_databases/` (Northwind, Chinook, IMDB,
Airbnb) from the public sources.

## Usage

These datasets are used for:

- Learning NoSQL database concepts
- Performance benchmarking
- Data modeling exercises
- Query optimization practice
- Migration and transformation examples
- Seeding MongoDB instances with rich synthetic data for labs (see below)

### Data validation and tooling

- Run `npm run test:data` (or `node scripts/data-smoke-test.js`) from the repo root to execute the dataset smoke tests.  
  This script counts every document in `data/datasets/` and BSON bundles such as `data/ColoradoScooters/` to ensure nothing is missing or corrupted.
- The `data/validation_schemas/` folder contains JSON Schema definitions that mirror what the smoke tests expect.
- Conversion helpers like `world-db/world_sql_to_csv_json.py` and `sakila-db/sql_to_csv_json.py` regenerate JSON/CSV exports from the upstream SQL dumps.
- For advanced demos, the `mongodb-faker-generator/` package can synthesize realistic `users`, `products`, `transactions`, and `logs` collections that feed several labs. See [mongodb-faker-generator/README.md](../mongodb-faker-generator/README.md) for regeneration instructions.

### Download helpers

If you need to refresh the datasets locally, use the scripts in this directory:

- `download_all_databases.sh` / `.bat` fetch every supported dataset.
- `download_simple.bat` downloads only the sample MongoDB archives for Windows labs.
- `download_sample_databases.py` is a cross-platform helper used by CI to verify mirrors.
Each script writes into the current `data/` directory, so run them from the repo root.

## Data Formats

Most datasets are available in:

- JSON format (for MongoDB and document databases)
- CSV format (for data import/export)
- SQL format (for relational database sources)

## Notes

- Some datasets may contain large files. Check file sizes before loading entire datasets into memory
- Sample datasets (prefixed with `sample_`) are optimized for educational purposes
- Production datasets may require preprocessing before use in exercises
