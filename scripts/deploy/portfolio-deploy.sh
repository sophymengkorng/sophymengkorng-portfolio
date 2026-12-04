#!/usr/bin/env bash
#
# Deploys cachewraith.com on the VPS. Installed on the server as
# /home/ubuntu/bin/portfolio-deploy and run as `ubuntu`, either by hand or by
# Jenkins over SSH: Jenkins's key in ~/.ssh/authorized_keys is pinned to this
# script (`command="..."`), so that key can do nothing else on the server.
#
#   portfolio-deploy info                       print origin/master: sha, author, subject (one per line)
#   portfolio-deploy verify <full-commit-sha>   lint + test + build it in a scratch checkout
#   portfolio-deploy deploy <full-commit-sha>   put it live, rolling back if anything fails
#
# Exit codes: 0 ok · 2 bad arguments · 3 commit is not on master ·
#             10 deploy failed but the previous version was restored and is live ·
#             any other non-zero: failed, the site may be down.
#
# The canonical copy lives in the repo at scripts/deploy/portfolio-deploy.sh.
# After changing it, reinstall it on the server (docs/deployment.md#automatic-deploys-jenkins).

set -euo pipefail

APP_DIR=/var/www/cachewraith-portfolio-website
CI_DIR=/var/www/cachewraith-portfolio-website-ci
SERVICE=cachewraith-portfolio-website
PORT=3100
REPO=git@github-cachewraith-portfolio:cachewraith/cachewraith-portfolio.git
SYSTEMCTL=/usr/bin/systemctl

# Non-interactive SSH sessions don't read ~/.bashrc, so bun's PATH is set here.
export PATH="/home/ubuntu/.bun/bin:/usr/local/bin:/usr/bin:/bin"
export NEXT_TELEMETRY_DISABLED=1

log() { printf '\n==> %s\n' "$*"; }
die() { printf '\n!! %s\n' "$1" >&2; exit "${2:-1}"; }

USAGE="usage: portfolio-deploy info | verify <full 40-character commit sha> | deploy <full 40-character commit sha>"

# Under a forced command the requested command arrives in SSH_ORIGINAL_COMMAND;
# by hand it comes as arguments. Either way: `info` alone, or an action and a full SHA.
read -r ACTION SHA EXTRA <<<"${SSH_ORIGINAL_COMMAND:-$*}" || true
[[ -z "${EXTRA:-}" ]] || die "unexpected arguments" 2
case "${ACTION:-}" in
  info) [[ -z "${SHA:-}" ]] || die "$USAGE" 2 ;;
  verify|deploy) [[ "${SHA:-}" =~ ^[0-9a-f]{40}$ ]] || die "$USAGE" 2 ;;
  *) die "$USAGE" 2 ;;
esac

# One run at a time, whether it came from Jenkins or from a shell.
exec 9>/tmp/cachewraith-portfolio-deploy.lock
flock -w 900 9 || die "another deploy is still running"

# Refuses anything that isn't on master, so the key can't deploy a stray branch.
fetch_and_check() {
  git fetch -q origin master
  git merge-base --is-ancestor "$SHA" origin/master || die "commit $SHA is not on origin/master" 3
}

# What Jenkins is about to ship: the tip of master, nothing else printed.
info() {
  cd "$APP_DIR"
  git fetch -q origin master
  git log -1 --format='%H%n%an%n%s' origin/master
}

verify() {
  if [[ ! -d "$CI_DIR/.git" ]]; then
    log "First run: cloning into $CI_DIR"
    git clone -q "$REPO" "$CI_DIR"
  fi
  cd "$CI_DIR"
  fetch_and_check
  git checkout -q --detach "$SHA"
  # Fresh tree every time; node_modules is kept as a cache.
  git clean -fdxq -e node_modules
  # Build with the live settings, so the check matches what will ship.
  cp "$APP_DIR/.env.production.local" .env.production.local

  log "Install";    bun install --frozen-lockfile
  log "Lint";       bun run lint
  log "Unit tests"; bun run test
  log "Build";      bun run build
  rm -rf .next
  log "Verified $(git log -1 --format='%h %s')"
}

# Every page must answer, and every stylesheet it links must exist; the second
# check catches the "site renders unstyled" failure (see docs/deployment.md).
healthy() {
  local html css
  for _ in $(seq 1 30); do
    if html="$(curl -fsS --max-time 5 "http://127.0.0.1:$PORT/")"; then
      for css in $(grep -o '/_next/static/[^"]*\.css' <<<"$html" | sort -u); do
        curl -fsS --max-time 5 -o /dev/null "http://127.0.0.1:$PORT$css" || { echo "missing stylesheet: $css"; return 1; }
      done
      return 0
    fi
    sleep 1
  done
  echo "no answer on 127.0.0.1:$PORT after 30s"
  return 1
}

# Builds whatever is checked out and starts the (already stopped) service.
# `|| return 1` on each step: `set -e` doesn't apply inside a function called
# from an `if`.
build_and_start() {
  log "Install";      bun install --frozen-lockfile || return 1
  log "Build";        rm -rf .next && bun run build || return 1
  log "Start";        sudo -n "$SYSTEMCTL" start "$SERVICE" || return 1
  log "Health check"; healthy || return 1
}

deploy() {
  cd "$APP_DIR"
  fetch_and_check
  git checkout -q master
  local previous
  previous="$(git rev-parse HEAD)"
  git merge -q --ff-only "$SHA"
  log "Deploying $(git log -1 --format='%h %s') (was ${previous:0:7})"

  # Never build under a running server: its 60s regeneration writes pages that
  # point at the old build's CSS into the new .next (docs/deployment.md).
  log "Stop"
  sudo -n "$SYSTEMCTL" stop "$SERVICE"

  if build_and_start; then
    log "Live: $(git log -1 --format='%h %s')"
    exit 0
  fi

  log "Deploy failed, rolling back to ${previous:0:7}"
  sudo -n "$SYSTEMCTL" stop "$SERVICE" || true
  git reset -q --hard "$previous"
  if build_and_start; then
    log "Rolled back: ${previous:0:7} is live again"
    exit 10
  fi
  die "Rollback failed too; the site is probably down. Check: journalctl -u $SERVICE -n 100"
}

case "$ACTION" in
  info) info ;;
  verify) verify ;;
  deploy) deploy ;;
esac
