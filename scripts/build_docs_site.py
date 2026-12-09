#!/usr/bin/env python3
"""Collect the course pages into one MkDocs source tree.

The guides live next to the code they describe (lab READMEs, group-work
instructions, data notes), so the site is assembled at build time instead of
moving them. Every page listed in PAGES is copied to build/docs-site/<target>;
relative links between collected pages are rewritten to their new location,
and links to anything else in the repository (scripts, data, solutions) become
GitHub URLs. Code blocks are left untouched.

    python scripts/build_docs_site.py && mkdocs build

mkdocs.yml reads from build/docs-site, which is generated and git-ignored.
"""

from __future__ import annotations

import posixpath
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "build" / "docs-site"
REPO_URL = "https://github.com/DiogoRibeiro7/nosql-databases-labs"
BRANCH = "develop"

# Source file (repository path) -> page in the site. Optional pages are skipped
# when the file does not exist.
PAGES: dict[str, str] = {
    "docs/site/index.md": "index.md",
    # Getting started
    "docs/SETUP_GUIDE.md": "getting-started/setup.md",
    "DOCKER_SETUP.md": "getting-started/docker.md",
    "WindowsInstructions.md": "getting-started/windows.md",
    "labs/lab01_intro/SETUP_MONGOSH.md": "getting-started/mongosh.md",
    "TROUBLESHOOTING.md": "getting-started/troubleshooting.md",
    "docs/FAQ.md": "getting-started/faq.md",
    # Course
    "syllabus.md": "course/syllabus.md",
    "docs/theory_primers/01_document_databases.md": "course/theory/document-databases.md",
    "docs/theory_primers/02_data_modeling_tradeoffs.md": "course/theory/data-modeling-tradeoffs.md",
    "data/mongodb_modeling_patterns_guide.md": "course/modeling-patterns.md",
    "docs/QUERY_OPTIMIZATION.md": "course/query-optimization.md",
    "docs/modern_features_integration.md": "course/modern-features.md",
    "docs/real_world_scenarios.md": "course/real-world-scenarios.md",
    "docs/skills_matrix.md": "course/skills-matrix.md",
    "docs/self_paced_paths.md": "course/self-paced-paths.md",
    # Practice
    "labs/mongoDb_crash_course/README.md": "practice/crash-course.md",
    "labs/practice_exercices/README.md": "practice/shell-practice.md",
    "labs/challenges/README.md": "practice/challenges.md",
    "exercises/mongo_db_practice_shell.md": "practice/exercises/shell-drills.md",
    "exercises/lab01_intro.md": "practice/exercises/lab01.md",
    "exercises/lab02_modeling.md": "practice/exercises/lab02.md",
    "exercises/lab03_queries.md": "practice/exercises/lab03.md",
    "exercises/lab04_aggregation.md": "practice/exercises/lab04.md",
    "exercises/lab05_replication.md": "practice/exercises/lab05.md",
    "exercises/lab_extra.md": "practice/exercises/lab-extra.md",
    "exercises/lab_modern_features.md": "practice/exercises/modern-features.md",
    "exercises/exercices_aggregations.md": "practice/exercises/aggregations.md",
    "exercises/exercices_movies_db.md": "practice/exercises/movies.md",
    # Group project
    "group-work/README.md": "group-project/index.md",
    "group-work/instructions/project_guidelines.md": "group-project/guidelines.md",
    "group-work/instructions/submission_guide.md": "group-project/submission.md",
    "group-work/SUGGESTIONS.md": "group-project/project-ideas.md",
    "group-work/conventional_commits.md": "group-project/commit-messages.md",
    "group-work/ARCHIVE.md": "group-project/archive.md",
    # Data
    "data/README.md": "data/index.md",
    "data/DATA_DICTIONARY.md": "data/dictionary.md",
    "data/SCHEMAS.md": "data/schemas.md",
    # Instructors
    "docs/INSTRUCTOR_GUIDE.md": "instructors/index.md",
    "docs/testing_framework.md": "instructors/testing.md",
    "docs/extending_lab_framework.md": "instructors/adding-a-lab.md",
    "docs/lab-checklist.md": "instructors/lab-checklist.md",
    "docs/performance_expectations.md": "instructors/performance.md",
    # About
    "CONTRIBUTING.md": "about/contributing.md",
    "CODE_OF_CONDUCT.md": "about/code-of-conduct.md",
    "SECURITY.md": "about/security.md",
    "CHANGELOG.md": "about/changelog.md",
}

