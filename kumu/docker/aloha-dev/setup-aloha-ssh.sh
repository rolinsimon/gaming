#!/usr/bin/env bash
set -euo pipefail

workspace_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
env_file="$workspace_dir/.env.aloha"

bash "$workspace_dir/aloha/kumu/docker/aloha-dev/setup-aloha-shell.sh"

if [ -f "$env_file" ]; then
  set -a
  # shellcheck disable=SC1090
  . "$env_file"
  set +a
fi

if [ -z "${ALOHA_GITLAB_SSH_KEY_B64:-}" ]; then
  echo "ALOHA_GITLAB_SSH_KEY_B64 is not set; skipping Aloha GitLab SSH setup."
  exit 0
fi

ssh_dir="${HOME:-/home/developer}/.ssh"
key_file="$ssh_dir/aloha_gitlab"
tmp_key_file="$key_file.tmp"
config_file="$ssh_dir/config"
tmp_config_file="$config_file.tmp"

mkdir -p "$ssh_dir"
chmod 700 "$ssh_dir"

if ! printf '%s' "$ALOHA_GITLAB_SSH_KEY_B64" | base64 -d > "$tmp_key_file"; then
  rm -f "$tmp_key_file"
  echo "ALOHA_GITLAB_SSH_KEY_B64 is not valid base64." >&2
  exit 1
fi

mv "$tmp_key_file" "$key_file"
chmod 600 "$key_file"

touch "$config_file"
chmod 600 "$config_file"

awk '
  /# aloha-gitlab start/ { skip = 1; next }
  /# aloha-gitlab end/ { skip = 0; next }
  !skip { print }
' "$config_file" > "$tmp_config_file"
mv "$tmp_config_file" "$config_file"
chmod 600 "$config_file"

{
  printf '\n'
  printf '# aloha-gitlab start\n'
  printf 'Host gitlab.com\n'
  printf '  HostName altssh.gitlab.com\n'
  printf '  Port 443\n'
  printf '  User git\n'
  printf '  IdentityFile %s\n' "$key_file"
  printf '  IdentitiesOnly yes\n'
  printf '  BatchMode yes\n'
  printf '  StrictHostKeyChecking accept-new\n'
  printf '# aloha-gitlab end\n'
} >> "$config_file"

echo "Aloha GitLab SSH setup complete."
