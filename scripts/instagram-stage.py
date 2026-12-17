#!/usr/bin/env python3
"""Private staging only. Download stills from the owner's assigned Instagram account."""
import hashlib
import io
import json
import os
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

from PIL import Image, ImageOps

GRAPH = "graph.facebook.com"
VERSION = "v27.0"
REPO = "zebmehring/instagram-staging"
USERNAME = "zebmehring"
ANCHOR = "https://www.instagram.com/p/DDDMUKStrTI/"
FALLBACK = "2024-11-01T00:00:00Z"
ROOT = Path(".")
INDEX = ROOT / "data/instagram-media.json"
MAX_PAGES = 1000
MAX_IMAGE_BYTES = 30_000_000
MAX_OUTPUT = 600_000
Image.MAX_IMAGE_PIXELS = 50_000_000

class SafeError(Exception):
    pass

def allowed_cdn(url):
    p = urlsplit(url)
    host = p.hostname or ""
    return p.scheme == "https" and not p.username and not p.password and not p.port and any(
        host == suffix or host.endswith("." + suffix) for suffix in ("cdninstagram.com", "fbcdn.net")
    )

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise SafeError("Unexpected Graph API redirect")

class CdnRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not allowed_cdn(newurl):
            raise SafeError("Unexpected image CDN redirect")
        return super().redirect_request(req, fp, code, msg, headers, newurl)

def request_bytes(url, *, graph=False, token=None, max_bytes=8_000_000):
    if graph:
        p = urlsplit(url)
        if p.scheme != "https" or p.netloc != GRAPH or not p.path.startswith("/" + VERSION + "/"):
            raise SafeError("Unexpected Graph pagination host or path")
        # Never retain access tokens in pagination URLs; use the header.
        query = urlencode([(k, v) for k, v in parse_qsl(p.query, keep_blank_values=True) if k != "access_token"])
        url = urlunsplit((p.scheme, p.netloc, p.path, query, ""))
        opener = build_opener(NoRedirect())
        headers = {"Authorization": "Bearer " + token, "Accept": "application/json"}
    else:
        if not allowed_cdn(url):
            raise SafeError("Unrecognized Instagram image CDN")
        opener = build_opener(CdnRedirect())
        headers = {"Accept": "image/*"}
    for attempt in range(4):
        try:
            with opener.open(Request(url, headers=headers), timeout=45) as response:
                raw = response.read(max_bytes + 1)
                if len(raw) > max_bytes:
                    raise SafeError("Response exceeds size limit")
                return raw
        except HTTPError as exc:
            code = exc.code
            if graph:
                try:
                    code = json.loads(exc.read(65536)).get("error", {}).get("code", exc.code)
                except (ValueError, AttributeError):
                    pass
            if exc.code not in (429, 500, 502, 503, 504) or attempt == 3:
                raise SafeError(f"{'Graph' if graph else 'Image'} request failed (HTTP {exc.code}, code {code})") from None
        except (URLError, TimeoutError, OSError):
            if attempt == 3:
                raise SafeError("Network request failed after retries") from None
        time.sleep(2 ** attempt)

def graph_url(path, fields):
    return f"https://{GRAPH}/{VERSION}/{path}?" + urlencode({"fields": fields, "limit": 100})

def pages(path, fields, token):
    url = graph_url(path, fields)
    seen = set()
    for _ in range(MAX_PAGES):
        if not url:
            return
        if url in seen:
            raise SafeError("Repeated pagination cursor")
        seen.add(url)
        result = json.loads(request_bytes(url, graph=True, token=token))
        if "error" in result or not isinstance(result.get("data"), list):
            raise SafeError("Graph response did not contain a media list")
        yield from result["data"]
        url = result.get("paging", {}).get("next")
    if url:
        raise SafeError("Pagination safety limit reached; no incomplete snapshot published")

def canonical_post(url):
    p = urlsplit(url)
    if p.scheme != "https" or p.hostname not in ("www.instagram.com", "instagram.com"):
        raise SafeError("Invalid Instagram post URL")
    if not re.fullmatch(r"/(?:p|reel)/[A-Za-z0-9_-]+/?", p.path):
        raise SafeError("Unexpected Instagram post URL format")
    return "https://www.instagram.com" + p.path.rstrip("/") + "/"

def stamp(value):
    dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if dt.tzinfo is None:
        raise SafeError("Timestamp lacks timezone")
    return dt.astimezone(timezone.utc)

def numeric_id(value):
    value = str(value)
    if not re.fullmatch(r"[0-9]{1,30}", value):
        raise SafeError("Unexpected media identifier")
    return value

