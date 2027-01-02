#!/usr/bin/env python3
"""Stage 01 (Acquire) for video-to-skill.

Takes video URLs, playlist URLs, local files or folders. Downloads a ~720p copy plus the
original-language captions with yt-dlp, and logs every item in sources.md. A failed item is
recorded and skipped; re-running continues where the last run stopped.

Needs yt-dlp and ffmpeg. YouTube also needs Deno 2.3+ or Node.js 22+.
"""

import argparse
import hashlib
import importlib.util
import json
import re
import shutil
import subprocess
import sys
from datetime import date
from pathlib import Path

from extract_video_samples import format_timestamp, inspect_video

VIDEO_SUFFIXES = {".mp4", ".mov", ".webm", ".mkv", ".m4v"}
INFO_FIELDS = ("title", "uploader", "upload_date", "duration", "language", "webpage_url", "description", "chapters")


def ytdlp_command() -> list[str]:
    if shutil.which("yt-dlp"):
        cmd = ["yt-dlp"]
    elif importlib.util.find_spec("yt_dlp"):
        cmd = [sys.executable, "-m", "yt_dlp"]
    else:
        raise SystemExit('Error: yt-dlp is not installed. Fix: pip install "yt-dlp[default]"')
    # yt-dlp only enables Deno by default.
    if not shutil.which("deno") and shutil.which("node"):
        cmd += ["--js-runtimes", "node"]
    return cmd + ["--encoding", "utf-8", "--no-playlist"]


def run_ytdlp(args: list[str], url: str) -> str:
    proc = subprocess.run(
        [*ytdlp_command(), *args, "--", url], capture_output=True, encoding="utf-8", errors="replace"
    )
    if proc.returncode != 0:
        errors = [line for line in proc.stderr.splitlines() if "error" in line.lower()]
        raise RuntimeError(errors[-1].strip() if errors else f"yt-dlp exited {proc.returncode}")
    return proc.stdout


def item_slug(extractor: str, video_id: str, url: str) -> str:
    slug = re.sub(r"[^A-Za-z0-9_-]+", "-", f"{extractor.lower()}-{video_id}")[:60]
    # Generic ids are just file names, so two sites' "video.mp4" would otherwise collide.
    return f"{slug}-{hashlib.sha1(url.encode()).hexdigest()[:8]}" if extractor.lower() == "generic" else slug


def choose_caption_language(info: dict) -> tuple[str, str] | None:
    """Prefer human captions in the spoken language, then the original auto-captions."""
    manual = [lang for lang in info.get("subtitles") or {} if lang != "live_chat"]
    auto = list(info.get("automatic_captions") or {})
    spoken = (info.get("language") or "").split("-")[0]
    if spoken:
        for lang in manual:
            if lang.split("-")[0] == spoken:
                return "--write-subs", lang
    for lang in auto:
        if lang.endswith("-orig"):
            return "--write-auto-subs", lang
    if spoken in auto:
        return "--write-auto-subs", spoken
    return ("--write-subs", manual[0]) if manual else None


