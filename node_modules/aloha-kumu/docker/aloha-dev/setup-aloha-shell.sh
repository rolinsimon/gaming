#!/usr/bin/env bash
set -euo pipefail

workspace_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
helper_file="$workspace_dir/aloha/kumu/docker/aloha-dev/aloha-codeartifact.sh"
bashrc_file="${HOME:-/home/developer}/.bashrc"
tmp_bashrc_file="$bashrc_file.tmp"

touch "$bashrc_file"

awk '
  /aws codeartifact get-authorization-token/ { next }
  /# aloha-codeartifact start/ { skip = 1; next }
  /# aloha-codeartifact end/ { skip = 0; next }
  !skip { print }
' "$bashrc_file" > "$tmp_bashrc_file"

mv "$tmp_bashrc_file" "$bashrc_file"

{
  printf '\n'
  printf '# aloha-codeartifact start\n'
  printf 'if [ -f %s ]; then\n' "$helper_file"
  printf '  . %s\n' "$helper_file"
  printf 'fi\n'
  printf '# aloha-codeartifact end\n'
} >> "$bashrc_file"

echo "Aloha shell setup complete."
