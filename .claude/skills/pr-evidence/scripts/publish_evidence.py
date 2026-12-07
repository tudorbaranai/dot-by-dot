#!/usr/bin/env python3
"""Publish evidence files (photos, screenshots, GIFs, serial logs) to the repo's
`pr-evidence` branch and print the Markdown that links them in a pull request.

The images go into one folder per feature branch on a separate branch, built
with git plumbing: no checkout, the working tree and the current branch stay
untouched. Publishing the same folder again replaces its images; older
versions stay in the history of `pr-evidence`. In a private repo only people
with access see the images.

    python3 publish_evidence.py <evidence dir> [--folder <name>] [--remote origin] [--push]

<evidence dir> holds the files plus an evidence.md that refers to each file by
its bare name, e.g. ![car on the track](01_track.jpg) or [serial log](02_serial.txt).
Without --push it only builds the commit locally and says what it would
publish; nothing leaves the machine and no links are written. With --push it
pushes the pr-evidence branch, prints the Markdown with links and saves it as
evidence.github.md next to the images.
"""

from __future__ import annotations

import argparse
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

BRANCH = "pr-evidence"
EXTS = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".mp4", ".mov", ".txt", ".log", ".csv"}


def git(*args: str, env: dict | None = None, check: bool = True) -> str:
    result = subprocess.run(["git", *args], capture_output=True, text=True, env=env)
    if check and result.returncode != 0:
        sys.exit(f"publish_evidence.py: git {' '.join(args)} failed:\n{result.stderr.strip()}")
    return result.stdout.strip()


def repo_slug(remote: str) -> str:
    url = git("config", "--get", f"remote.{remote}.url")
    match = re.search(r"github\.com[:/]([^/]+/[^/]+?)(?:\.git)?/?$", url)
    if not match:
        sys.exit(f"publish_evidence.py: remote {remote} is not a GitHub URL: {url}")
    return match.group(1)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("folder_path", type=Path, help="folder with the evidence files and evidence.md")
    parser.add_argument("--folder", help="folder name on the pr-evidence branch (default: current branch)")
    parser.add_argument("--remote", default="origin")
    parser.add_argument("--push", action="store_true", help="push to GitHub (needs the user's yes)")
    args = parser.parse_args()

    images = sorted(f for f in args.folder_path.iterdir() if f.suffix.lower() in EXTS)
    markdown_path = args.folder_path / "evidence.md"
    if not images or not markdown_path.is_file():
        sys.exit(f"publish_evidence.py: no evidence files or no evidence.md in {args.folder_path}")
    too_big = [f.name for f in images if f.stat().st_size > 20 * 1024 * 1024]
    if too_big:
        sys.exit(f"publish_evidence.py: over 20 MB, shrink first: {', '.join(too_big)}")
    folder = args.folder or git("branch", "--show-current")
    if not folder or folder == BRANCH:
        sys.exit("publish_evidence.py: give --folder (detached HEAD or on pr-evidence)")
    folder = re.sub(r"[^A-Za-z0-9._-]+", "-", folder)
    slug = repo_slug(args.remote)

    git("fetch", args.remote, f"+refs/heads/{BRANCH}:refs/remotes/{args.remote}/{BRANCH}", check=False)
    parent = git("rev-parse", "--verify", "--quiet", f"refs/remotes/{args.remote}/{BRANCH}", check=False)

    with tempfile.TemporaryDirectory() as tmp:
        env = {**os.environ, "GIT_INDEX_FILE": str(Path(tmp) / "index")}
        if parent:
            git("read-tree", parent, env=env)
            git("rm", "--cached", "-r", "-q", "--ignore-unmatch", folder, env=env)
        for image in images:
            blob = git("hash-object", "-w", str(image))
            git("update-index", "--add", "--cacheinfo", f"100644,{blob},{folder}/{image.name}", env=env)
        tree = git("write-tree", env=env)

    message = f"Evidence for {folder}"
    commit_args = ["commit-tree", tree, "-m", message] + (["-p", parent] if parent else [])
    commit = git(*commit_args)

    if not args.push:
        names = ", ".join(image.name for image in images)
        print(f"publish_evidence.py: dry run: would publish {names} to {BRANCH}:{folder}/ "
              f"(commit {commit[:10]}); nothing pushed. Add --push after the user's yes.")
        return
    result = subprocess.run(["git", "push", args.remote, f"{commit}:refs/heads/{BRANCH}"])
    if result.returncode != 0:
        sys.exit("publish_evidence.py: push failed (see the output above)")

    markdown = markdown_path.read_text()
    for image in images:
        raw = "?raw=true" if image.suffix.lower() in {".png", ".jpg", ".jpeg", ".gif", ".webp"} else ""
        url = f"https://github.com/{slug}/blob/{commit}/{folder}/{image.name}{raw}"
        markdown = markdown.replace(f"]({image.name})", f"]({url})")
    (args.folder_path / "evidence.github.md").write_text(markdown)
    print(markdown)


if __name__ == "__main__":
    main()