def optimize(raw):
    with Image.open(io.BytesIO(raw)) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        im.thumbnail((1280, 1280), Image.Resampling.LANCZOS)
        for size in (1280, 1024, 800):
            im.thumbnail((size, size), Image.Resampling.LANCZOS)
            for quality in (87, 80, 72):
                output = io.BytesIO()
                im.save(output, "WEBP", quality=quality, method=5)
                data = output.getvalue()
                if len(data) <= MAX_OUTPUT:
                    return data, im.width, im.height
    raise SafeError("Image could not be optimized within size limit")

def safe_existing(old, media_id):
    path = old.get("path", "")
    if not re.fullmatch(r"images/[a-f0-9]{64}\.webp", path):
        return False
    file = ROOT / path
    if not file.is_file() or file.is_symlink():
        return False
    return hashlib.sha256(file.read_bytes()).hexdigest() == old.get("sha256") and old.get("id") == media_id

def main():
    if os.environ.get("GITHUB_REPOSITORY") != REPO or os.environ.get("STAGING_PRIVATE") != "true":
        raise SafeError("Refusing to ingest outside the designated private staging workflow")
    token = os.environ.get("INSTAGRAM_ACCESS_TOKEN", "").strip()
    if not token:
        raise SafeError("Missing INSTAGRAM_ACCESS_TOKEN secret")
    accounts = [a for a in pages("me/assigned_instagram_accounts", "id,username", token)
                if str(a.get("username", "")).lower() == USERNAME]
    if len(accounts) != 1:
        raise SafeError("Could not uniquely resolve the expected Instagram account")
    account_id = numeric_id(accounts[0]["id"])
    posts = list(pages(account_id + "/media", "id,media_type,timestamp,permalink,media_url,caption", token))
    if not posts:
        raise SafeError("No accessible Instagram posts; leaving previous snapshot intact")
    for p in posts:
        p["permalink"] = canonical_post(p["permalink"])
        p["id"] = numeric_id(p["id"])
    anchors = [stamp(p["timestamp"]) for p in posts if p["permalink"] == ANCHOR]
    cutoff = min(anchors) if anchors else stamp(FALLBACK)
    if not anchors:
        print("Archived anchor not found; using 2024-11-01 UTC fallback")
    previous = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    old_by_id = {i["id"]: i for i in previous.get("images", [])}
    images = {}
    downloaded = 0
    eligible_posts = 0
    skipped_videos = 0
    for p in sorted(posts, key=lambda p: stamp(p["timestamp"]), reverse=True):
        if stamp(p["timestamp"]) < cutoff:
            continue
        eligible_posts += 1
        if p["media_type"] == "CAROUSEL_ALBUM":
            children = list(pages(p["id"] + "/children", "id,media_type,media_url", token))
            if not children:
                raise SafeError("Carousel children unavailable; leaving previous snapshot intact")
        else:
            children = [p]
        for c in children:
            if c["media_type"] != "IMAGE":
                skipped_videos += 1
                continue
            mid = numeric_id(c["id"])
            if mid in images:
                continue
            old = old_by_id.get(mid, {})
            if safe_existing(old, mid):
                asset = {k: old[k] for k in ("path", "sha256", "width", "height")}
            else:
                if not c.get("media_url"):
                    raise SafeError("A still image has no downloadable media URL")
                raw = request_bytes(c["media_url"], max_bytes=MAX_IMAGE_BYTES)
                data, w, h = optimize(raw)
                digest = hashlib.sha256(data).hexdigest()
                path = "images/" + digest + ".webp"
                file = ROOT / path
                file.parent.mkdir(parents=True, exist_ok=True)
                file.write_bytes(data)
                asset = {"path": path, "sha256": digest, "width": w, "height": h}
                downloaded += 1
            images[mid] = {
                "id": mid, "postId": p["id"], "timestamp": stamp(p["timestamp"]).isoformat(),
                "permalink": p["permalink"], "caption": str(p.get("caption", "")),
                **asset,
            }
    if not images:
        raise SafeError("No eligible still images; leaving previous snapshot intact")
    manifest = {
        "schemaVersion": 1, "account": USERNAME,
        "completedAt": datetime.now(timezone.utc).isoformat(),
        "cutoff": cutoff.isoformat(), "anchorFound": bool(anchors),
        "postCount": eligible_posts, "skippedNonImages": skipped_videos,
        "images": sorted(images.values(), key=lambda i: (i["timestamp"], i["id"]), reverse=True),
    }
    INDEX.parent.mkdir(parents=True, exist_ok=True)
    INDEX.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
    print(f"Complete: {eligible_posts} posts, {len(images)} still images, {downloaded} new downloads, {skipped_videos} non-images skipped")

if __name__ == "__main__":
    try:
        main()
    except SafeError as exc:
        print(f"Ingestion stopped: {exc}", file=sys.stderr)
        sys.exit(1)
    except Exception as exc:
        # Some exception messages include credential-bearing URLs. Do not print them.
        print(f"Ingestion stopped: {type(exc).__name__}; previous snapshot unchanged", file=sys.stderr)
        sys.exit(1)
