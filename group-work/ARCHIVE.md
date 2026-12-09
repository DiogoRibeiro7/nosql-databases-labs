# Archived Editions

When an edition is graded, run **Actions → Archive Group Work** with its name (for example
`2025-26`). The workflow tags the repository as `group-work-<edition>`, so every submission and the
member list stay browsable under that tag, and pushes a branch that removes the group folders for
the next edition. It adds a line below and links the pull request in its run summary.

Browse a tag on GitHub, or restore a folder locally with
`git checkout group-work-2025-26 -- group-work/group_05`.

