#!/usr/bin/env python3
"""Analyze a local video for video-to-skill Stage 02 (Analyze):
- Inspects metadata, streams, and chapter markers via ffprobe
- Extracts evenly spaced timeline keyframes and scene-change cut frames (with timestamps),
  sampling cuts across the whole video rather than only its opening
- Builds a timestamped contact sheet (contact_sheet.jpg) for fast agent vision inspection
- Pulls denser frames ONLY inside targeted --dense-window START:END ranges where needed
- Optionally runs lightweight OCR (tesseract, if installed) on extracted frames
- Optionally trims a clean ~3s normalized reference clip for R2V video generation

Results accumulate in metadata.json, so a --dense-window follow-up keeps the first pass.

Uses only Python stdlib + ffmpeg/ffprobe (plus optional tesseract for --ocr).
"""

import argparse
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


# Raise when metadata.json changes shape, so results from older versions are not merged in.
METADATA_FORMAT = 2


def require_binary(name: str) -> str:
    path = shutil.which(name)
    if not path:
        print(
            f"Error: '{name}' is not installed or not on PATH. "
            "Install it first (e.g., `sudo apt-get update && sudo apt-get install -y ffmpeg`).",
            file=sys.stderr,
        )
        sys.exit(1)
    return path


def run_cmd(cmd: list[str]) -> subprocess.CompletedProcess:
    # ffmpeg, ffprobe and tesseract emit UTF-8; the Windows default codepage would garble titles.
    proc = subprocess.run(cmd, capture_output=True, encoding="utf-8", errors="replace")
    if proc.returncode != 0:
        raise RuntimeError(f"{Path(cmd[0]).name} failed: {proc.stderr.strip()[-800:]}")
    return proc


def parse_timecode(value: str) -> float:
    """Parse seconds or MM:SS / HH:MM:SS into float seconds."""
    text = value.strip()
    if ":" not in text:
        return float(text)
    parts = [float(p) for p in text.split(":")]
    if len(parts) == 2:
        return parts[0] * 60.0 + parts[1]
    if len(parts) == 3:
        return parts[0] * 3600.0 + parts[1] * 60.0 + parts[2]
    raise ValueError(f"Unsupported timecode: {value}")


def parse_dense_window(spec: str) -> tuple[float, float]:
    """Parse START:END (supports seconds or MM:SS, e.g. '14:22' or '01:10-01:25')."""
    if "-" in spec:
        start_s, end_s = spec.split("-", 1)
    elif spec.count(":") == 1:
        start_s, end_s = spec.split(":", 1)
    else:
        raise ValueError(
            f"Invalid --dense-window '{spec}'. Use START:END in seconds (e.g. 14:22) "
            "or START-END timecodes (e.g. 01:10-01:25)."
        )
    start = parse_timecode(start_s)
    end = parse_timecode(end_s)
    if end <= start:
        raise ValueError(f"--dense-window end ({end}) must be greater than start ({start}).")
    return start, end


def inspect_video(video_path: Path) -> dict:
    ffprobe = require_binary("ffprobe")
    res = run_cmd(
        [
            ffprobe,
            "-v",
            "error",
            "-print_format",
            "json",
            "-show_format",
            "-show_streams",
            "-show_chapters",
            str(video_path),
        ]
    )
    raw = json.loads(res.stdout)
    streams = raw.get("streams", [])
    fmt = raw.get("format", {})
    raw_chapters = raw.get("chapters", [])

    vstream = next((s for s in streams if s.get("codec_type") == "video"), None)
    astream = next((s for s in streams if s.get("codec_type") == "audio"), None)
    if not vstream:
        raise RuntimeError(f"No video stream found in {video_path}")

    width = int(vstream.get("width", 0))
    height = int(vstream.get("height", 0))
    duration = float(fmt.get("duration") or vstream.get("duration") or 0.0)

    fps_str = vstream.get("avg_frame_rate") or vstream.get("r_frame_rate") or "0/1"
    num, _, den = fps_str.partition("/")
    fps = round(float(num) / float(den), 2) if den and float(den) != 0 else 0.0

    gcd = math.gcd(width, height) if width and height else 1
    aspect_ratio = f"{width // gcd}:{height // gcd}" if width and height else "unknown"
    orientation = "landscape" if width >= height else "portrait"

    chapters = [
        {
            "title": (c.get("tags") or {}).get("title") or f"Chapter {idx + 1}",
            "start_seconds": round(float(c.get("start_time", 0.0)), 2),
            "end_seconds": round(float(c.get("end_time", 0.0)), 2),
        }
        for idx, c in enumerate(raw_chapters)
    ]

    return {
        "file": str(video_path),
        "duration_seconds": round(duration, 2),
        "width": width,
        "height": height,
        "aspect_ratio": aspect_ratio,
        "orientation": orientation,
        "fps": fps,
        "video_codec": vstream.get("codec_name"),
        "has_audio": astream is not None,
        "audio_codec": astream.get("codec_name") if astream else None,
        "size_mb": round(video_path.stat().st_size / (1024 * 1024), 2),
        "chapters": chapters,
    }