def download(url: str, item_dir: Path) -> dict:
    info = json.loads(run_ytdlp(["-J"], url))
    if info.get("_type") == "playlist":
        raise RuntimeError("nested playlist; pass its URL directly")
    item_dir.mkdir(parents=True, exist_ok=True)
    (item_dir / "info.json").write_text(
        json.dumps({k: info.get(k) for k in INFO_FIELDS}, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    # `res` is the smaller side, so portrait Reels stay 720 wide instead of 720 tall.
    run_ytdlp(
        ["-S", "res:720,ext:mp4", "--merge-output-format", "mp4", "--embed-chapters",
         "-o", str(item_dir / "video.%(ext)s")],
        url,
    )
    video = next((p for p in item_dir.glob("video.*") if p.suffix in VIDEO_SUFFIXES), None)
    if not video:
        raise RuntimeError("yt-dlp finished without producing a video file")

    notes = "no captions offered"
    choice = choose_caption_language(info)
    if choice:
        flag, language = choice
        try:
            run_ytdlp(
                ["--skip-download", flag, "--sub-langs", re.escape(language), "--sub-format", "vtt/srt/best",
                 "-o", str(item_dir / "captions")],
                url,
            )
            notes = f"{'auto' if 'auto' in flag else 'human'} captions ({language})"
        except RuntimeError as exc:
            notes = f"captions failed: {exc}"
    captions = find_captions(item_dir, "captions")
    return {
        "title": info.get("title") or url,
        "duration": info.get("duration"),
        "video": str(video),
        "captions": str(captions) if captions else None,
        "notes": notes,
    }


def find_captions(folder: Path, stem: str) -> Path | None:
    matches = [p for p in folder.iterdir() if p.name.startswith(f"{stem}.") and p.suffix in {".vtt", ".srt"}]
    return min(matches, default=None)


def local_item(path: Path) -> dict:
    captions = find_captions(path.parent, path.stem)
    return {
        "title": path.name,
        "duration": inspect_video(path)["duration_seconds"],
        "video": str(path),
        "captions": str(captions) if captions else None,
        "notes": "local file" + (" + sidecar captions" if captions else ""),
    }


def expand(source: str, items: str | None) -> list[dict]:
    """Turn one argument into {slug, url, title} entries."""
    if not re.match(r"https?://", source):
        path = Path(source).resolve()
        if not path.exists():
            raise RuntimeError("no such file or folder")
        files = sorted(p for p in path.iterdir() if p.suffix.lower() in VIDEO_SUFFIXES) if path.is_dir() else [path]
        if not files:
            raise RuntimeError("folder holds no video files")
        return [
            {"slug": item_slug("generic", f.stem, str(f)), "url": str(f), "title": f.name, "local": True}
            for f in files
        ]
    probe_args = ["--flat-playlist", "-J"] + (["--playlist-items", items] if items else [])
    info = json.loads(run_ytdlp(probe_args, source))
    entries = info["entries"] if info.get("_type") == "playlist" else [info]
    found = []
    for entry in entries:
        url = entry.get("webpage_url") or entry.get("url") or source
        extractor = entry.get("ie_key") or entry.get("extractor_key") or "generic"
        found.append(
            {"slug": item_slug(extractor, str(entry.get("id") or "item"), url), "url": url,
             "title": entry.get("title") or url}
        )
    return found


def write_log(out_dir: Path, rows: dict[str, dict]) -> None:
    (out_dir / "sources.json").write_text(
        json.dumps(rows, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )

    def cell(value: object) -> str:
        return " ".join(str(value).replace("|", "\\|").split())

    lines = [
        "# Video Sources Log",
        "",
        f"- **Updated:** `{date.today().isoformat()}`",
        "",
        "| # | Slug | Title / File | URL / Path | Duration | Status | Notes / Failure Reason |",
        "|---|---|---|---|---|---|---|",
    ]
    for number, (slug, row) in enumerate(rows.items(), start=1):
        duration = format_timestamp(row["duration"]) if row.get("duration") else "—"
        lines.append(
            f"| {number:02d} | `{slug}` | {cell(row['title'])} | `{cell(row['url'])}` | {duration} "
            f"| `{row['status']}` | {cell(row['notes'])} |"
        )
    (out_dir / "sources.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Download videos and captions, logging each item in sources.md.")
    parser.add_argument("sources", nargs="+", help="Video URL, playlist URL, local video file, or folder.")
    parser.add_argument("--out-dir", type=Path, default=Path("./video_work"))
    parser.add_argument("--items", help="Playlist items to take, in yt-dlp syntax (e.g. 1-5,8).")
    parser.add_argument("--list", action="store_true", help="Log the items as pending without downloading.")
    args = parser.parse_args()

    args.out_dir = args.out_dir.resolve()
    args.out_dir.mkdir(parents=True, exist_ok=True)
    log_path = args.out_dir / "sources.json"
    rows: dict[str, dict] = json.loads(log_path.read_text(encoding="utf-8")) if log_path.exists() else {}

    queue = []
    for source in args.sources:
        slug = item_slug("generic", "unresolved", source)
        try:
            queue += expand(source, args.items)
            rows.pop(slug, None)
        except RuntimeError as exc:
            rows[slug] = {"title": source, "url": source, "status": "failed", "notes": str(exc)}

    todo = []
    for item in queue:
        row = rows.get(item["slug"], {})
        if row.get("status") == "acquired" and Path(row["video"]).exists():
            continue
        rows[item["slug"]] = {"title": item["title"], "url": item["url"], "status": "pending", "notes": ""}
        todo.append(item)
    write_log(args.out_dir, rows)

    for item in [] if args.list else todo:
        row = rows[item["slug"]]
        try:
            result = (
                local_item(Path(item["url"])) if item.get("local")
                else download(item["url"], args.out_dir / item["slug"])
            )
            row.update(result, status="acquired")
        except RuntimeError as exc:
            row.update(status="failed", notes=str(exc))
        write_log(args.out_dir, rows)
        print(f"{row['status']}: {row['title']}", file=sys.stderr)

    print(json.dumps(rows, indent=2))
    if not any(row["status"] != "failed" for row in rows.values()):
        sys.exit(1)


if __name__ == "__main__":
    main()
