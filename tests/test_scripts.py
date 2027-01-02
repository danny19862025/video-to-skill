"""Run with: python -m unittest discover tests   (needs ffmpeg and ffprobe)"""

import contextlib
import io
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

REPO = Path(__file__).resolve().parent.parent
SCRIPTS = REPO / "skills" / "video-to-skill" / "scripts"
sys.path.insert(0, str(SCRIPTS))

import acquire_video  # noqa: E402
import build_timeline  # noqa: E402
import extract_video_samples  # noqa: E402
import validate_skill  # noqa: E402

SHOT_COLORS = {"red": (254, 0, 0), "blue": (0, 0, 254), "white": (255, 255, 255)}


def run_main(module, *args):
    out = io.StringIO()
    argv = [module.__name__, *map(str, args)]
    with mock.patch.object(sys, "argv", argv), contextlib.redirect_stdout(out), contextlib.redirect_stderr(io.StringIO()):
        module.main()
    return json.loads(out.getvalue())


def ffmpeg(*args):
    return subprocess.run(["ffmpeg", "-y", "-v", "error", *map(str, args)], check=True, capture_output=True).stdout


def make_shots(path, shots, seconds=2):
    """Solid-color shots, cycling red, blue, white."""
    names = list(SHOT_COLORS)
    inputs = []
    for i in range(shots):
        inputs += ["-f", "lavfi", "-i", f"color={names[i % 3]}:s=320x180:d={seconds}:r=25"]
    ffmpeg(*inputs, "-filter_complex", f"concat=n={shots}:v=1", "-pix_fmt", "yuv420p", path)


def shot_color(image):
    """Name of the shot color nearest the pixel in the image's bottom-right corner."""
    rgb = ffmpeg("-i", image, "-vf", "crop=8:8:iw-8:ih-8,scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-")
    return min(SHOT_COLORS, key=lambda n: sum((a - b) ** 2 for a, b in zip(rgb, SHOT_COLORS[n])))


