#!/bin/bash

set -o pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/../../.." && pwd)"

DOCKER_IMAGE="${HS_BUILD_DOCKER_IMAGE:-hacksawgaming/hacksaw-dev:4.3.7-1}"
GAME_NAME="${HS_BUILD_GAME_NAME:-tikitopia}"
HACKSAW_GAME_DIR="${HS_BUILD_HACKSAW_GAME_DIR:-slot_tikitopiamoneybelt}"
CONTAINER_WORKDIR="${HS_BUILD_CONTAINER_WORKDIR:-}"
HOST_BUILD_COMMAND="${HS_BUILD_HOST_COMMAND:-bun run build-hacksaw-dev}"
CONTAINER_COMMAND="${HS_BUILD_CONTAINER_COMMAND:-bun run build && bun run dev}"
CONTAINER_PRE_COMMAND="${HS_BUILD_CONTAINER_PRE_COMMAND:-pkill -f fast-live-reload || true}"
DEBOUNCE_SECONDS="${HS_BUILD_DEBOUNCE:-0.5}"
WATCH_EXCLUDE_REGEX="${HS_BUILD_WATCH_EXCLUDE:-(\.git|node_modules|dist|build|coverage|\.cache|\.tmp|\.swp)$}"
WATCH_MODE=1
CODE_ONLY=0

log() {
  printf '[%s] %s\n' "$(date '+%H:%M:%S')" "$*"
}

usage() {
  cat <<'EOF'
Usage: watcher.sh [--watch|--once] [--env staging|prod] [--game-name name] [--hacksaw-game-dir dir] [--container-workdir dir] [--code-only] [-h|--help]

Options:
  --watch        Run in watch mode (default).
  --once         Run a single build + dev sequence and exit.
  --env          Environment to build for: 'staging' or 'prod'.
                 If 'staging', runs 'bun run build-hacksaw-staging'.
                 If 'prod', runs 'bun run build-hacksaw-prod'.
                 If not specified, uses default from HS_BUILD_HOST_COMMAND.
  --game-name    Game name passed to build-hacksaw.js (default: tikitopia).
  --hacksaw-game-dir
                 Hacksaw target game directory (default: slot_tikitopiamoneybelt).
  --container-workdir
                 Working directory inside the container.
                 Defaults to /workspaces/<hacksaw-game-dir>.
  --code-only    Skip asset and CSS processing, only build and copy code files.
  -h, --help     Show this message.

Environment overrides:
  HS_BUILD_DOCKER_IMAGE         Docker image filter for the running container.
  HS_BUILD_GAME_NAME            Game name passed to build-hacksaw.js.
  HS_BUILD_HACKSAW_GAME_DIR     Hacksaw target game directory.
  HS_BUILD_CONTAINER_WORKDIR    Working directory inside the container.
  HS_BUILD_HOST_COMMAND         Host-side build command (default: bun run build-hacksaw-dev).
  HS_BUILD_CONTAINER_COMMAND    Command executed inside the container (default: bun run build && bun run dev).
  HS_BUILD_CONTAINER_PRE_COMMAND Command executed inside the container before the main command
                                 (default: pkill -f fast-live-reload || true).
  HS_BUILD_WATCH_PATHS          Space-separated list of paths to watch.
  HS_BUILD_WATCH_EXCLUDE        Regex for paths to ignore while watching.
  HS_BUILD_DEBOUNCE             Debounce delay (seconds) applied after file changes (default: 0.5).

Example for Dynamike:
  ./watcher.sh --game-name dynamike-slot --hacksaw-game-dir slot_dynamikeboosterbelt
EOF
}

