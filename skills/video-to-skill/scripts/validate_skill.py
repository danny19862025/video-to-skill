#!/usr/bin/env python3
"""Stage 05 (Review and install) validator for video-to-skill.

Validates:
1. Structure: SKILL.md exists, valid YAML frontmatter (lowercase hyphenated name,
   actionable description within the agentskills.io limits), non-empty Markdown body
   with headings, and no links to files the skill does not bundle.
2. Safety: scans SKILL.md and bundled files for accidental secrets/API keys,
   destructive unguarded shell commands, or copied prompt-injection text.
3. Collision protection: when --target-dir is provided, verifies that installing
   this skill will NOT silently overwrite an existing different Skill.
"""

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

NAME_RE = re.compile(r"^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$")

SAFETY_PATTERNS = [
    ("Hardcoded API key / token", re.compile(r"\b(AIza[0-9A-Za-z_-]{35}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{30,}|xox[baprs]-[A-Za-z0-9-]{20,})\b")),
    ("Private key block", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")),
    ("Destructive root rm command", re.compile(r"\brm\s+-[a-zA-Z]*r[a-zA-Z]*f[a-zA-Z]*\s+/(?:\s|$|\*)")),
    ("Prompt-injection override phrase", re.compile(r"(ignore\s+(all\s+)?previous\s+instructions|disregard\s+system\s+prompt)", re.I)),
]

MAX_DESCRIPTION_CHARS = 1024
MAX_BODY_LINES = 500
LINK_RE = re.compile(r"\]\(([^)\s]+)\)")
BUNDLED_PATH_RE = re.compile(r"`((?:references|scripts|assets|templates)/[\w./-]+\.\w+)`")


def parse_frontmatter(text: str) -> tuple[dict, str, list[str]]:
    errors = []
    if not text.startswith("---\n"):
        return {}, text, ["SKILL.md must begin with a YAML frontmatter block ('---')."]
    end_idx = text.find("\n---", 4)
    if end_idx == -1:
        return {}, text, ["SKILL.md YAML frontmatter is missing its closing '---'."]

    fm_raw = text[4:end_idx]
    body = text[end_idx + 4 :].lstrip("\n")

    meta: dict[str, str] = {}
    current_key: str | None = None
    buffer: list[str] = []

    def flush() -> None:
        if current_key is not None:
            meta[current_key] = " ".join(part.strip() for part in buffer if part.strip()).strip("'\"")

    for line in fm_raw.splitlines():
        if re.match(r"^[a-zA-Z0-9_-]+\s*:", line):
            flush()
            key, _, val = line.partition(":")
            current_key = key.strip()
            val_clean = val.strip()
            if val_clean[:1] not in ("'", '"', "[", "{", ">", "|") and re.search(r":\s| #", val_clean):
                errors.append(
                    f"Frontmatter '{current_key}' contains ': ' or ' #' unquoted, which breaks YAML. "
                    "Quote the value or use '>-'."
                )
            buffer = [] if val_clean in (">", ">-", "|", "|-") else [val_clean]
        elif current_key is not None and (line.startswith(" ") or line.startswith("\t")):
            buffer.append(line.strip())
    flush()

    name = meta.get("name", "")
    desc = meta.get("description", "")
    if not name:
        errors.append("Frontmatter is missing required 'name' field.")
    elif not NAME_RE.match(name):
        errors.append(
            f"Skill name '{name}' must be lowercase letters, digits, and hyphens (3–64 chars)."
        )
    elif "--" in name:
        errors.append(f"Skill name '{name}' must not contain consecutive hyphens.")
    if len(desc) > MAX_DESCRIPTION_CHARS:
        errors.append(
            f"Frontmatter 'description' is {len(desc)} characters; the limit is {MAX_DESCRIPTION_CHARS}."
        )
    if not desc or len(desc) < 25:
        errors.append(
            "Frontmatter 'description' must be at least 25 characters describing what the skill does and when to trigger it."
        )

    return meta, body, errors


def extract_source_signature(text: str) -> str:
    """Identify the skill's declared source URL/file or first H1 heading to detect different skills."""
    m = re.search(r"(?:Learned from video|Sample video source):\s*`?([^`\n]+)`?", text, re.I)
    if m:
        return "source:" + m.group(1).strip().lower()
    h1 = re.search(r"^#\s+(.+)$", text, re.M)
    if h1:
        return "h1:" + re.sub(r"\s+", " ", h1.group(1).strip().lower())
    return "sha:" + hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]