def expected_color(seconds):
    return list(SHOT_COLORS)[int(seconds // 2) % 3]


class AnalyzerTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tmp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(tmp.cleanup)
        cls.tmp = Path(tmp.name)
        cls.video = cls.tmp / "shots.mp4"
        make_shots(cls.video, 30)
        cls.out = cls.tmp / "out"
        cls.first = run_main(extract_video_samples, cls.video, "--out-dir", cls.out, "--contact-sheet")
        cls.merged = run_main(extract_video_samples, cls.video, "--out-dir", cls.out, "--dense-window", "3:7")

    def test_cuts_cover_whole_video(self):
        self.assertEqual(self.first["scene_cut_timestamps"], [float(t) for t in range(2, 60, 2)])
        times = [f["time"] for f in self.first["scene_cut_frames"]]
        self.assertEqual((len(times), times[0], times[-1]), (12, 2.0, 58.0))

    def test_recorded_times_match_frame_content(self):
        dense = self.merged["dense_windows"][0]["frames"]
        self.assertEqual(len(dense), 8)
        for frame in self.first["timeline_frames"] + self.first["scene_cut_frames"] + dense:
            self.assertEqual(shot_color(frame["file"]), expected_color(frame["time"]), frame)

    def test_dense_pass_keeps_first_pass(self):
        for key in ("timeline_frames", "scene_cut_frames", "contact_sheet"):
            self.assertEqual(self.merged[key], self.first[key])

    def test_relative_then_absolute_path_is_same_video(self):
        out = self.tmp / "paths"
        with contextlib.chdir(self.tmp):
            run_main(extract_video_samples, "shots.mp4", "--out-dir", out)
        merged = run_main(extract_video_samples, self.video, "--out-dir", out, "--dense-window", "3:7")
        self.assertIn("timeline_frames", merged)

    def test_ocr_failure_on_one_frame_keeps_the_rest(self):
        frames = [{"time": 0, "file": "bad.jpg"}, {"time": 1, "file": "good.jpg"}]
        good = mock.Mock(stdout="npm  install\n")
        with mock.patch.object(extract_video_samples.shutil, "which", return_value="tesseract"), mock.patch.object(
            extract_video_samples, "run_cmd", side_effect=[RuntimeError("no language data"), good]
        ), contextlib.redirect_stderr(io.StringIO()):
            self.assertTrue(extract_video_samples.add_ocr_text(frames))
        self.assertEqual([f.get("ocr") for f in frames], [None, "npm install"])

    def test_different_video_starts_fresh(self):
        other = self.tmp / "other.mp4"
        make_shots(other, 1)
        out = self.tmp / "reused"
        run_main(extract_video_samples, self.video, "--out-dir", out, "--dense-window", "3:7")
        result = run_main(extract_video_samples, other, "--out-dir", out)
        self.assertNotIn("dense_windows", result)
        self.assertEqual(result["scene_cut_frames"], [])

    def test_results_from_older_version_are_dropped(self):
        out = self.tmp / "old"
        out.mkdir()
        old = {"metadata": {"file": str(self.video)}, "dense_windows": [{"window": "0-1", "frames": ["a.jpg"]}]}
        (out / "metadata.json").write_text(json.dumps(old), encoding="utf-8")
        with self.assertRaisesRegex(SystemExit, "older version"):
            run_main(build_timeline, out)
        merged = run_main(extract_video_samples, self.video, "--out-dir", out, "--dense-window", "3:7")
        self.assertEqual([w["window"] for w in merged["dense_windows"]], ["3.00s-7.00s"])
        self.assertEqual(run_main(build_timeline, out)["speech_cues"], 0)

    def test_non_ascii_chapter_title(self):
        chapters = self.tmp / "chapters.txt"
        chapters.write_text(
            ";FFMETADATA1\n[CHAPTER]\nTIMEBASE=1/1\nSTART=0\nEND=5\ntitle=Don\u2019t skip \u65e5\u672c\n", encoding="utf-8"
        )
        video = self.tmp / "titled.mp4"
        ffmpeg("-i", self.video, "-i", chapters, "-map_metadata", "1", "-c", "copy", video)
        self.assertEqual(
            extract_video_samples.inspect_video(video)["chapters"][0]["title"], "Don\u2019t skip \u65e5\u672c"
        )


class TimelineTest(unittest.TestCase):
    ROLLING = (
        "WEBVTT\nKind: captions\n\n"
        "00:00:00.160 --> 00:00:02.389 align:start\n \nopen<00:00:00.480><c> the</c><c> menu</c>\n\n"
        "00:00:02.389 --> 00:00:02.399 align:start\nopen the menu\n \n\n"
        "00:00:02.399 --> 00:00:05.000 align:start\nopen the menu\nand<00:00:03.000><c> click R&amp;D</c>\n"
    )

    def test_rolling_captions_are_not_repeated(self):
        cues = build_timeline.parse_captions(self.ROLLING)
        self.assertEqual([c["text"] for c in cues], ["open the menu", "and click R&D"])

    def test_srt_keeps_genuine_repeats(self):
        srt = "1\n00:00:01,000 --> 00:00:02,000\nGo!\n\n2\n01:00:03,500 --> 01:00:04,000\nGo!\n"
        self.assertEqual([c["start"] for c in build_timeline.parse_captions(srt)], [1.0, 3603.5])

    def test_cut_is_kept_when_another_frame_shares_its_time(self):
        analysis = {"scene_cut_timestamps": [1.25], "timeline_frames": [{"time": 1.25, "file": "k/t.jpg"}]}
        self.assertIn("[00:01.2] **Cut**", build_timeline.render_timeline([], analysis))

    def test_timeline_is_chronological(self):
        analysis = {
            "metadata": {"chapters": [{"title": "Setup", "start_seconds": 5.0}]},
            "scene_cut_timestamps": [7.0],
            "timeline_frames": [{"time": 2.0, "file": "k/timeline_01.jpg", "ocr": "npm install"}],
        }
        cues = [{"start": 1.0, "end": 2.0, "text": "First"}, {"start": 6.0, "end": 7.0, "text": "Second"}]
        text = build_timeline.render_timeline(cues, analysis)
        order = [text.index(s) for s in ("First", "npm install", "## Setup", "Second", "**Cut**")]
        self.assertEqual(order, sorted(order))


class AcquireTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.out = Path(tmp.name)

    def test_playlist_survives_failure_and_resumes(self):
        playlist = {
            "_type": "playlist",
            "entries": [
                {"id": "good", "ie_key": "Youtube", "url": "https://y/good", "title": "A | B"},
                {"id": "gone", "ie_key": "Youtube", "url": "https://y/gone", "title": "Gone"},
            ],
        }

        def fake_download(url, item_dir):
            if url.endswith("gone"):
                raise RuntimeError("ERROR: Private video")
            item_dir.mkdir(parents=True)
            (item_dir / "video.mp4").touch()
            return {"title": "A | B", "duration": 61, "video": str(item_dir / "video.mp4"), "captions": None, "notes": ""}

        with mock.patch.object(acquire_video, "run_ytdlp", return_value=json.dumps(playlist)), mock.patch.object(
            acquire_video, "download", side_effect=fake_download
        ) as download:
            rows = run_main(acquire_video, "https://y/list", "--out-dir", self.out)
            self.assertEqual([r["status"] for r in rows.values()], ["acquired", "failed"])
            run_main(acquire_video, "https://y/list", "--out-dir", self.out)
        self.assertEqual([c.args[0] for c in download.call_args_list], ["https://y/good", "https://y/gone", "https://y/gone"])
        log = (self.out / "sources.md").read_text(encoding="utf-8")
        self.assertIn("A \\| B", log)
        self.assertIn("Private video", log)

    def test_caption_choice_prefers_spoken_language(self):
        choose = acquire_video.choose_caption_language
        auto = {"en": [], "fr-orig": [], "fr": []}
        self.assertEqual(choose({"language": "fr", "subtitles": {"en": [], "fr-FR": []}}), ("--write-subs", "fr-FR"))
        self.assertEqual(choose({"language": "fr", "subtitles": {"en": []}, "automatic_captions": auto}), ("--write-auto-subs", "fr-orig"))
        self.assertIsNone(choose({"subtitles": {"live_chat": []}}))

    def test_same_file_name_on_two_sites_does_not_collide(self):
        slugs = {acquire_video.item_slug("Generic", "video", url) for url in ("https://a/video.mp4", "https://b/video.mp4")}
        self.assertEqual(len(slugs), 2)


class ValidatorTest(unittest.TestCase):
    def check(self, description="Builds weekly reports. Use when asked for a report.", name="my-skill", extra=""):
        with tempfile.TemporaryDirectory() as tmp:
            skill = Path(tmp) / name
            skill.mkdir()
            body = "# Title\n\n## Steps\n\n" + "Do the concrete thing described here. " * 4
            (skill / "SKILL.md").write_text(
                f"---\nname: {name}\ndescription: {description}\n---\n{body}\n{extra}\n", encoding="utf-8"
            )
            return validate_skill.validate_skill(skill, None, False)

    def test_limits_and_links(self):
        self.assertTrue(self.check()["passed"])
        self.assertTrue(self.check(extra="[site](https://x.com) [top](#title)\n```\n[a](b.md)\n```")["passed"])
        self.assertTrue(self.check(extra="1. Write `[text](url.md)`:\n   ```md\n   [a](b.md)\n   ```")["passed"])
        self.assertFalse(self.check(description="x" * 1025)["passed"])
        self.assertFalse(self.check(description="Makes reports: weekly ones, when asked.")["passed"])
        self.assertFalse(self.check(name="my--skill")["passed"])
        self.assertFalse(self.check(extra="[guide](references/missing.md)")["passed"])

    def test_every_shipped_skill_passes(self):
        skills = [p.parent for p in REPO.glob("examples/*/SKILL.md")] + [SCRIPTS.parent]
        for skill in skills:
            with self.subTest(skill.name):
                self.assertEqual(validate_skill.validate_skill(skill, None, False)["errors"], [])


if __name__ == "__main__":
    unittest.main()
