"""Build, test and package the committed TypeForge source in a fresh directory."""
import argparse
from hashlib import sha256
from io import BytesIO
import json
import re
from pathlib import Path
import shutil
import subprocess
import tarfile
from tempfile import TemporaryDirectory
import zipfile

ROOT = Path(__file__).resolve().parent.parent


def release_notes(work, version):
    """Only the newest changelog entry belongs on the release page."""
    changelog = (work / "CHANGELOG.md").read_text(encoding="utf-8")
    entries = re.split(r"^## ", changelog, flags=re.MULTILINE)[1:]
    prefix = f"{version} — "
    if not entries or not entries[0].startswith(prefix):
        raise ValueError(f"Start CHANGELOG.md with '## {version} — …' for the current version.")
    heading, _, body = entries[0].partition("\n")
    if not heading[len(prefix):].strip() or not body.strip():
        raise ValueError(f"Missing title or release notes for {version}.")
    if any(entry.startswith(prefix) for entry in entries[1:]):
        raise ValueError(f"Duplicate changelog entry for {version}.")
    return (
        f"## {heading[len(prefix):].strip()}\n\n{body.strip()}\n\n"
        f"[HTML dosyasını indir (v{version})](https://github.com/ibrahimalo999/TYPEFORGE/releases/download/v{version}/TypeForge-{version}.html) · "
        "[TypeForge’u tarayıcıda dene](https://typeforge.kendi-m-3436.chatgpt.site/) · "
        f"[Tüm sürüm notları](https://github.com/ibrahimalo999/TYPEFORGE/blob/v{version}/CHANGELOG.md)\n"
    )


def verify(work, check_file):
    html = work / "TypeForge.html"
    expected = html.read_bytes()
    readme = (work / "README.md").read_bytes()
    version = json.loads((work / "package.json").read_text())["version"]
    notes = release_notes(work, version)
    html.unlink()
    for command in [
        ["npm", "ci", "--no-fund", "--no-audit"],
        ["npm", "test"],  # pretest builds the HTML from source
        ["npm", "run", "audit:content"],
        ["node", "tests/inventory.cjs", "TypeForge.html", "test-results/inventory.json"],
    ]:
        subprocess.run(command, cwd=work, check=True)
    if (work / "README.md").read_bytes() != readme:
        raise ValueError("README links, version or highlights are out of date. Run npm run build and commit the result.")
    if (work / "src/fonts/OFL.txt").read_bytes().strip() not in html.read_bytes():
        raise ValueError("The standalone file must include the bundled Inter font license.")
    if html.read_bytes() != expected:
        raise ValueError("Built HTML differs from the committed TypeForge.html. Run npm run build and commit the result.")
    if check_file:
        subprocess.run(["node", "tests/standalone.cjs"], cwd=work, check=True)
    return notes


def package(work, source_paths, commit, check_file, output):
    version = json.loads((work / "package.json").read_text())["version"]
    prefix = f"TypeForge-{version}"
    html = work / "TypeForge.html"
    results = work / "test-results"
    reports = {}
    for path in sorted(results.glob("*-results.json")):
        report = json.loads(path.read_text())
        if not report["checks"] or len(report["checks"]) != report["passed"]:
            raise ValueError(f"Incomplete test report: {path.name}")
        reports[path.name] = report["passed"]
    if not reports:
        raise ValueError("No fresh test reports")
    manifest = {
        "release": version,
        "sourceCommit": commit,
        "htmlSha256": sha256(html.read_bytes()).hexdigest(),
        "checksPassed": sum(reports.values()),
        "checksBySuite": reports,
        "standaloneFileTest": "passed" if check_file else "not run",
    }
    manifest_path = results / "verification.json"
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    source_paths += sorted(p for p in results.rglob("*") if p.is_file())
    source_paths += [work / "build" / "content-audit.json"]
    archive_path = output / f"{prefix}.zip"
    sums = []
    with zipfile.ZipFile(archive_path, "w", zipfile.ZIP_DEFLATED) as archive:
        for path in source_paths:
            name = path.relative_to(work).as_posix()
            data = path.read_bytes()
            archive.writestr(f"{prefix}/{name}", data)
            sums.append(f"{sha256(data).hexdigest()}  {name}\n")
        archive.writestr(f"{prefix}/SHA256SUMS.txt", "".join(sums))
    with zipfile.ZipFile(archive_path) as archive:
        if archive.testzip() or archive.read(f"{prefix}/TypeForge.html") != html.read_bytes():
            raise ValueError("Package integrity check failed")
    app = output / f"{prefix}.html"
    shutil.copyfile(html, app)
    shutil.copyfile(manifest_path, output / "verification.json")
    (output / "SHA256SUMS.txt").write_text("".join(
        f"{sha256(path.read_bytes()).hexdigest()}  {path.name}\n" for path in [app, archive_path]
    ))
    print(json.dumps(manifest, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check-file", action="store_true", help="Also exercise the downloaded app via file://")
    args = parser.parse_args()
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    if subprocess.check_output(["git", "status", "--porcelain"], cwd=ROOT):
        raise SystemExit("Packaging uses committed sources. Commit or set aside your working changes first.")
    data = subprocess.check_output(["git", "archive", commit, "--", ".", ":!releases"], cwd=ROOT)
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    with TemporaryDirectory() as scratch, TemporaryDirectory(dir=dist) as stage:
        work = Path(scratch)
        with tarfile.open(fileobj=BytesIO(data)) as archive:
            archive.extractall(work, filter="data")
            source_paths = [work / entry.name for entry in archive if entry.isfile()]
        notes = verify(work, args.check_file)
        (Path(stage) / "RELEASE.md").write_text(notes, encoding="utf-8")
        package(work, source_paths, commit, args.check_file, Path(stage))
        for path in Path(stage).iterdir():
            path.replace(dist / path.name)


if __name__ == "__main__":
    main()
