load_aloha_env() {
  local aloha_dir="${ALOHA_WORKSPACE_DIR:-$PWD}"
  local aloha_env_file=""

  while [ "$aloha_dir" != "/" ]; do
    if [ -f "$aloha_dir/.env.aloha" ]; then
      aloha_env_file="$aloha_dir/.env.aloha"
      break
    fi

    aloha_dir="$(dirname -- "$aloha_dir")"
  done

  if [ -z "$aloha_env_file" ]; then
    return 0
  fi

  case $- in
    *a*) aloha_was_allexport=1 ;;
    *) aloha_was_allexport=0; set -a ;;
  esac

  source "$aloha_env_file"

  if [ "$aloha_was_allexport" -eq 0 ]; then
    set +a
  fi

  echo "Aloha environment loaded from $aloha_env_file"

  unset aloha_dir aloha_env_file aloha_was_allexport
}

refresh_codeartifact_token() {
  if ! command -v aws >/dev/null 2>&1; then
    echo "aws CLI is required to refresh the CodeArtifact token." >&2
    return 127
  fi

  load_aloha_env

  : "${AWS_DOMAIN:?AWS_DOMAIN is required}"
  : "${AWS_DOMAIN_OWNER:?AWS_DOMAIN_OWNER is required}"
  : "${AWS_DEFAULT_REGION:?AWS_DEFAULT_REGION is required}"

  local token_file="${CODEARTIFACT_TOKEN_FILE:-$HOME/.codeartifact_token}"
  local token=""

  token="$(aws codeartifact get-authorization-token \
    --domain "$AWS_DOMAIN" \
    --domain-owner "$AWS_DOMAIN_OWNER" \
    --region "$AWS_DEFAULT_REGION" \
    --query authorizationToken \
    --output text | tr -d '\n')"

  if [ -z "$token" ]; then
    echo "CodeArtifact token refresh returned an empty token." >&2
    return 1
  fi

  mkdir -p "$(dirname -- "$token_file")"
  printf '%s' "$token" > "$token_file"
  chmod 600 "$token_file" 2>/dev/null || true
  export CODEARTIFACT_AUTH_TOKEN="$token"

  echo "CodeArtifact token refreshed and saved to $token_file"
}

load_codeartifact_token() {
  local token_file="${CODEARTIFACT_TOKEN_FILE:-$HOME/.codeartifact_token}"

  if [ ! -s "$token_file" ]; then
    echo "No saved CodeArtifact token found at $token_file"
    return 1
  fi

  export CODEARTIFACT_AUTH_TOKEN="$(tr -d '\n' < "$token_file")"

  if [ -z "$CODEARTIFACT_AUTH_TOKEN" ]; then
    echo "Saved CodeArtifact token at $token_file is empty." >&2
    return 1
  fi

  echo "CodeArtifact token loaded from $token_file"
}

find_npmrc_file() {
  local npmrc_dir="${ALOHA_WORKSPACE_DIR:-$PWD}"

  while [ "$npmrc_dir" != "/" ]; do
    if [ -f "$npmrc_dir/.npmrc" ]; then
      printf '%s\n' "$npmrc_dir/.npmrc"
      return 0
    fi

    npmrc_dir="$(dirname -- "$npmrc_dir")"
  done

  return 1
}

codeartifact_token_is_valid() {
  if [ -z "$CODEARTIFACT_AUTH_TOKEN" ]; then
    return 1
  fi

  if ! command -v npm >/dev/null 2>&1; then
    echo "npm is required to validate the saved CodeArtifact token." >&2
    return 1
  fi

  local npmrc_file=""
  local registry_url=""

  npmrc_file="$(find_npmrc_file)" || {
    echo "No .npmrc found; cannot validate CodeArtifact token." >&2
    return 1
  }

  registry_url="$(npm --userconfig "$npmrc_file" config get registry 2>/dev/null)"

  if [ -z "$registry_url" ] || [ "$registry_url" = "undefined" ]; then
    echo "No npm registry configured in $npmrc_file; cannot validate CodeArtifact token." >&2
    return 1
  fi

  npm --userconfig "$npmrc_file" ping --registry "$registry_url" --silent >/dev/null 2>&1
}

load_or_refresh_codeartifact_token() {
  load_aloha_env

  if load_codeartifact_token && codeartifact_token_is_valid; then
    echo "Saved CodeArtifact token is valid."
    return 0
  fi

  echo "Saved CodeArtifact token is missing or invalid; refreshing."
  refresh_codeartifact_token
}

load_or_refresh_codeartifact_token
