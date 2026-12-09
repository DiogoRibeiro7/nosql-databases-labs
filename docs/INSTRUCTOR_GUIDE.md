# Instructor Guide

How to run the NoSQL Databases course with this repository: preparing the
environment, teaching each lab, grading group work and checking that the labs
still run. Every command below exists in this repository; run `yarn help` for
the full list.

## Course structure

- **5 core labs** (`labs/lab01_intro` to `labs/lab05_replication`), one per module of the [syllabus](../syllabus.md).
- **Extra labs** (`labs/lab_extra`): transactions, sharding and indexing for faster groups.
- **Modern features lab** (`labs/lab_modern_features`): change streams, time series, Atlas Search, GridFS.
- **Group project** (`group-work/`): the assessed deliverable, see the [project guidelines](../group-work/instructions/project_guidelines.md).
- **Practice sets** (`exercises/`, `labs/practice_exercices`, `labs/challenges`): optional self-study.

## Before the semester

1. **Check the labs on a current MongoDB.** CI runs every lab script on MongoDB 7.0 and 8.0
   (workflow *Lab Scripts*). Locally, with a server running:

   ```bash
   corepack enable && yarn install
   yarn test:labs      # lab test suites (Labs 01-05; Lab 05 is skipped without a replica set)
   yarn check:labs     # every mongosh and Node.js script in Labs 01-04 and the crash course
   ```

   Lab 05 starts its own replica set on ports 27017-27019, so stop the standalone server first
   and run it separately: `yarn check:labs lab05` (it starts, drills and stops the replica set).

2. **Choose the student environment.**
   - *Local install* (default in the lab READMEs): MongoDB Community, mongosh and the Database Tools.
   - *Docker*: `docker compose up -d` starts MongoDB with the sample data, see [DOCKER_SETUP.md](../DOCKER_SETUP.md).
   - *Atlas M0*: a free cluster per student or group; Atlas Search and Vector Search in the modern features lab need it.

3. **Verify one machine end to end** with `yarn verify:setup`, which checks Node.js, MongoDB and the datasets.

4. **Prepare group work.** Students fork the repository and open a pull request with their group folder;
   the structure is in [group-work/README.md](../group-work/README.md) and the
   [submission guide](../group-work/instructions/submission_guide.md).

## Teaching each lab

### Lab 01: Introduction (4 hours)

**Learning Objectives:**

- Install and configure MongoDB
- Execute CRUD operations
- Import/export data
- Create basic indexes

**Teaching Tips:**

- Start with MongoDB architecture overview
- Live demo each CRUD operation
- Common mistakes: forgetting to switch databases, JSON syntax errors

**Assessment Points:**

- Can students insert and query data? (30%)
- Do they understand database/collection concepts? (30%)
- Can they import the sample data? (20%)
- Basic indexing understanding? (20%)

### Lab 02: Data Modeling (5 hours)

**Learning Objectives:**

- Design document schemas
- Choose between embedding/referencing
- Implement validation rules

**Teaching Tips:**

- Use real-world examples (e-commerce, social media)
- Diagram embedding vs referencing tradeoffs
- Discuss the 16MB document limit

**Assessment Points:**

- Schema design appropriateness (40%)
- Justification of design choices (30%)
- Validation rules implementation (30%)

### Lab 03: Advanced Queries (5 hours)

**Learning Objectives:**

- Complex query operators
- Performance optimization
- Text and geospatial searches

**Teaching Tips:**

- Build queries incrementally
- Always show explain() output
- Demonstrate index impact on performance

**Assessment Points:**

- Query correctness (30%)
- Performance optimization (30%)
- Use of appropriate operators (20%)
- Index strategy (20%)

### Lab 04: Aggregation (6 hours)

**Learning Objectives:**

- Build aggregation pipelines
- Data transformation and analytics
- Window functions and facets

**Teaching Tips:**

- Start with simple pipelines, add stages gradually
- Visualize pipeline flow on whiteboard
- Show real analytics use cases

**Assessment Points:**