parse_args() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --once|--no-watch)
        WATCH_MODE=0
        shift
        ;;
      --watch)
        WATCH_MODE=1
        shift
        ;;
      --env)
        if [[ $# -lt 2 ]]; then
          echo "Error: --env requires an argument (staging or prod)" >&2
          usage
          exit 1
        fi
        case "$2" in
          staging)
            HOST_BUILD_COMMAND="bun run build-hacksaw-staging"
            ;;
          prod)
            HOST_BUILD_COMMAND="bun run build-hacksaw-prod"
            ;;
          *)
            echo "Error: --env must be 'staging' or 'prod', got: $2" >&2
            usage
            exit 1
            ;;
        esac
        shift 2
        ;;
      --game-name)
        if [[ $# -lt 2 ]]; then
          echo "Error: --game-name requires an argument" >&2
          usage
          exit 1
        fi
        GAME_NAME="$2"
        shift 2
        ;;
      --hacksaw-game-dir)
        if [[ $# -lt 2 ]]; then
          echo "Error: --hacksaw-game-dir requires an argument" >&2
          usage
          exit 1
        fi
        HACKSAW_GAME_DIR="$2"
        shift 2
        ;;
      --container-workdir)
        if [[ $# -lt 2 ]]; then
          echo "Error: --container-workdir requires an argument" >&2
          usage
          exit 1
        fi
        CONTAINER_WORKDIR="$2"
        shift 2
        ;;
      --code-only)
        CODE_ONLY=1
        shift
        ;;
      -h|--help)
        usage
        exit 0
        ;;
      *)
        echo "Unknown option: $1" >&2
        usage
        exit 1
        ;;
    esac
  done
}

