"""Print whether a Git comparison needs the full test and build path."""

import subprocess
import sys


def needs_build(base: str, head: str) -> bool:
    if not base or not head:
        return True

    diff = subprocess.run(
        [
            "git", "diff", "--name-only", "--no-renames", "--ignore-submodules=none",
            "-z", base, head, "--",
        ],
        stdout=subprocess.PIPE,
        check=False,
    )
    if diff.returncode:
        return True

    # NUL separators preserve filenames containing whitespace and newlines.
    # Disabling rename detection also checks the old path of a renamed source file.
    return any(
        path and not path.lower().endswith((b".md", b".markdown"))
        for path in diff.stdout.split(b"\0")
    )


if __name__ == "__main__":
    print("true" if needs_build(*sys.argv[1:]) else "false")
