![image](https://user-images.githubusercontent.com/38021615/66250308-be901380-e6f5-11e9-90cf-e53c90735e24.png)

# NoSQL Databases - Practical Labs (`nosql-databases-labs`)

[![CI](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/ci.yml/badge.svg)](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/ci.yml)
[![Dataset Consistency](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/dataset-consistency.yml/badge.svg)](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/dataset-consistency.yml)
[![Security Scans](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/security-scans.yml/badge.svg)](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/security-scans.yml)
[![Lab Scripts](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/labs.yml/badge.svg)](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/labs.yml)
[![Docs Site](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/docs-site.yml/badge.svg)](https://diogoribeiro7.github.io/nosql-databases-labs/)
[![Docs Lint](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/docs-lint.yml/badge.svg)](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/docs-lint.yml)
[![Release & Version Control](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/release.yml/badge.svg)](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/release.yml)
[![Version Preview](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/version-preview.yml/badge.svg)](https://github.com/diogoribeiro7/nosql-databases-labs/actions/workflows/version-preview.yml)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-026e00?logo=node.js&logoColor=white)](#tooling--setup-checklist)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)](#tooling--setup-checklist)
[![Codecov](https://codecov.io/gh/diogoribeiro7/nosql-databases-labs/branch/main/graph/badge.svg)](https://codecov.io/gh/diogoribeiro7/nosql-databases-labs)

**Documentation site:** <https://diogoribeiro7.github.io/nosql-databases-labs/> (labs, setup, group project and instructor guides in one place).

Hands-on home for the NoSQL Databases course. Clone the repo, run the mongosh-first lab scripts, and document your findings inside each lab folder. Every lab ships with import scripts, tests, and optional practice exercises. Use this README as your quick reference while lab READMEs dive into specifics.

> **Quick Navigation**
>
> - Essential tooling & setup checklist
> - Lab overview (Labs 01-05 + Modern Features + Practice Sets)
> - Data catalog (`data/`)
> - Testing, submissions, and collaboration workflow
> - Remember: use the [Issues](https://github.com/diogoribeiro7/nosql-databases-labs/issues) tab for bugs/requests and the [Discussions](https://github.com/diogoribeiro7/nosql-databases-labs/discussions) tab to ask questions or share solutions with the instructor/TAs. Always review [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) before posting.

---

## 1. Learning goals

By completing these labs, you should be able to:

- Understand the key differences between relational and NoSQL databases.
- Design schemas for document, key-value, column-family, and/or graph databases.
- Implement typical operations: CRUD, indexing, aggregation, and simple analytics.
- Reason about consistency, replication, and sharding in NoSQL systems.
- Evaluate trade-offs between modeling choices and query performance.

The exact topics and depth may vary by edition of the course; see `syllabus.md` if provided.

---

## 2. Tooling & Setup Checklist

| Tool                                | Purpose                                                          |
| ----------------------------------- | ---------------------------------------------------------------- |
| MongoDB Community Edition 7.0 / 8.0 | Run local single instances + replica sets (CI tests both)        |
| mongosh                             | Primary interface (all `solutions.js` scripts are mongosh-based) |
| MongoDB Database Tools              | `mongoimport`, `mongorestore`, `mongodump`, etc.                 |
| Node.js 20+ (optional)              | Helper scripts, Node.js versions of the labs, tests              |
| Git + Editor                        | Manage submissions, edit scripts, take notes                     |

### First-Time Setup

```bash
git clone --depth 1 https://github.com/diogoribeiro7/nosql-databases-labs.git   # --depth 1 skips old history and datasets
cd nosql-databases-labs
corepack enable    # once per machine; activates the Yarn version pinned in package.json
yarn install       # optional, needed for the Node.js scripts, lint and tests
```

- Copy `.env.example` files where applicable (e.g., `labs/lab_modern_features/.env.example` -> `.env`).
- Start MongoDB locally or `docker compose up` if you prefer containers.
- Import starter data via `mongosh labs/<lab>/import_data*.js`.
- Read [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) before making contributions or opening PRs.

---

## 3. Repository Structure (What Matters Where)

```
nosql-databases-labs/
|-- README.md
|-- syllabus.md
|-- data/                 # sample datasets (JSON, NDJSON, BSON)
|-- docs/                 # guides, theory primers, instructor guide
|-- exercises/            # optional practice sets + solutions
|-- group-work/           # group project folders
|   |-- instructions/     # project_guidelines.md, submission_guide.md
|-- labs/
|   |-- lab01_intro/
|   |-- lab02_modeling/
|   |-- lab03_queries/
|   |-- lab04_aggregation/
|   |-- lab05_replication/
|   |-- lab_extra/        # transactions, sharding, indexing
|   |-- lab_modern_features/
|   |-- mongoDb_crash_course/
|   |-- challenges/ practice_exercices/
|-- sebenta/              # course notes and command cheatsheet (PDF)
|-- scripts/              # setup, data and test helpers
```

Each lab folder contains:

1. `README.md`, `NOTES.md`, and exercise markdowns.
2. Mongosh-first scripts (`import_data*.js`, `queries_mongosh.js`, `solutions.js`).
3. Automated tests (Node or mongosh) invoked by GitHub Actions + `yarn test:labs`.

### 3.1 Visual Repository Map

```mermaid
graph TD
    root((nosql-databases-labs))

    subgraph "Learning Resources"
        docs[docs/ - guides & theory primers]
        exercises[exercises/ - practice sets]
        data[data/ - sample datasets]
        sebenta[sebenta/ - syllabus companion]
    end

    subgraph "Hands-on Work"
        labs[labs/ - Lab 01-05 + modern tracks]
        lab01[lab01_intro]
        lab02[lab02_modeling]
        lab03[lab03_queries]
        lab04[lab04_aggregation]
        lab05[lab05_replication]
        modern[lab_modern_features]
        group[group-work/ - team deliverables]
        faker[mongodb-faker-generator/ - Python dataset builder]

        labs --> lab01
        labs --> lab02
        labs --> lab03
        labs --> lab04
        labs --> lab05
        labs --> modern
    end

    subgraph "Automation & QA"
        scripts[scripts/ - CLI + validation helpers]
        tests[tests/ - unit tests + shared test framework]
        workflows[.github/workflows/ - CI pipelines]
    end

    root --> docs
    root --> exercises
    root --> data
    root --> sebenta
    root --> labs
    root --> group
    root --> faker
    root --> scripts
    root --> tests
    root --> workflows
```

---

## 4. Getting Started

### 4.1. Clone the Repository

```bash
# Clone the repository
git clone https://github.com/diogoribeiro7/nosql-databases-labs.git
cd nosql-databases-labs
```

### 4.2. Import Sample Data

Before starting the labs, import the sample datasets into MongoDB:

1. **Quick Start**: See the [MongoDB Data Import Instructions](./instructions.md) for detailed guidance.
2. **Example**: Import a dataset using mongoimport:
   ```bash
   mongoimport --db training --collection books --file data/datasets/books.json --jsonArray
   ```

### 4.3. Working on Labs

| Lab                        | Folder                      | Core Topics                                                      | Quick Start                                                                                                                      |
| -------------------------- | --------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Lab 01 - Intro & Setup     | `labs/lab01_intro/`         | CRUD, indexing, mongosh basics                                   | `mongosh labs/lab01_intro/solutions.js`                                                                                          |
| Lab 02 - Data Modeling     | `labs/lab02_modeling/`      | Embedding vs referencing, validation, perf                       | `mongosh labs/lab02_modeling/solutions.js`                                                                                       |
| Lab 03 - Queries & Indexes | `labs/lab03_queries/`       | Aggregations, explain plans, perf harness                        | `mongosh labs/lab03_queries/solutions.js`                                                                                        |
| Lab 04 - Aggregation       | `labs/lab04_aggregation/`   | Multi-stage analytics, window functions                          | `mongosh labs/lab04_aggregation/solutions.js`                                                                                    |
| Lab 05 - Replication       | `labs/lab05_replication/`   | Replica set setup, failover drills                               | `cd labs/lab05_replication && node setup_replica_set.js` (stop the Lab 01-04 server first)                                       |
| Modern Features Lab        | `labs/lab_modern_features/` | Change streams, time-series, Atlas/Vector Search, GridFS, Charts | `cd labs/lab_modern_features && npm install && node setup/initialize_data.js && mongosh exercises/01_change_streams/solution.js` |
| MongoDB Crash Course       | `labs/mongoDb_crash_course/` | Seed/reset demo DB, CRUD patterns, aggregation & indexes         | `mongosh labs/mongoDb_crash_course/01setup.mongodb.js` followed by the numbered `.mongodb.js` walkthrough scripts                |

Each lab also has optional practice exercises documented in `exercises/` with corresponding solutions in `exercises/solutions/` for self-paced students.

### 4.4. Performance Expectations

Each lab includes target data sizes, latency goals, and timing budgets so you can verify your environment before tackling the deeper exercises. Review [`docs/performance_expectations.md`](docs/performance_expectations.md) for the per-lab checklist and link it from your lab notes when reporting metrics.

### 4.5. Testing & Validation

Automated test suites exist for Labs 01-05. Run them locally with:

```bash
yarn test:labs     # lab test suites
yarn check:labs    # runs every mongosh and Node.js script in Labs 01-04
yarn check:labs lab05   # Lab 05: starts a replica set on 27017-27019, runs the drills, stops it
```

See [`docs/testing_framework.md`](docs/testing_framework.md) for per-lab commands, advanced benchmarks, and CI integration details.

### 4.6. Extending the Lab Framework

Instructors or contributors who want to add new labs should follow [`docs/extending_lab_framework.md`](docs/extending_lab_framework.md). It covers directory structure, README expectations, starter data/scripts, and how to update repository metadata when introducing additional content.

### 4.7. Self-Paced Learning Paths

Not sure what to tackle next? Follow the recommended sequences in [`docs/self_paced_paths.md`](docs/self_paced_paths.md). It outlines the core labs, advanced tracks, modern features lab, and optional projects.

### 4.8. Feedback & Collaboration

- **Issues:** Report bugs/missing instructions or propose enhancements via the [Issues tab](https://github.com/diogoribeiro7/nosql-databases-labs/issues). Tag the relevant lab (`lab03`, `docs`, `data`, etc.) so maintainers triage quickly.
- **Discussions:** Ask conceptual questions, share your solutions, or suggest improvements in the [Discussions tab](https://github.com/diogoribeiro7/nosql-databases-labs/discussions). The instructor and TAs monitor these threads and often highlight best practices. Always search existing threads before opening a new one.
- **Code of Conduct:** All interactions must follow [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md).

---

## 5. Available Datasets

See `data/README.md` for an overview of the bundled JSON/NDJSON/BSON datasets: MongoDB's sample databases (sample_airbnb, sample_mflix, sample_supplies and more), `datasets/`, Sakila and the Colorado scooters. Datasets no lab used moved to the data platform, see [Moved datasets](data/README.md#moved-datasets).  
Remember to run the data smoke tests (`yarn test:data`) any time you pull new changes so data integrity issues are caught early.

---

## 6. Tooling & Quality Checks

```bash
yarn install
yarn lint
yarn test:data
yarn test:labs
yarn check:labs
```

`yarn test` runs lint, the data smoke tests and the unit tests. CI runs the same checks, then starts MongoDB 7.0 and 8.0 and runs every lab script; a script that fails turns the *Lab Scripts* badge red. If you add/remove data files, update `scripts/data-manifest.json` so the smoke tests remain accurate.

---

## 7. Contributing & Pull Requests

- Read [`CONTRIBUTING.md`](./CONTRIBUTING.md) for workflow, tooling, and submission standards.
- Review the detailed [Pull Request Guide](./pull_requests.md) and use the template stored in `.github/PULL_REQUEST_TEMPLATE.md`.
- Follow the [Code of Conduct](./CODE_OF_CONDUCT.md) in every interaction.
- Group deliverables must follow the structure defined in [`group-work/README.md`](./group-work/README.md).
- When filing issues, select the appropriate template under `.github/ISSUE_TEMPLATE/`.

---

## 8. License

This repository is provided under the MIT License. See [`LICENSE`](LICENSE) for details.

---

## 9. Instructor & Support

**Diogo Ribeiro**  
GitHub: [@diogoribeiro7](https://github.com/diogoribeiro7) · dfr@esmad.ipp.pt

Need help?

- Open a [Discussion](https://github.com/diogoribeiro7/nosql-databases-labs/discussions) for conceptual questions or lab clarifications.
- File an [Issue](https://github.com/diogoribeiro7/nosql-databases-labs/issues) if you find bugs or have feature requests.
- Mention lab number + reproduction steps when asking for assistance.
