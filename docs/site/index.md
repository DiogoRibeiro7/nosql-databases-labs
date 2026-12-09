---
hide:
  - navigation
  - toc
---

<div class="hero" markdown>

# NoSQL Databases Labs

Hands-on MongoDB for the NoSQL Databases course: from the first `find()` to data modelling,
indexes, aggregation pipelines and a three-member replica set. Every lab script is tested on
MongoDB 7.0 and 8.0.

[Start with Lab 01](labs/lab01/index.md){ .md-button .md-button--primary }
[Set up your machine](getting-started/setup.md){ .md-button }

</div>

<div class="grid cards" markdown>

-   :material-flask-outline:{ .lg .middle } **Labs**

    ---

    Five core labs (introduction, modelling, queries, aggregation, replication), plus
    transactions, sharding and MongoDB's newer features.

    [:octicons-arrow-right-24: Lab 01](labs/lab01/index.md)

-   :material-account-group-outline:{ .lg .middle } **Group project**

    ---

    The assessed project: folder layout, guidelines, project ideas and how to hand in through a
    pull request.

    [:octicons-arrow-right-24: Project guide](group-project/index.md)

-   :material-school-outline:{ .lg .middle } **Instructors**

    ---

    Running the course: environments, grading scripts, archiving an edition and the CI that
    checks the labs.

    [:octicons-arrow-right-24: Instructor guide](instructors/index.md)

</div>

## The labs

| Lab | Topic | You will |
| --- | --- | --- |
| [Lab 01](labs/lab01/index.md) | Introduction | Import a dataset, run CRUD queries, create a first index |
| [Lab 02](labs/lab02/index.md) | Data modelling | Embed or reference, validate documents with `$jsonSchema` |
| [Lab 03](labs/lab03/index.md) | Queries and indexes | Query `sample_mflix`, read explain plans, build compound and text indexes |
| [Lab 04](labs/lab04/index.md) | Aggregation | Write pipelines with `$group`, `$lookup` and window functions |
| [Lab 05](labs/lab05/index.md) | Replication | Run a replica set, test read preferences and write concerns, survive a failover |
| [Extra labs](labs/extra/index.md) | Transactions, sharding, indexing | Go further once the core labs are done |
| [Modern features](labs/modern-features/index.md) | Change streams, time series, search | Use MongoDB features beyond the core API |

New to MongoDB? Start with the [crash course](practice/crash-course.md), then
[set up your machine](getting-started/setup.md).