resolve_watch_paths() {
  local configured="${HS_BUILD_WATCH_PATHS:-}"
  local -a raw_paths=()
  if [[ -n "$configured" ]]; then
    read -r -a raw_paths <<< "$configured"
  else
    raw_paths=(
      "$PROJECT_ROOT/src"
      "$PROJECT_ROOT/lib"
      "$PROJECT_ROOT/package.json"
      "$PROJECT_ROOT/bun.lockb"
    )
  fi

  WATCH_PATHS=()
  for path in "${raw_paths[@]}"; do
    if [[ -e "$path" ]]; then
      if [[ -d "$path" ]]; then
        WATCH_PATHS+=("$(cd "$path" && pwd)")
      else
        local dir
        dir="$(cd "$(dirname "$path")" && pwd)"
        WATCH_PATHS+=("$dir/$(basename "$path")")
      fi
    fi
  done

  if [[ ${#WATCH_PATHS[@]} -eq 0 ]]; then
    WATCH_PATHS+=("$PROJECT_ROOT")
  fi
}

run_pipeline_instance() {
  local build_cmd="${HOST_BUILD_COMMAND}"

  # If --code-only is set, modify the command to include --code-only
  if [[ "$CODE_ONLY" -eq 1 ]]; then
    # For bun run build-hacksaw-* commands, replace with direct node call
    if [[ "$build_cmd" =~ ^bun\ run\ build-hacksaw-(dev|staging|prod)$ ]]; then
      local env="${BASH_REMATCH[1]}"
      build_cmd="node ./lib/hacksaw/tools/build-hacksaw.js --gameName=${GAME_NAME} --hacksawGameDir=${HACKSAW_GAME_DIR} --env=${env} --code-only"
    elif [[ "$build_cmd" == *"build-hacksaw.js"* ]]; then
      # If it's already calling the script directly, append --code-only
      build_cmd="${build_cmd} --code-only"
    else
      # For other custom commands, try to append --code-only
      # (may not work for all commands, but worth trying)
      build_cmd="${build_cmd} --code-only"
    fi
  fi

  log "Running host build: ${build_cmd}"
  if ! (cd "${PROJECT_ROOT}" && eval "$build_cmd"); then
    log "Host build command failed, waiting for further changes..."
    return 1
  fi

  local container_id
  container_id="$(docker ps --filter "ancestor=${DOCKER_IMAGE}" --format "{{.ID}}" | head -n 1)"

  if [[ -z "$container_id" ]]; then
    echo "Error: No running container found with image ${DOCKER_IMAGE}" >&2
    return 1
  fi

  log "Using container: ${container_id}"
  if [[ -n "${CONTAINER_PRE_COMMAND}" ]]; then
    log "Running container pre-command: ${CONTAINER_PRE_COMMAND}"
    local pre_script
    printf -v pre_script 'cd %q && %s' "${CONTAINER_WORKDIR}" "${CONTAINER_PRE_COMMAND}"
    docker exec -i "${container_id}" bash -lc "${pre_script}" || true
  fi
  log "Running container command: ${CONTAINER_COMMAND}"

  local container_script
  printf -v container_script 'cd %q && %s' "${CONTAINER_WORKDIR}" "${CONTAINER_COMMAND}"

  docker exec ${DOCKER_EXEC_FLAGS} "${container_id}" bash -lc "${container_script}"
}

terminate_pipeline() {
  if [[ -n "${pipeline_pid:-}" ]] && kill -0 "${pipeline_pid}" 2>/dev/null; then
    log "Stopping active build pipeline (PID ${pipeline_pid})"
    kill "${pipeline_pid}" 2>/dev/null || true
    wait "${pipeline_pid}" 2>/dev/null || true
  fi
  pipeline_pid=""
}

cancel_scheduled_restart() {
  if [[ -n "${scheduled_pid:-}" ]]; then
    if kill -0 "${scheduled_pid}" 2>/dev/null; then
      kill "${scheduled_pid}" 2>/dev/null || true
      wait "${scheduled_pid}" 2>/dev/null || true
    fi
    scheduled_pid=""
  fi
}

start_pipeline() {
  terminate_pipeline
  (
    trap 'exit 0' SIGTERM SIGINT
    run_pipeline_instance
    status=$?
    if [[ $status -ne 0 ]]; then
      log "Pipeline exited with status ${status}"
    fi
    exit $status
  ) &
  pipeline_pid=$!
  log "Pipeline started (PID ${pipeline_pid})"
}

schedule_restart() {
  cancel_scheduled_restart
  (
    sleep "${DEBOUNCE_SECONDS}"
    start_pipeline
  ) &
  scheduled_pid=$!
  log "Restart scheduled (PID ${scheduled_pid}) after ${DEBOUNCE_SECONDS}s debounce"
}

cleanup() {
  cancel_scheduled_restart
  terminate_pipeline
  if [[ "$WATCH_MODE" -eq 1 ]]; then
    log "Watcher stopped"
  fi
  exit 0
}

main_watch_loop() {
  if ! command -v inotifywait >/dev/null 2>&1; then
    echo "Error: inotifywait command not found. Install inotify-tools or run with --once." >&2
    exit 1
  fi

  resolve_watch_paths

  log "Watching for changes (debounce ${DEBOUNCE_SECONDS}s). Excluding regex: ${WATCH_EXCLUDE_REGEX}"
  if [[ "$CODE_ONLY" -eq 1 ]]; then
    log "Code-only mode: enabled (skipping assets and CSS)"
  fi
  for path in "${WATCH_PATHS[@]}"; do
    log "  • ${path}"
  done

  start_pipeline

  inotifywait --quiet -m -r \
    --format '%w%f|%e' \
    --exclude "${WATCH_EXCLUDE_REGEX}" \
    -e modify -e create -e delete -e move \
    "${WATCH_PATHS[@]}" |
  while IFS='|' read -r change events; do
    [[ -z "${change}" ]] && continue
    log "Change detected (${events}): ${change}"
    terminate_pipeline
    schedule_restart
  done
}

main_once() {
  if ! run_pipeline_instance; then
    exit 1
  fi
}

parse_args "$@"

if [[ -z "${CONTAINER_WORKDIR}" ]]; then
  CONTAINER_WORKDIR="/workspaces/${HACKSAW_GAME_DIR}"
fi

if [[ "$WATCH_MODE" -eq 1 ]]; then
  DOCKER_EXEC_FLAGS="-i"
  trap cleanup INT TERM
  main_watch_loop
else
  DOCKER_EXEC_FLAGS="-it"
  main_once
fi

