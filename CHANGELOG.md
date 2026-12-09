# Changelog

All notable changes to this project are documented in this file. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Releases are made by the **Release and Version Control** workflow (Actions → Run workflow). It
reads the conventional-commit prefixes since the last tag (`feat` → minor; `fix`, `docs`,
`chore`, `deps` → patch; `!` or `BREAKING CHANGE` → major), adds the entry below, tags the
release and publishes it on GitHub.

## [v2.0.0] - 2026-02-01

### Features

- realucação do ficheiro (#94) (87767ea)
- create group 18 files (#77) (67335db)

### Fixes

- resolve CI/CD issues - yarn lockfile and code formatting (b3be42f)
- revert to Yarn 1 compatible lockfile for CI/CD compatibility (2359dac)
- migrate to Yarn 4 and remove npm lockfile conflicts (07bf46b)
- minor clean of artifacts (e7abef8)
- Remove docker-compose.yml deprecated version line (#85) (b7bac45)

### Documentation

- create practical work instructions document for student groups (#73) (31f709c)

### CI and tooling

- add issues write permission for PR comments (e56038a)
- update to codecov-action@v5 for test results (4cfa9dd)
- create group 16 initial commit (#79) (a5346fc)

### Dependencies

- bump prettier from 3.8.0 to 3.8.1 (#105) (c67b2aa)
- bump globals from 17.0.0 to 17.1.0 (#106) (2ab59e1)
- bump prettier from 3.7.4 to 3.8.0 (#82) (77b1974)
- bump bson from 7.0.0 to 7.1.1 (#83) (ad311a9)

### Other

- Group05 Final Submission (#95) (acf8722)
- Final Submission group 06 (#98) (7342690)
- Group 14 Final (#99) (da9aeb2)
- [Group 22] MongoDB NoSQL Project Submission (#101) (7b563c9)
- group_17: completed project (#102) (5148bb5)
- Finalize Staybook MongoDB project with queries, indexes, tests and documentation (#100) (47c0dcf)
- Group 19 final submission (#104) (e8f6281)
- Group_13 (#97) (8a3753e)
- Mini-Project - Group 01 (#93) (85a0b6d)
- Grupo 04 (#91) (a7bb45c)
- Group12 FoodExpress Delivery System (#107) (38f1496)
- Group 18 project (#92) (6b73804)
- Entrega Projeto Final MongoDB  (#103) (e33888d)
- Group 20 pull request creation (#78) (f81d1d3)
- Group 10 (#90) (f8f6c3e)
- Grupo08 (#81) (cf36067)
- Entrega do Grupo 9 (#96) (8e20551)
- Submit Practical Work - (group_02) (#76) (c1bf70b)
- Group 03 (#87) (ebec8d7)
- Example project (#75) (67b54d3)
- Work group (#74) (ccb8d23)
- group_10 (#72) (e010ede)

## [v1.1.1] - 2026-01-07

### Fixes

- fix issues with coverage (06e9237)
- fix realease tags to work only on manual dispatch (e1e7d75)

### Other

- dev to main v1.1.0 (#65) (#68) (552f8e3)
- dev to main v1.1.0 (#65) (b7979d1)
- Release/v1.1.0 (#64) (db2aefa)
- Release v1.0.1 (#59) (3ff55ca)
- dev to main (#50) (7ce526d)

## [v1.1.0] - 2026-01-07

### Other

- Release fic (#60) (4113bac)

## [v1.0.1] - 2026-01-07

### Features

- standardize group solution templates and archive legacy files (6f7867b)
- add software engineering standar report (7fccf2c)
- test version control (8bedf32)
- add lab 3, 4 and 5 (1a6e01a)
- add sakila sql and json files (dc33c77)
- initial commit - MongoDB faker data generator (a1df2bd)
- add more data collections (e060fff)
- add lab02 modelling mongo db (#8) (ee74c69)
- Initial commit (4cef481)

### Fixes

- sanitize release workflow commit parsing (1f24a56)
- fix work group folders (dec894b)
- fix prettier (b7a9e0a)
- fix readme (c2de2ee)

### Documentation

- add file usage guides for Node.js vs mongosh distinction (52bcf4b)
- improvve documentation across the repo (#23) (39e090f)
- update data README to include airport dataset and commit conventions (0200764)
- update data README to include world-db dataset (99ac5b2)
- enhance MongoDB installation instructions for MacOS (#6) (c14f70f)
- Add LICENSE and MongoDB import documentation (3697a1d)
- Add MongoDB data import instructions and update README (85869ff)

### CI and tooling

- run release workflow on develop and auto-open PR (#56) (a755b57)
- run release workflow on develop and auto-open PR (#52) (f85f9f6)
- run release workflow on develop and auto-open PR (#51) (be7ac36)
- se report (2d44389)
- **deps**: bump the pip group across 2 directories with 1 update (#31) (73dce16)
- Add group-work directory with submission guidelines (2379844)
- solve issue with dependabot (05e5bce)
- add JS linting and dataset smoke tests to CI (5f36ad2)
- add GitHub Actions workflow for lab tests (1dcaa7a)
- add more databases (dbd6b49)

### Dependencies

- bump actions/checkout from 4 to 6 (#46) (b56d165)
- bump actions/setup-node from 4 to 6 (#45) (8dedd4a)
- bump actions/github-script from 7 to 8 (#44) (31b4381)
- bump globals from 16.5.0 to 17.0.0 (#43) (aaae851)
- bump dotenv from 16.6.1 to 17.2.3 (#38) (1e4ed86)
- bump actions/cache from 3 to 5 (#37) (e8362b0)
- bump actions/upload-artifact from 4 to 6 (#36) (983f349)
- bump codecov/codecov-action from 3 to 5 (#35) (09361d6)
- bump actions/setup-python from 5 to 6 (#34) (428cafd)
- bump github/codeql-action from 3 to 4 (#33) (f96388e)
- bump mongodb from 6.21.0 to 7.0.0 (#39) (e38200b)
- bump actions/checkout from 4 to 6 (#5) (108e86a)
- bump actions/setup-node from 4 to 6 (#4) (5a1c08d)

### Other

- Release fic (#58) (27825cb)
- Release fic (#57) (a3b8582)
- Ci release fix (#55) (048d4a3)
- Ci release fix (#54) (934c438)
- Ci release fix (#53) (88b1beb)
- dev to main (#49) (83b7a95)
- dev to main (#48) (ee9500d)
- dev to 🇶🇦  (#47) (a192585)
- v1.1.0 (#42) (225cb68)
- Group 09 (#41) (3563da2)
- dev to main (#40) (957206f)
- O que o professor pediu está aqui :) - Group 09 (#28) (d013e3c)
- Grupo 11 - Sistema Smart Parking (#32) (ab54b77)
- General improvements (#30) (9c2f374)
- Initial Commit grupo 04 (#19) (d834548)
- initial commit group 05 (#29) (5e311c6)
- INITIAL COMMIT GROUP_02 (#15) (bb9130c)
- add readme with instructions to load sakila (17241d3)
- initial commit group 07 (#25) (c163a07)
- Docs improvement (#24) (6c566a0)
- Create __init__.py (#22) (a99520d)
- inicial commit group 16 (#18) (5090d51)
- initial commit group14 (#16) (9d504f5)
- initial commit group 01 (#17) (5a5d1f2)
- initial commit group 23 (#13) (c7f073a)
- initial commit group 22 (#14) (e38ed65)
- initial commit group 17 (#20) (f7d3872)
- initial commit group 19 (#21) (d4c30a5)
- initial commit group_06 (#12) (baf7cba)
- Initital commit Group 03 (#11) (6b2fab5)
- Inicial commit group09 (#10) (399d8b8)
- Improvements (#7) (dd125da)
- Add files via upload (754e43f)
- Create README.md (#3) (352737b)
- Create README.md (#2) (f99984d)
- Clarify license statement in README.md (#1) (2a326e6)
- Initial commit (343713d)
