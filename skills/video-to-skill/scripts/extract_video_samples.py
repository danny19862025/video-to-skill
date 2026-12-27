#!/usr/bin/env python3
"""Analyze a local video for video-to-skill Stage 02 (Analyze):
- Inspects metadata, streams, and chapter markers via ffprobe
- Extracts evenly spaced timeline keyframes and scene-change cut frames (with timestamps)
- Builds a timestamped contact sheet (contact_sheet.jpg) for fast agent vision inspection
- Pulls denser frames ONLY inside targeted --dense-window START:END ranges where needed
- Optionally runs lightweight OCR (tesseract, if installed) on extracted frames
- Optionally trims a clean ~3s normalized reference clip for R2V video generation

Uses only Python stdlib + ffmpeg/ffprobe (plus optional tesseract for --ocr).
"""

import argparse
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path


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
    return subprocess.run(cmd, capture_output=True, text=True, check=True)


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


def extract_keyframes(
    video_path: Path,
    out_dir: Path,
    count: int,
    duration: float,
    scene_threshold: float,
) -> dict:
    ffmpeg = require_binary("ffmpeg")
    frames_dir = out_dir / "keyframes"
    frames_dir.mkdir(parents=True, exist_ok=True)

    # 1. Evenly spaced timeline keyframes for pacing & layout analysis
    interval = max(duration / max(count, 1), 0.25) if duration > 0 else 1.0
    fps_filter = f"fps=1/{interval:.4f},scale='min(960,iw)':-2"
    run_cmd(
        [
            ffmpeg,
            "-y",
            "-v",
            "error",
            "-i",
            str(video_path),
            "-vf",
            fps_filter,
            "-frames:v",
            str(count),
            str(frames_dir / "timeline_%02d.jpg"),
        ]
    )
    timeline_frames = sorted(str(p) for p in frames_dir.glob("timeline_*.jpg"))

    # 2. Scene-change keyframes + exact timestamps via showinfo
    scene_dir = out_dir / "scene_cuts"
    scene_dir.mkdir(parents=True, exist_ok=True)
    # ffmpeg 8 fails on videos with no scene cuts unless the JPEG pixel format is explicit.
    scene_proc = subprocess.run(
        [
            ffmpeg,
            "-y",
            "-v",
            "info",
            "-i",
            str(video_path),
            "-vf",
            f"select='gt(scene,{scene_threshold})',showinfo,scale='min(960,iw)':-2,format=yuvj420p",
            "-vsync",
            "vfr",
            "-frames:v",
            str(max(count, 12)),
            str(scene_dir / "cut_%02d.jpg"),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    scene_timestamps = [
        round(float(m), 2)
        for m in re.findall(r"pts_time:([0-9]+(?:\.[0-9]+)?)", scene_proc.stderr)
    ]
    scene_frames = sorted(str(p) for p in scene_dir.glob("cut_*.jpg"))

    return {
        "timeline_frames": timeline_frames,
        "scene_cut_frames": scene_frames,
        "scene_cut_timestamps": scene_timestamps[: len(scene_frames)],
    }


def build_contact_sheet(
    video_path: Path,
    out_dir: Path,
    duration: float,
    cols: int,
    rows: int,
) -> str:
    """Build a single tiled contact sheet image for rapid multimodal vision inspection."""
    ffmpeg = require_binary("ffmpeg")
    total_tiles = max(1, cols * rows)
    interval = max(duration / total_tiles, 0.25) if duration > 0 else 1.0
    sheet_path = out_dir / "contact_sheet.jpg"

    vf = (
        f"fps=1/{interval:.4f},"
        f"scale=360:-2,"
        f"tile={cols}x{rows}:padding=4:margin=4:color=0x12141A"
    )
    run_cmd(
        [
            ffmpeg,
            "-y",
            "-v",
            "error",
            "-i",
            str(video_path),
            "-vf",
            vf,
            "-frames:v",
            "1",
            "-q:v",
            "3",
            str(sheet_path),
        ]
    )
    return str(sheet_path)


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

    for idx, (start, end) in enumerate(windows, start=1):
        win_dir = dense_root / f"window_{idx:02d}_{int(start)}s_{int(end)}s"
        win_dir.mkdir(parents=True, exist_ok=True)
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
                f"fps={dense_fps},scale='min(1280,iw)':-2",
                str(win_dir / "frame_%03d.jpg"),
            ]
        )
        frames = sorted(str(p) for p in win_dir.glob("frame_*.jpg"))
        outputs.append(
            {
                "window": f"{start:.2f}s-{end:.2f}s",
                "fps": dense_fps,
                "frame_count": len(frames),
                "frames": frames,
            }
        )
    return outputs


def run_optional_ocr(frame_paths: list[str]) -> dict:
    """Run lightweight OCR via tesseract if installed; report cleanly if absent."""
    tesseract = shutil.which("tesseract")
    if not tesseract:
        return {
            "available": False,
            "note": "tesseract not installed; inspect contact_sheet.jpg or keyframes visually instead.",
            "frames": {},
        }
    extracted = {}
    for fp in frame_paths:
        proc = subprocess.run(
            [tesseract, fp, "stdout", "--psm", "6"],
            capture_output=True,
            text=True,
        )
        text = " ".join(proc.stdout.split())
        if text:
            extracted[Path(fp).name] = text[:500]
    return {"available": True, "frames": extracted}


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
        help="Run optional OCR via tesseract (if installed) on timeline keyframes.",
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

    args.out_dir.mkdir(parents=True, exist_ok=True)
    metadata = inspect_video(args.video)
    result: dict = {"metadata": metadata}

    # If user only asked for targeted --dense-window follow-up frames, skip redundant full pass
    if args.dense_window and not args.contact_sheet and args.clip_start is None:
        windows = [parse_dense_window(w) for w in args.dense_window]
        result["dense_windows"] = extract_dense_windows(
            args.video, args.out_dir, windows, args.dense_fps
        )
    else:
        frames = extract_keyframes(
            args.video,
            args.out_dir,
            args.keyframes,
            metadata["duration_seconds"],
            args.scene_threshold,
        )
        result.update(frames)

        if args.contact_sheet:
            try:
                cols_s, rows_s = args.sheet_grid.lower().split("x", 1)
                cols, rows = int(cols_s), int(rows_s)
            except ValueError as exc:
                raise SystemExit(f"Invalid --sheet-grid '{args.sheet_grid}'; expected COLSxROWS (e.g. 4x3).") from exc
            result["contact_sheet"] = build_contact_sheet(
                args.video, args.out_dir, metadata["duration_seconds"], cols, rows
            )

        if args.dense_window:
            windows = [parse_dense_window(w) for w in args.dense_window]
            result["dense_windows"] = extract_dense_windows(
                args.video, args.out_dir, windows, args.dense_fps
            )

        if args.ocr:
            result["ocr"] = run_optional_ocr(frames["timeline_frames"])

        if args.clip_start is not None:
            clip_name = f"ref_clip_{int(round(args.clip_duration))}s.mp4"
            clip_path = args.out_dir / clip_name
            result["reference_clip"] = trim_reference_clip(
                args.video,
                clip_path,
                args.clip_start,
                args.clip_duration,
                metadata["orientation"],
            )

    meta_path = args.out_dir / "metadata.json"
    meta_path.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