def format_timestamp(seconds: float) -> str:
    total = int(seconds)
    hours, minutes, secs = total // 3600, total % 3600 // 60, total % 60
    return f"{hours:02d}:{minutes:02d}:{secs:02d}" if hours else f"{minutes:02d}:{secs:02d}"


def format_precise(seconds: float) -> str:
    """Timestamp with tenths, since Reels often cut several times a second."""
    tenths = int(seconds * 10 + 1e-6)
    return f"{format_timestamp(tenths // 10)}.{tenths % 10}"


def grab_frame(video_path: Path, seconds: float, out_path: Path, vf: str) -> bool:
    """Save the frame shown at an exact time. Returns False when no frame exists there."""
    out_path.unlink(missing_ok=True)
    run_cmd(
        [
            require_binary("ffmpeg"), "-y", "-v", "error",
            "-ss", f"{seconds:.3f}", "-i", str(video_path),
            "-vf", vf, "-frames:v", "1", "-q:v", "3", str(out_path),
        ]
    )
    return out_path.exists()


def grab_frames(video_path: Path, out_dir: Path, prefix: str, times: list[float]) -> list[dict]:
    out_dir.mkdir(parents=True, exist_ok=True)
    for stale in out_dir.glob(f"{prefix}_*.jpg"):
        stale.unlink()
    frames = []
    for idx, seconds in enumerate(times, start=1):
        path = out_dir / f"{prefix}_{idx:02d}.jpg"
        if grab_frame(video_path, seconds, path, "scale='min(960,iw)':-2,format=yuvj420p"):
            frames.append({"time": round(seconds, 2), "file": str(path)})
    return frames


def evenly_spaced_times(duration: float, count: int) -> list[float]:
    """Midpoints of equal slices, which avoids black first and last frames."""
    return [duration * (i + 0.5) / count for i in range(count)]


def detect_scene_cuts(video_path: Path, threshold: float) -> list[float]:
    proc = run_cmd(
        [
            require_binary("ffmpeg"), "-v", "info", "-i", str(video_path), "-an",
            "-vf", f"select='gt(scene,{threshold})',showinfo", "-f", "null", "-",
        ]
    )
    return [float(m) for m in re.findall(r"pts_time:\s*([0-9]+(?:\.[0-9]+)?)", proc.stderr)]


def spread(items: list[float], limit: int) -> list[float]:
    """Pick at most `limit` items spanning the whole list, including both ends."""
    if len(items) <= limit:
        return items
    step = (len(items) - 1) / max(limit - 1, 1)
    return [items[round(i * step)] for i in range(limit)]


def extract_keyframes(
    video_path: Path, out_dir: Path, count: int, duration: float, scene_threshold: float
) -> dict:
    cuts = detect_scene_cuts(video_path, scene_threshold)
    return {
        "timeline_frames": grab_frames(
            video_path, out_dir / "keyframes", "timeline", evenly_spaced_times(duration, count)
        ),
        "scene_cut_frames": grab_frames(
            video_path, out_dir / "scene_cuts", "cut", spread(cuts, max(count, 12))
        ),
        "scene_cut_timestamps": [round(c, 2) for c in cuts],
    }


