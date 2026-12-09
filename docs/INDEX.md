# 📚 MongoDB NoSQL Labs - Documentation Index

Welcome to the comprehensive documentation hub for the MongoDB NoSQL Databases Labs. This index organizes all documentation by audience and purpose.

---

## 🚀 Quick Start Guides

### For Students

- [**Main README**](../README.md) - Repository overview and quick start
- [**Setup Guide**](SETUP_GUIDE.md) - Choose your setup path (Docker, Local, Cloud)
- [**Troubleshooting**](../TROUBLESHOOTING.md) - Common issues and solutions
- [**Learning Paths**](self_paced_paths.md) - Self-paced learning progressions

### For Instructors

- [**Instructor Guide**](INSTRUCTOR_GUIDE.md) - Course customization and grading
- [**Syllabus**](../syllabus.md) - Course structure and objectives
- [**Group Work Guide**](../group-work/README.md) - Managing team assignments

### For Contributors

- [**Contributing Guide**](../CONTRIBUTING.md) - How to contribute
- [**Code of Conduct**](../CODE_OF_CONDUCT.md) - Community guidelines
- [**Extending Framework**](extending_lab_framework.md) - Adding new content

---

## 📖 Learning Resources

### Theory & Concepts

- [**Theory Primers**](theory_primers/) - Visual guides to core concepts
  - [Document Databases](theory_primers/01_document_databases.md)
  - [Data Modeling](theory_primers/02_data_modeling_tradeoffs.md)
- [**Course notes (sebenta, PDF)**](../sebenta/sebenta.pdf) - Full course text
- [**Query Optimization**](QUERY_OPTIMIZATION.md) - Indexes, explain plans, query shapes

### Practical Guides

- [**Real-World Scenarios**](real_world_scenarios.md) - Business use cases
- [**Skills Matrix**](skills_matrix.md) - Skills developed per lab
- [**Lab Manifest**](../labs/MANIFEST.json) - Prerequisites and progression per lab

---

## 🧪 Lab Documentation

### Core Labs (Required)

1. [**Lab 01: Introduction**](../labs/lab01_intro/README.md)
   - Basic CRUD operations
   - Data import/export
   - [Practice Exercises](../exercises/lab01_intro.md)
   - [Solutions](../exercises/solutions/lab01_intro.md)

2. [**Lab 02: Data Modeling**](../labs/lab02_modeling/README.md)
   - Schema design patterns
   - Embedded vs referenced
   - [Practice Exercises](../exercises/lab02_modeling.md)
   - [Solutions](../exercises/solutions/lab02_modeling.md)

3. [**Lab 03: Advanced Queries**](../labs/lab03_queries/README.md)
   - Complex queries
   - Performance optimization
   - [Practice Exercises](../exercises/lab03_queries.md)
   - [Solutions](../exercises/solutions/lab03_queries.md)

4. [**Lab 04: Aggregation**](../labs/lab04_aggregation/README.md)
   - Pipeline operations
   - Analytics patterns
   - [Practice Exercises](../exercises/lab04_aggregation.md)
   - [Solutions](../exercises/solutions/lab04_aggregation.md)

5. [**Lab 05: Replication**](../labs/lab05_replication/README.md)
   - Replica sets
   - High availability
   - [Practice Exercises](../exercises/lab05_replication.md)
   - [Solutions](../exercises/solutions/lab05_replication.md)

### Advanced Labs (Optional)

- [**Modern Features Lab**](../labs/lab_modern_features/README.md)
  - Change Streams
  - Time-Series Collections
  - Atlas Search
  - Vector Search
  - GridFS
  - MongoDB Charts
  - [Integration Guide](modern_features_integration.md)

### Extra Labs

- [**Transactions**](../exercises/lab_extra.md#transactions-track)
- [**Sharding**](../exercises/lab_extra.md#sharding-track)
- [**Advanced Indexing**](../exercises/lab_extra.md#indexing-track)

---

## 🛠️ Technical Documentation

### Setup & Configuration

- [**Docker Setup**](../DOCKER_SETUP.md) - Containerized environment
- [**Environment Variables**](../.env.template) - Configuration template
- [**Windows Notes**](../WindowsInstructions.md) - Running the labs on Windows

### Data & Schemas

- [**Data Dictionary**](../data/DATA_DICTIONARY.md) - Dataset schemas
- [**Sample Data README**](../data/README.md) - Available datasets
- [**Validation Schemas**](../data/validation_schemas/dataset_schemas.js) - `$jsonSchema` validators for the datasets
- [**Import Instructions**](../instructions.md) - `mongoimport` / `mongorestore` recipes

### Testing & Validation

- [**Testing Framework**](testing_framework.md) - Test architecture
- [**Performance Expectations**](performance_expectations.md) - Data sizes and timing budgets per lab
- [**Lab Checklist**](lab-checklist.md) - What every lab folder should contain

---

## 📊 Project Management

### Development

- [**Lab Manifest**](../labs/MANIFEST.json) - Lab metadata registry
- [**Changelog**](../CHANGELOG.md) - Release history

### Group Work

- [**Group Work Guide**](../group-work/README.md) - Folder structure and pull request workflow
- [**Project Guidelines**](../group-work/instructions/project_guidelines.md) - Project scope and grading
- [**Submission Guide**](../group-work/instructions/submission_guide.md) - How to hand in
- [**Grading scripts**](INSTRUCTOR_GUIDE.md#grading) - Auto-grader, deadlines, peer review

---

## 🔍 Quick References

- [**FAQ**](FAQ.md) - Frequently asked questions
- [**Commands Cheatsheet (PDF)**](../sebenta/mongo_commands_cheatsheet_full.pdf) - Common MongoDB commands
- [**mongosh Practice**](../exercises/mongo_db_practice_shell.md) - Shell drills

---

## 📞 Support & Help

- **Issues**: [GitHub Issues](https://github.com/DiogoRibeiro7/nosql-databases-labs/issues)
- **Discussions**: [GitHub Discussions](https://github.com/DiogoRibeiro7/nosql-databases-labs/discussions)
- **Contact**: Diogo Ribeiro, dfr@esmad.ipp.pt

---

## 🗺️ Navigation

- [← Back to Main README](../README.md)
- [→ Start with Lab 01](../labs/lab01_intro/README.md)
- [↑ Top of Page](#-mongodb-nosql-labs---documentation-index)
