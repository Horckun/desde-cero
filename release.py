"""Build both distribution channels from this checkout. Python 3, standard library."""
import argparse
import hashlib
import json
import re
import subprocess
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RUNTIME = "index.html styles.css engine.js art.js interiors.js app.js JUGAR.cmd".split()
PLAYER = RUNTIME + ["VERSION", "LICENSE", "LEEME.txt"]
SOURCE = PLAYER + ["README.md", "release.py", "RELEASING.md",
    "screenshots/car-house.png", "screenshots/car-studio.png",
    "tests/engine.test.cjs", "tests/hygiene.test.cjs", "tests/rental-restart.test.cjs",
    "tests/v02.test.cjs", "tests/v03.test.cjs",
    "tests/fixtures/v0.1-save.json", "tests/fixtures/v0.2-save.json"]

def digest(data):
    return hashlib.sha256(data).hexdigest()

def manifest():
    version = (ROOT / "VERSION").read_text().strip()
    if not re.fullmatch(r"\d+\.\d+\.\d+", version):
        raise ValueError("Invalid VERSION")
    for name in ["index.html", "README.md", "LEEME.txt"]:
        if version not in (ROOT / name).read_text(encoding="utf-8"):
            raise ValueError("Version missing in " + name)
    return {"version": version, "algorithm": "SHA-256",
            "runtime": {name: digest((ROOT / name).read_bytes()) for name in RUNTIME}}

def verify(target, expected):
    if target.is_dir():
        read = lambda name: (target / name).read_bytes()
        archive = None
    else:
        archive = zipfile.ZipFile(target)
        candidates = [n for n in archive.namelist() if n == "release-manifest.json" or n.endswith("/release-manifest.json")]
        if len(candidates) != 1:
            raise ValueError("Expected one release manifest")
        prefix = candidates[0][:-len("release-manifest.json")]
        read = lambda name: archive.read(prefix + name)
    try:
        if json.loads(read("release-manifest.json")) != expected:
            raise ValueError("Manifest differs")
        for name, sha in expected["runtime"].items():
            if digest(read(name)) != sha:
                raise ValueError("Runtime differs: " + name)
    finally:
        if archive:
            archive.close()

def build(output):
    expected = manifest()
    subprocess.run(["node", "--test"] + [str(ROOT / n) for n in SOURCE if n.endswith(".test.cjs")], check=True)
    # Never overwrite an earlier release. A changed runtime needs a new VERSION.
    output.mkdir(parents=True, exist_ok=False)
    raw = (json.dumps(expected, indent=2) + "\n").encode()
    previous = ROOT / "release-manifest.json"
    if previous.exists():
        old = json.loads(previous.read_bytes())
        if old["version"] == expected["version"] and old != expected:
            raise ValueError("Runtime changed without a version increment")
    previous.write_bytes(raw)
    for label, names in [("PC", PLAYER), ("source", SOURCE)]:
        with zipfile.ZipFile(output / ("Desde-cero-" + label + "-" + expected["version"] + ".zip"), "x", zipfile.ZIP_DEFLATED) as z:
            for name in names:
                z.writestr(name, (ROOT / name).read_bytes())
            z.writestr("release-manifest.json", raw)
    stage = output / "github"
    for name in SOURCE + ["release-manifest.json"]:
        destination = stage / name
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_bytes((ROOT / name).read_bytes())
    for target in [stage] + list(output.glob("*.zip")):
        verify(target, expected)
    print("Verified release", expected["version"], "with", len(RUNTIME), "identical runtime files")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path)
    parser.add_argument("--verify", nargs="+", type=Path)
    args = parser.parse_args()
    if args.verify:
        expected = manifest()
        for target in args.verify:
            verify(target, expected)
            print("Verified", target)
    elif args.out:
        build(args.out)
    else:
        parser.error("Use --out NEW_DIRECTORY or --verify DIRECTORIES_OR_ZIPS")