def build_contact_sheet(
    video_path: Path, out_dir: Path, duration: float, cols: int, rows: int
) -> dict:
    """Tile evenly spaced frames, each labeled with its source time, into one image."""
    times = evenly_spaced_times(duration, cols * rows)
    sheet_path = out_dir / "contact_sheet.jpg"
    labeled = True
    # Windows ffmpeg builds have no default font, so name one that Windows always ships.
    arial = Path(os.environ.get("WINDIR", "")) / "Fonts" / "arial.ttf"
    font = f"fontfile='{arial.as_posix().replace(':', chr(92) + ':')}':" if arial.exists() else ""
    with tempfile.TemporaryDirectory() as tmp:
        tiles = 0
        for seconds in times:
            tile = Path(tmp) / f"tile_{tiles:03d}.jpg"
            label = format_precise(seconds).replace(":", "\\:")
            scale = "scale=360:-2,format=yuvj420p"
            drawtext = (
                f"{scale},drawtext={font}text='{label}':x=8:y=8:fontsize=24:"
                "fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=6"
            )
            if labeled:
                try:
                    tiles += grab_frame(video_path, seconds, tile, drawtext)
                    continue
                except RuntimeError as exc:
                    # Some ffmpeg builds ship without drawtext or any usable font.
                    print(f"Warning: contact sheet has no time labels ({exc})", file=sys.stderr)
                    labeled = False
            tiles += grab_frame(video_path, seconds, tile, scale)
        run_cmd(
            [
                require_binary("ffmpeg"), "-y", "-v", "error",
                "-i", str(Path(tmp) / "tile_%03d.jpg"),
                "-vf", f"tile={cols}x{rows}:padding=4:margin=4:color=0x12141A",
                "-frames:v", "1", "-q:v", "3", str(sheet_path),
            ]
        )
    return {
        "file": str(sheet_path),
        "labeled": labeled,
        "tile_times": [round(t, 2) for t in times],
    }


def extract_dense_windows(
    video_path: Path,
    out_dir: Path,
    windows: list[tuple[float, float]],
    dense_fps: float,
) -> list[dict]:
    """Pull denser frames ONLY inside targeted time windows where detail is high."""
    ffmpeg = require_binary("ffmpeg")
    dense_root = out_dir / "dense_frames"
    dense_root.mkdir(parents=True, exist_ok=True)
    outputs = []

    for start, end in windows:
        win_dir = dense_root / f"window_{start:g}s_{end:g}s"
        win_dir.mkdir(parents=True, exist_ok=True)
        for stale in win_dir.glob("frame_*.jpg"):
            stale.unlink()
        run_cmd(
            [
                ffmpeg,
                "-y",
                "-v",
                "error",
                "-ss",
                str(start),
                "-to",
                str(end),
                "-i",
                str(video_path),
                "-vf",
                f"fps={dense_fps}:round=up,scale='min(1280,iw)':-2",
                str(win_dir / "frame_%03d.jpg"),
            ]
        )
        frames = [
            {"time": round(start + i / dense_fps, 2), "file": str(path)}
            for i, path in enumerate(sorted(win_dir.glob("frame_*.jpg")))
        ]
        outputs.append(
            {
                "window": f"{start:.2f}s-{end:.2f}s",
                "fps": dense_fps,
                "frame_count": len(frames),
                "frames": frames,
            }
        )
    return outputs


def add_ocr_text(frames: list[dict]) -> bool:
    """Add an 'ocr' field to each frame that has readable text. False if tesseract is absent."""
    tesseract = shutil.which("tesseract")
    if not tesseract:
        return False
    for frame in frames:
        try:
            output = run_cmd([tesseract, frame["file"], "stdout", "--psm", "6"]).stdout
        except RuntimeError as exc:
            print(f"Warning: no OCR for {frame['file']}: {exc}", file=sys.stderr)
            continue
        text = " ".join(output.split())
        if text:
            frame["ocr"] = text[:2000]
    return True


def load_previous(meta_path: Path, video_path: Path) -> dict:
    """Earlier results for this same video, so follow-up passes add to them."""
    if not meta_path.exists():
        return {}
    previous = json.loads(meta_path.read_text(encoding="utf-8"))
    same_video = previous.get("metadata", {}).get("file") == str(video_path)
    return previous if same_video and previous.get("format") == METADATA_FORMAT else {}


def merge_dense_windows(previous: list[dict], new: list[dict]) -> list[dict]:
    replaced = {w["window"] for w in new}
    return [w for w in previous if w["window"] not in replaced] + new


def trim_reference_clip(
    video_path: Path,
    out_path: Path,
    start: float,
    duration: float,
    orientation: str,
) -> str:
    ffmpeg = require_binary("ffmpeg")
    scale = (
        "scale='min(1280,iw)':'min(720,ih)':force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2"
        if orientation == "landscape"
        else "scale='min(720,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2"
    )
    run_cmd(
        [
            ffmpeg,
            "-y",
            "-v",
            "error",
            "-ss",
            str(start),
            "-i",
            str(video_path),
            "-t",
            str(duration),
            "-vf",
            scale,
            "-r",
            "24",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            "20",
            "-c:a",
            "aac",
            "-b:a",
            "128k",
            str(out_path),
        ]
    )
    return str(out_path)


