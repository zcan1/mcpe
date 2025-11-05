#!/usr/bin/env python3
"""Populate the websource/build directory with the current WebAssembly build."""

from __future__ import annotations

import argparse
import shutil
from pathlib import Path

REQUIRED_FILES = {
    "reminecraftpe.js",
    "reminecraftpe.wasm",
    "reminecraftpe.data",
}

SERVICE_WORKER = "service-worker.js"


def copy_required_files(dist_dir: Path, build_dir: Path) -> None:
    missing = [name for name in REQUIRED_FILES if not (dist_dir / name).is_file()]
    if missing:
        missing_str = ", ".join(sorted(missing))
        raise FileNotFoundError(
            f"Could not find the following files in {dist_dir}: {missing_str}.\n"
            "Make sure you have run build-wasm.sh before executing this script."
        )

    build_dir.mkdir(parents=True, exist_ok=True)

    for name in REQUIRED_FILES:
        target = build_dir / name
        shutil.copy2(dist_dir / name, target)
        print(f"Copied {name} -> {target.relative_to(build_dir)}")


def copy_service_worker(websource_root: Path, build_dir: Path) -> None:
    source = websource_root / SERVICE_WORKER
    if not source.is_file():
        raise FileNotFoundError(f"Missing {SERVICE_WORKER} next to this script. The repository may be incomplete.")

    target = build_dir / SERVICE_WORKER
    shutil.copy2(source, target)
    try:
        rel_target = target.relative_to(build_dir)
    except ValueError:
        rel_target = target.name
    print(f"Copied {SERVICE_WORKER} -> {rel_target}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--dist",
        type=Path,
        default=None,
        help="Path to the wasm build output directory (default: ../wasm/dist relative to this script)",
    )
    parser.add_argument(
        "--build",
        type=Path,
        default=None,
        help="Destination directory for the copied files (default: ./build next to this script)",
    )
    args = parser.parse_args()

    websource_root = Path(__file__).resolve().parent
    default_dist = (websource_root.parent / "wasm" / "dist").resolve()
    default_build = (websource_root / "build").resolve()

    dist_dir = (args.dist or default_dist).resolve()
    build_dir = (args.build or default_build).resolve()

    if not dist_dir.is_dir():
        raise FileNotFoundError(f"The distribution directory {dist_dir} does not exist.")

    copy_required_files(dist_dir, build_dir)

    copy_service_worker(websource_root, build_dir)

    print("Done. The web bundle is ready in", build_dir)


if __name__ == "__main__":
    main()