- Pipeline correctness (40%)
- Appropriate stage usage (30%)
- Performance considerations (30%)

### Lab 05: Replication (4 hours)

**Learning Objectives:**

- Configure replica sets
- Understand failover
- Read/write concerns

**Teaching Tips:**

- Demonstrate failover live
- Explain CAP theorem implications
- Show replication lag effects

**Assessment Points:**

- Replica set configuration (40%)
- Understanding of consistency levels (30%)
- Failover handling (30%)

## Grading

### Group submissions

```bash
yarn grade:all                  # grade every group folder
yarn grade:group group_01       # grade one group
yarn grade:report               # write the grade report
yarn monitor:progress           # progress overview across groups
node scripts/validate_groups.js # structural checks (README, queries, data)
```

Deadlines, peer review and submission history have their own scripts in
`group-work/scripts/` (`deadline_tracker.js`, `peer_review_system.js`,
`submission_versioning.js`); run any of them with `--help`.

CI also seeds each group's database and runs its first query scripts
(job *Group MongoDB Tests* in the CI workflow, one job per `group_*` folder it finds), so a broken
submission shows up on its pull request.

### After grading: archive the edition

Run **Actions → Archive Group Work** with the edition's name (for example `2025-26`). It tags the
repository as `group-work-<edition>`, pushes a branch that removes the group folders and empties
the member list, and links the pull request in the run summary. Past editions are listed in
[group-work/ARCHIVE.md](../group-work/ARCHIVE.md).

### Lab submission rubric

| Criterion         | Excellent (90-100%)            | Good (70-89%)                | Needs Work (< 70%)      |
| ----------------- | ------------------------------ | ---------------------------- | ----------------------- |
| **Functionality** | All tasks complete and working | Most tasks complete          | Many tasks incomplete   |
| **Code Quality**  | Clean, well-organized          | Generally good, minor issues | Messy, hard to follow   |
| **Performance**   | Optimized queries/indexes      | Adequate performance         | Poor performance        |
| **Documentation** | Comprehensive comments/README  | Basic documentation          | Little/no documentation |

## Adjusting difficulty

### For beginners

- Provide starter code templates
- Add more guided exercises
- Extend time limits
- Allow pair programming
- Focus on Labs 1-3

### For advanced students

- Remove scaffolding
- Add performance requirements
- Require optimization proofs
- Include Extra Labs
- Add competitive elements

## Adding a lab

Follow [extending_lab_framework.md](extending_lab_framework.md): create the lab folder, register it in
`labs/MANIFEST.json`, add its scripts to `scripts/check_lab_scripts.sh` and its tests to
`scripts/run_lab_tests.js` so CI covers it.

## Teaching practices

### Effective Teaching Strategies

1. **Live Coding**: Demonstrate concepts in real-time
2. **Think Aloud**: Verbalize problem-solving process
3. **Peer Review**: Students review each other's schemas
4. **Real Data**: Use interesting, relatable datasets
5. **Incremental Complexity**: Build solutions step-by-step

### Managing Large Classes

- Use teaching assistants for lab support
- Create FAQ document from common questions
- Set up office hours schedule
- Use automated grading where possible
- Create video walkthroughs for complex topics

### Encouraging Engagement

- **Gamification**: Leaderboards for query performance
- **Competitions**: Fastest aggregation pipeline
- **Show & Tell**: Students present solutions
- **Real Projects**: Connect to actual applications
- **Industry Speakers**: Invite MongoDB experts

## Resources

- [MongoDB Manual](https://www.mongodb.com/docs/manual/)
- [MongoDB University](https://learn.mongodb.com/)
- [MongoDB for Academia](https://www.mongodb.com/academia)
- [Community Forums](https://www.mongodb.com/community/forums/)

## Support

- Bugs and missing instructions: [GitHub Issues](https://github.com/DiogoRibeiro7/nosql-databases-labs/issues)
- Questions about the labs: [GitHub Discussions](https://github.com/DiogoRibeiro7/nosql-databases-labs/discussions)
- Contact: Diogo Ribeiro, dfr@esmad.ipp.pt