def main() -> None:
    parser = argparse.ArgumentParser(
        description=(
            "Inspect a video, align chapters and scene cuts, generate a contact sheet, "
            "pull targeted dense frames, optionally run OCR, and trim a 3s reference clip."
        )
    )
    parser.add_argument("video", type=Path, help="Path to the local video file.")
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=Path("./video_analysis"),
        help="Output directory for metadata, contact sheet, keyframes, and clips.",
    )
    parser.add_argument(
        "--keyframes",
        type=int,
        default=12,
        help="Number of evenly spaced timeline keyframes to extract (default: 12).",
    )
    parser.add_argument(
        "--scene-threshold",
        type=float,
        default=0.32,
        help="FFmpeg scene-change detection threshold 0.0-1.0 (default: 0.32).",
    )
    parser.add_argument(
        "--contact-sheet",
        action="store_true",
        help="Generate a tiled contact_sheet.jpg for fast visual overview inspection.",
    )
    parser.add_argument(
        "--sheet-grid",
        type=str,
        default="4x3",
        help="Columns x rows for --contact-sheet (default: 4x3).",
    )
    parser.add_argument(
        "--dense-window",
        action="append",
        default=[],
        help=(
            "Targeted time range to pull denser frames (repeatable). "
            "Format: START:END in seconds (e.g. 14:22) or MM:SS-MM:SS (e.g. 01:10-01:25)."
        ),
    )
    parser.add_argument(
        "--dense-fps",
        type=float,
        default=2.0,
        help="Frames per second for --dense-window extraction (default: 2.0).",
    )
    parser.add_argument(
        "--ocr",
        action="store_true",
        help="Run optional OCR via tesseract (if installed) on every frame this run extracts.",
    )
    parser.add_argument(
        "--clip-start",
        type=float,
        default=None,
        help="Optional start time (seconds) to trim a normalized reference clip.",
    )
    parser.add_argument(
        "--clip-duration",
        type=float,
        default=3.0,
        help="Duration (seconds) of the reference clip when --clip-start is set (default: 3.0).",
    )
    args = parser.parse_args()

    if not args.video.exists():
        print(f"Error: video file not found: {args.video}", file=sys.stderr)
        sys.exit(1)

    # Follow-up runs match on this path, and build_timeline.py may run from another folder.
    args.video = args.video.resolve()
    if args.keyframes < 1 or args.dense_fps <= 0:
        raise SystemExit("--keyframes must be at least 1 and --dense-fps must be above 0.")
    grid = re.fullmatch(r"([1-9]\d?)x([1-9]\d?)", args.sheet_grid.lower())
    if not grid:
        raise SystemExit(f"Invalid --sheet-grid '{args.sheet_grid}'; expected COLSxROWS (e.g. 4x3).")
    try:
        windows = [parse_dense_window(w) for w in args.dense_window]
    except ValueError as exc:
        raise SystemExit(str(exc)) from exc

    args.out_dir.mkdir(parents=True, exist_ok=True)
    meta_path = args.out_dir / "metadata.json"
    metadata = inspect_video(args.video)
    result = load_previous(meta_path, args.video)
    result.update(format=METADATA_FORMAT, metadata=metadata)
    new_frames: list[dict] = []

    # A lone --dense-window is a follow-up, so skip the redundant full pass.
    if not windows or args.contact_sheet or args.clip_start is not None:
        duration = metadata["duration_seconds"]
        keyframes = extract_keyframes(
            args.video, args.out_dir, args.keyframes, duration, args.scene_threshold
        )
        result.update(keyframes)
        new_frames += keyframes["timeline_frames"] + keyframes["scene_cut_frames"]
        if args.contact_sheet:
            result["contact_sheet"] = build_contact_sheet(
                args.video, args.out_dir, duration, int(grid[1]), int(grid[2])
            )
        if args.clip_start is not None:
            result["reference_clip"] = trim_reference_clip(
                args.video,
                args.out_dir / f"ref_clip_{int(round(args.clip_duration))}s.mp4",
                args.clip_start,
                args.clip_duration,
                metadata["orientation"],
            )

    if windows:
        dense = extract_dense_windows(args.video, args.out_dir, windows, args.dense_fps)
        result["dense_windows"] = merge_dense_windows(result.get("dense_windows", []), dense)
        new_frames += [frame for window in dense for frame in window["frames"]]

    if args.ocr and not add_ocr_text(new_frames):
        print("Warning: tesseract not installed, so no OCR; read the frames visually.", file=sys.stderr)

    meta_path.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
