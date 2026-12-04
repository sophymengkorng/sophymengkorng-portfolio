#!/usr/bin/env bash
#
# Posts a deploy status message to the portfolio's Telegram topic. Called by
# the Jenkinsfile; never fails the build and never prints the bot token.
#
#   telegram-notify.sh started|success|failure|aborted
#
# From Jenkins' global environment: TG_BOT_TOKEN, TG_CHAT_ID, TG_TOPIC_PORTFOLIO
# (the forum topic id; optional). From the Jenkinsfile: SITE_URL, COMMIT_SHORT,
# COMMIT_SUBJECT, COMMIT_AUTHOR, CURRENT_STAGE, ROLLED_BACK, BUILD_DURATION.
# From Jenkins itself: BUILD_NUMBER, BUILD_URL.
# TG_API_BASE overrides the API origin (for testing only).

set -uo pipefail
# Bash 5.2+ treats `&` in ${var//pattern/replacement} as "the match"; the HTML
# escaping below needs a literal `&`.
shopt -u patsub_replacement 2>/dev/null || true

status="${1:-}"

if [[ -z "${TG_BOT_TOKEN:-}" || -z "${TG_CHAT_ID:-}" ]]; then
  echo "telegram: TG_BOT_TOKEN or TG_CHAT_ID is not set; skipping the notification"
  exit 0
fi

# Telegram's HTML mode only needs these three escaped.
esc() {
  local s="${1-}"
  s="${s//&/&amp;}"
  s="${s//</&lt;}"
  s="${s//>/&gt;}"
  printf '%s' "$s"
}

site="$(esc "${SITE_URL:-https://cachewraith.com}")"
sha="$(esc "${COMMIT_SHORT:-unknown}")"
subject="$(esc "${COMMIT_SUBJECT:-}")"
author="$(esc "${COMMIT_AUTHOR:-unknown}")"
stage="$(esc "${CURRENT_STAGE:-unknown}")"
duration="$(esc "${BUILD_DURATION:-}")"
build="#${BUILD_NUMBER:-?}"
build_url="${BUILD_URL:-}"

commit_lines="📦 <code>${sha}</code> ${subject}
👤 ${author}"
time_line=""
[[ -n "$duration" ]] && time_line="
⏱ ${duration}"

case "$status" in
  started)
    text="🚀 <b>Portfolio deploy started</b>

${commit_lines}
🌿 master → ${site}"
    link_label="Follow build ${build}"
    link="${build_url}console"
    ;;
  success)
    text="✅ <b>Portfolio deployed</b>

🌐 ${site}
${commit_lines}${time_line}"
    link_label="Build ${build}"
    link="${build_url}"
    ;;
  failure)
    case "${CURRENT_STAGE:-}" in
      Prepare|Verify) impact="🛡 Live site untouched: the commit never reached it." ;;
      Deploy)
        if [[ "${ROLLED_BACK:-}" == "true" ]]; then
          impact="↩️ Rolled back automatically: the previous version is live."
        else
          impact="🔥 Rollback failed too: the site may be <b>DOWN</b>. Check now."
        fi
        ;;
      "Health check") impact="⚠️ Deployed, but ${site} isn't answering 200 from outside." ;;
      *) impact="❓ Check the log for what happened." ;;
    esac
    text="❌ <b>Portfolio deploy failed</b>

💥 Stage: <b>${stage}</b>
${impact}

${commit_lines}${time_line}"
    link_label="Console log ${build}"
    link="${build_url}console"
    ;;
  aborted)
    text="⏹ <b>Portfolio deploy aborted</b>

💥 Stopped during: <b>${stage}</b>
${commit_lines}${time_line}"
    link_label="Build ${build}"
    link="${build_url}"
    ;;
  *)
    echo "telegram: unknown status '${status}' (use started|success|failure|aborted)"
    exit 0
    ;;
esac

if [[ -n "$build_url" ]]; then
  text+="

🔗 <a href=\"$(esc "$link")\">${link_label}</a>"
fi

args=(
  --data-urlencode "chat_id=${TG_CHAT_ID}"
  --data-urlencode "text=${text}"
  --data-urlencode "parse_mode=HTML"
  --data-urlencode 'link_preview_options={"is_disabled":true}'
)
[[ -n "${TG_TOPIC_PORTFOLIO:-}" ]] && args+=(--data-urlencode "message_thread_id=${TG_TOPIC_PORTFOLIO}")

api="${TG_API_BASE:-https://api.telegram.org}"
response="$(curl -sS --max-time 15 "${args[@]}" "${api}/bot${TG_BOT_TOKEN}/sendMessage" 2>&1)"

ok_pattern='"ok"[[:space:]]*:[[:space:]]*true'
if [[ "$response" =~ $ok_pattern ]]; then
  echo "telegram: sent '${status}' notification"
else
  echo "telegram: could not send the '${status}' notification: ${response//${TG_BOT_TOKEN}/***}"
fi
exit 0
