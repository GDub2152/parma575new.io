#!/usr/bin/env python3
"""Build the photo gallery list and small previews from every photo in assets/gallery."""

from __future__ import annotations

import hashlib
import json
import re
import shutil
from pathlib import Path
from urllib.parse import quote

try:
    from PIL import Image, ImageOps
except ImportError:  # The gallery still works without previews, just slower.
    Image = None

ROOT = Path(__file__).resolve().parents[1]
GALLERY = ROOT / "assets" / "gallery"
THUMBS = ROOT / "assets" / "gallery-thumbs"
OUTPUT = GALLERY / "gallery-data.json"
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}
THUMB_WIDTH = 640


def natural_key(value: str) -> list[object]:
    return [int(part) if part.isdigit() else part.casefold() for part in re.split(r"(\d+)", value)]


def title_from_name(name: str) -> str:
    if re.match(r"(PXL|IMG|DSC|DSCN|DCIM)[_-]?\d", name, re.I):  # untitled camera file
        return "Parma 575 photo"
    return re.sub(r"[_-]+", " ", name).strip()


def web_path(path: Path) -> str:
    return quote(path.relative_to(ROOT).as_posix())


def make_thumb(photo: Path, digest: str) -> Path | None:
    if Image is None:
        return None
    target = THUMBS / f"{digest[:16]}.webp"
    try:
        with Image.open(photo) as original:
            image = ImageOps.exif_transpose(original)
            profile = image.info.get("icc_profile")
            image = image.convert("RGB")
            image.thumbnail((THUMB_WIDTH, THUMB_WIDTH * 2))
            image.save(target, quality=74, method=6, icc_profile=profile)
        return target
    except Exception as error:
        print(f"No preview for {photo.name}: {error}")
        return None


def main() -> None:
    GALLERY.mkdir(parents=True, exist_ok=True)
    if Image is not None:
        shutil.rmtree(THUMBS, ignore_errors=True)
        THUMBS.mkdir(parents=True)

    files = sorted(
        (p for p in GALLERY.rglob("*") if p.is_file() and p.suffix.casefold() in IMAGE_EXTENSIONS),
        key=lambda p: natural_key(p.relative_to(GALLERY).as_posix()),
    )
    photos, seen = [], set()
    for path in files:
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        if digest in seen:
            print(f"Skipped duplicate: {path.relative_to(GALLERY)}")
            continue
        seen.add(digest)
        name = title_from_name(path.stem)
        album = "" if path.parent == GALLERY else f"{title_from_name(path.parent.name)} - "
        entry = {"name": name, "alt": album + name, "src": web_path(path)}
        thumb = make_thumb(path, digest)
        if thumb:
            entry["thumb"] = web_path(thumb)
        photos.append(entry)

    data = {"generated": True, "albums": [{"title": "Parma 575 Photos", "photos": photos}] if photos else []}
    OUTPUT.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print(f"Gallery: {len(photos)} photos.")


if __name__ == "__main__":
    main()
