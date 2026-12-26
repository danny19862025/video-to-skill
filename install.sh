#!/usr/bin/env bash
set -euo pipefail

# One-command installer for video-to-skill across Antigravity, Claude Code,
# OpenAI Codex, Cursor, and workspace .agents/skills/ folders.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_SRC="$SCRIPT_DIR/skills/video-to-skill"

usage() {
  cat <<'EOF'
Usage: ./install.sh <target>

Targets:
  antigravity   Install globally for Google Antigravity (~/.gemini/config/skills/video-to-skill)
  claude        Install globally for Claude Code (~/.claude/skills/video-to-skill)
  codex         Install globally for OpenAI Codex (~/.codex/skills/video-to-skill)
  workspace     Install into current directory's .agents/skills/video-to-skill (Antigravity + Codex + shared repos)
  cursor        Install into current directory's .cursor/rules/video-to-skill.mdc
  all           Install globally for Antigravity, Claude Code, and OpenAI Codex

Examples:
  ./install.sh antigravity
  ./install.sh claude
  ./install.sh codex
  ./install.sh workspace
  ./install.sh all
EOF
}

copy_skill() {
  local dest="$1"
  mkdir -p "$(dirname "$dest")"
  rm -rf "$dest"
  cp -R "$SKILL_SRC" "$dest"
  chmod +x "$dest/scripts/extract_video_samples.py"
  echo "Installed video-to-skill -> $dest"
}

install_cursor_rule() {
  local dest_dir=".cursor/rules"
  local dest_file="$dest_dir/video-to-skill.mdc"
  mkdir -p "$dest_dir"
  {
    echo "---"
    echo "description: Watch a video link and turn it into a reusable Daily-Task Skill or Video-Style Skill."
    echo "globs:"
    echo "alwaysApply: false"
    echo "---"
    echo ""
    awk 'BEGIN{fm=0} /^---$/{fm++; next} fm>=2{print}' "$SKILL_SRC/SKILL.md"
  } > "$dest_file"
  copy_skill ".agents/skills/video-to-skill"
  echo "Installed Cursor rule -> $dest_file (with templates/scripts in .agents/skills/video-to-skill)"
}

if [[ $# -lt 1 ]]; then
  usage
  exit 1
fi

case "$1" in
  antigravity)
    copy_skill "$HOME/.gemini/config/skills/video-to-skill"
    ;;
  claude)
    copy_skill "$HOME/.claude/skills/video-to-skill"
    ;;
  codex)
    copy_skill "$HOME/.codex/skills/video-to-skill"
    ;;
  workspace)
    copy_skill ".agents/skills/video-to-skill"
    ;;
  cursor)
    install_cursor_rule
    ;;
  all)
    copy_skill "$HOME/.gemini/config/skills/video-to-skill"
    copy_skill "$HOME/.claude/skills/video-to-skill"
    copy_skill "$HOME/.codex/skills/video-to-skill"
    ;;
  -h|--help)
    usage
    exit 0
    ;;
  *)
    echo "Unknown target: $1" >&2
    usage
    exit 1
    ;;
esac

echo ""
echo "Done! Restart or open a fresh session in your AI agent and paste a video link to start."
