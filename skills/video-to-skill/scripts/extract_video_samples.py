#!/usr/bin/env python3
"""Inspect a local video, extract keyframes for visual/VFX analysis, and
optionally trim a clean ~3s reference clip for video-referenced generation.

Uses only Python stdlib + ffmpeg/ffprobe.
"""

import argparse
import json
import math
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
            str(video_path),
        ]
    )
    raw = json.loads(res.stdout)
    streams = raw.get("streams", [])
    fmt = raw.get("format", {})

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

    # 2. Scene-change keyframes (useful for spotting transitions & cuts)
    scene_dir = out_dir / "scene_cuts"
    scene_dir.mkdir(parents=True, exist_ok=True)
    run_cmd(
        [
            ffmpeg,
            "-y",
            "-v",
            "error",
            "-i",
            str(video_path),
            "-vf",
            f"select='gt(scene,{scene_threshold})',scale='min(960,iw)':-2",
            "-vsync",
            "vfr",
            "-frames:v",
            str(max(count, 12)),
            str(scene_dir / "cut_%02d.jpg"),
        ]
    )
    scene_frames = sorted(str(p) for p in scene_dir.glob("cut_*.jpg"))

    return {
        "timeline_frames": timeline_frames,
        "scene_cut_frames": scene_frames,
    }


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
        description="Inspect a video, extract keyframes, and optionally cut a reference clip."
    )
    parser.add_argument("video", type=Path, help="Path to the local video file.")
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=Path("./video_analysis"),
        help="Output directory for metadata, keyframes, and reference clip.",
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
    frames = extract_keyframes(
        args.video,
        args.out_dir,
        args.keyframes,
        metadata["duration_seconds"],
        args.scene_threshold,
    )

    result = {
        "metadata": metadata,
        **frames,
    }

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