# Each lab folder: README.md becomes the section page, the other guides sit beside it.
LABS = {
    "labs/lab01_intro": "labs/lab01",
    "labs/lab02_modeling": "labs/lab02",
    "labs/lab03_queries": "labs/lab03",
    "labs/lab04_aggregation": "labs/lab04",
    "labs/lab05_replication": "labs/lab05",
    "labs/lab_extra": "labs/extra",
    "labs/lab_modern_features": "labs/modern-features",
}
LAB_PAGES = {
    "README.md": "index.md",
    "BASIC_EXERCISES.md": "basic-exercises.md",
    "ADVANCED_EXERCISES.md": "advanced-exercises.md",
    "NOTES.md": "notes.md",
    "FILE_USAGE_GUIDE.md": "files.md",
    "TESTING_GUIDE.md": "testing.md",
    "PERFORMANCE_EXPECTATIONS.md": "performance.md",
    "model.md": "model.md",
    "queries.md": "queries.md",
}
for lab, target in LABS.items():
    for name, page in LAB_PAGES.items():
        PAGES[f"{lab}/{name}"] = f"{target}/{page}"
for sub in ("lab_extra_01_transactions", "lab_extra_02_sharding", "lab_extra_03_indexing"):
    PAGES[f"labs/lab_extra/{sub}/README.md"] = f"labs/extra/{sub.split('_', 3)[3]}.md"

# Folders whose README is a site page, so links to the folder itself resolve
FOLDER_PAGES = {
    posixpath.dirname(src): dst for src, dst in PAGES.items() if src.endswith("/README.md")
}

ASSETS = {"docs/site/stylesheets": "stylesheets"}

LINK = re.compile(r"(!?)\[([^\]]*)\]\(\s*<?([^)\s>]+)>?((?:\s+\"[^\"]*\")?)\s*\)")
FENCE = re.compile(r"^\s*(```|~~~)")
EXTERNAL = re.compile(r"^(?:[a-z][a-z0-9+.-]*:|#|//)", re.IGNORECASE)


def rewrite_target(target: str, source: str, page: str) -> str:
    """Return the link target as seen from `page` in the site."""
    if EXTERNAL.match(target):
        return target
    path, _, anchor = target.partition("#")
    anchor = f"#{anchor}" if anchor else ""
    repo_path = posixpath.normpath(posixpath.join(posixpath.dirname(source), path))
    if repo_path.startswith(".."):
        return target  # outside the repository: leave as written

    site_path = PAGES.get(repo_path) or FOLDER_PAGES.get(repo_path.rstrip("/"))
    if site_path and (ROOT / repo_path).exists():
        rel = posixpath.relpath(site_path, posixpath.dirname(page))
        return f"{rel}{anchor}"

    kind = "tree" if (ROOT / repo_path).is_dir() else "blob"
    return f"{REPO_URL}/{kind}/{BRANCH}/{repo_path}{anchor}"


def rewrite_images(target: str, source: str) -> str:
    if EXTERNAL.match(target):
        return target
    repo_path = posixpath.normpath(posixpath.join(posixpath.dirname(source), target))
    return f"https://raw.githubusercontent.com/DiogoRibeiro7/nosql-databases-labs/{BRANCH}/{repo_path}"


def convert(text: str, source: str, page: str) -> str:
    out = []
    in_fence = False
    for line in text.splitlines(keepends=True):
        if FENCE.match(line):
            in_fence = not in_fence
        if not in_fence:

            def replace(match: re.Match[str]) -> str:
                bang, label, target, title = match.groups()
                new = rewrite_images(target, source) if bang else rewrite_target(target, source, page)
                return f"{bang}[{label}]({new}{title})"

            line = LINK.sub(replace, line)
        out.append(line)
    return "".join(out)


def main() -> int:
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)

    written = 0
    for source, page in PAGES.items():
        src = ROOT / source
        if not src.exists():
            continue
        dest = OUT / page
        dest.parent.mkdir(parents=True, exist_ok=True)
        text = src.read_text(encoding="utf-8-sig")
        # Pages under docs/site/ are written for the site and already link site-relative
        if not source.startswith("docs/site/"):
            text = convert(text, source, page)
        dest.write_text(text, encoding="utf-8")
        written += 1

    for source, target in ASSETS.items():
        shutil.copytree(ROOT / source, OUT / target)

    print(f"Wrote {written} pages to {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