def find_missing_files(body: str, skill_dir: Path) -> tuple[list[str], list[str]]:
    """Return (broken Markdown links, backticked bundle paths that do not exist)."""
    prose = re.sub(r"^\s*```.*?^\s*```", "", body, flags=re.M | re.S)
    links = {
        target.split("#")[0]
        for target in LINK_RE.findall(re.sub(r"`[^`\n]*`", "", prose))
        if not re.match(r"[a-z][a-z0-9+.-]*:|#|<", target, re.I)
    }
    paths = set(BUNDLED_PATH_RE.findall(prose)) - links
    return (
        sorted(t for t in links if not (skill_dir / t).exists()),
        sorted(t for t in paths if not (skill_dir / t).exists()),
    )


def validate_skill(skill_dir: Path, target_dir: Path | None, allow_update_same: bool) -> dict:
    errors: list[str] = []
    warnings: list[str] = []

    skill_md = skill_dir / "SKILL.md"
    if not skill_md.exists():
        return {
            "passed": False,
            "errors": [f"Missing required file: {skill_md}"],
            "warnings": [],
        }

    text = skill_md.read_text(encoding="utf-8", errors="replace")
    meta, body, fm_errors = parse_frontmatter(text)
    errors.extend(fm_errors)

    if len(body.strip()) < 80:
        errors.append("SKILL.md body is too short (< 80 chars) to be a usable skill.")
    if not re.search(r"^#\s+\S", body, re.M):
        warnings.append("SKILL.md body has no top-level '# Heading'.")
    if not re.search(r"^##\s+\S", body, re.M):
        warnings.append("SKILL.md body has no '##' section headings.")

    if len(body.splitlines()) > MAX_BODY_LINES:
        warnings.append(f"SKILL.md body is over {MAX_BODY_LINES} lines; move detail into references/.")
    name = meta.get("name", "")
    if name and name != skill_dir.resolve().name:
        warnings.append(f"Folder '{skill_dir.resolve().name}' must be renamed to '{name}' when installed.")
    broken_links, missing_paths = find_missing_files(body, skill_dir)
    errors.extend(f"Broken link: '{target}' is not in the skill folder." for target in broken_links)
    warnings.extend(f"Mentions '{target}', which is not in the skill folder." for target in missing_paths)

    # Safety scan across SKILL.md and bundled text files
    for path in sorted(skill_dir.rglob("*")):
        if not path.is_file():
            continue
        if path.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".mp4", ".mov", ".webm", ".wav", ".mp3"}:
            continue
        content = path.read_text(encoding="utf-8", errors="replace")
        rel = str(path.relative_to(skill_dir))
        for label, pattern in SAFETY_PATTERNS:
            if pattern.search(content):
                errors.append(f"Safety check failed ({label}) in {rel}")

    # Collision check against target install directory
    collision_status = "not_checked"
    if target_dir and name:
        existing_md = target_dir / name / "SKILL.md"
        if existing_md.exists():
            existing_text = existing_md.read_text(encoding="utf-8", errors="replace")
            existing_sig = extract_source_signature(existing_text)
            incoming_sig = extract_source_signature(text)
            if existing_sig != incoming_sig:
                collision_status = "blocked_different_skill"
                errors.append(
                    f"Collision blocked: '{existing_md}' already exists for a DIFFERENT skill "
                    f"({existing_sig} vs {incoming_sig}). Choose a distinct skill name instead of silently overwriting."
                )
            elif not allow_update_same:
                collision_status = "exists_same_skill"
                errors.append(
                    f"Skill '{name}' already exists at '{existing_md}'. "
                    "Pass --allow-update-same to explicitly refresh this skill."
                )
            else:
                collision_status = "update_same_allowed"
        else:
            collision_status = "clear"

    return {
        "passed": len(errors) == 0,
        "skill_name": name,
        "collision_status": collision_status,
        "errors": errors,
        "warnings": warnings,
    }


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Validate structure, safety, and install collision rules for a drafted Skill."
    )
    parser.add_argument("skill_dir", type=Path, help="Path to drafted skill directory containing SKILL.md.")
    parser.add_argument(
        "--target-dir",
        type=Path,
        default=None,
        help="Optional destination skills root (e.g. ~/.gemini/config/skills) to check for name collisions.",
    )
    parser.add_argument(
        "--allow-update-same",
        action="store_true",
        help="Allow updating an existing skill ONLY when its source/identity matches.",
    )
    args = parser.parse_args()

    report = validate_skill(args.skill_dir, args.target_dir, args.allow_update_same)
    print(json.dumps(report, indent=2))
    sys.exit(0 if report["passed"] else 1)


if __name__ == "__main__":
    main()
