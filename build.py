"""Packs extension/ into site/image-source-finder.zip for the download page.
Run after any change to the extension:  python build.py"""
import json
import shutil
import zipfile
from pathlib import Path

root = Path(__file__).parent
src = root / "extension"
out = root / "site" / "image-source-finder.zip"
version = json.loads((src / "manifest.json").read_text())["version"]

with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(src.rglob("*")):
        if f.is_file():
            # Single top-level folder, so unzipping gives one folder to select in Chrome.
            z.write(f, Path("image-source-finder") / f.relative_to(src))

print(f"Built {out.name} (v{version}, {out.stat().st_size // 1024} KB)")

# Also publish the zip on the portfolio site (served at /downloads/image-source-finder.zip).
portfolio = root.parent / "public" / "downloads"
if portfolio.parent.is_dir():
    portfolio.mkdir(exist_ok=True)
    shutil.copy2(out, portfolio / out.name)
    print(f"Copied to {portfolio / out.name}")
