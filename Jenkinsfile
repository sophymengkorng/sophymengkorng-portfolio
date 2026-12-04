// cachewraith.com: deploy on every push to master (a merged PR is a push).
//
// This file is pasted into Jenkins as-is: job `cachewraith-portfolio` →
// Configure → Pipeline → Definition "Pipeline script". Jenkins doesn't check
// the repo out; everything happens on the host over SSH, as `ubuntu`, with a
// key that ~/.ssh/authorized_keys pins to /home/ubuntu/bin/portfolio-deploy
// (scripts/deploy/portfolio-deploy.sh): `info`, `verify <sha>`, `deploy <sha>`.
//
// Needs in Jenkins:
//   - plugin "Generic Webhook Trigger" (GitHub posts to it; only pushes to master build)
//   - credential `portfolio-deploy-ssh`: SSH username `ubuntu` + that private key
//   - global env vars TG_BOT_TOKEN, TG_CHAT_ID, TG_TOPIC_PORTFOLIO (Telegram)
// GitHub webhook: https://jenkins.cachewraith.com/generic-webhook-trigger/invoke?token=portfolio-222e8e91634ec7615f5853b2b4a27cf3
//
// Jenkins runs in Docker on the same VPS, so the host is the container's
// default gateway, found on each run (PORTFOLIO_DEPLOY_HOST overrides it).
// Setup and troubleshooting: docs/deployment.md#automatic-deploys-jenkins
//
// No backslashes in the shell blocks below: Groovy would eat them.

pipeline {
  agent any

  triggers {
    GenericTrigger(
      genericVariables: [[key: 'ref', value: '$.ref']],
      token: 'portfolio-222e8e91634ec7615f5853b2b4a27cf3',
      regexpFilterText: '$ref',
      regexpFilterExpression: '^refs/heads/master$',
      causeString: 'Push to master',
      printContributedVariables: false,
      printPostContent: false
    )
  }

  options {
    disableConcurrentBuilds()
    timeout(time: 30, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '30'))
  }

  environment {
    SITE_URL = 'https://cachewraith.com'
  }

  stages {
    // What is about to ship: the tip of master, as the host sees it.
    stage('Prepare') {
      steps {
        script {
          env.CURRENT_STAGE = 'Prepare'
          String[] commit = hostInfo().trim().split('\n')
          if (commit.length < 1 || !(commit[0] ==~ /[0-9a-f]{40}/)) {
            error("Unexpected answer from the host: ${commit}")
          }
          env.COMMIT_SHA = commit[0]
          env.COMMIT_SHORT = commit[0].substring(0, 7)
          env.COMMIT_AUTHOR = commit.length > 1 ? commit[1] : ''
          env.COMMIT_SUBJECT = commit.length > 2 ? commit[2] : ''
          echo "Deploying ${env.COMMIT_SHORT} ${env.COMMIT_SUBJECT}"
        }
        telegram('started')
      }
    }

    // Lint, unit tests and a production build of that exact commit, in a
    // scratch checkout on the host. The live site is not touched.
    stage('Verify') {
      steps {
        script {
          env.CURRENT_STAGE = 'Verify'
          int code = onHost('verify')
          if (code != 0) {
            error("Verify failed (exit ${code}); the live site was not touched")
          }
        }
      }
    }

    // Stop, clean build, start, check the page and its stylesheets.
    // Rolls back to the previous commit by itself if any of that fails.
    stage('Deploy') {
      steps {
        script {
          env.CURRENT_STAGE = 'Deploy'
          int code = onHost('deploy')
          if (code == 10) {
            env.ROLLED_BACK = 'true'
            error('Deploy failed; the previous version was restored and is live')
          }
          if (code != 0) {
            error("Deploy failed (exit ${code}) and could not roll back")
          }
        }
      }
    }

    // The same check a visitor makes: the public URL over HTTPS.
    stage('Health check') {
      steps {
        script { env.CURRENT_STAGE = 'Health check' }
        sh '''#!/bin/bash
          for attempt in 1 2 3 4 5; do
            code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$SITE_URL/" || true)"
            if [ "$code" = "200" ]; then
              echo "$SITE_URL answered 200"
              exit 0
            fi
            echo "attempt $attempt: $SITE_URL answered $code"
            sleep 3
          done
          exit 1
        '''
      }
    }
  }

  post {
    success { telegram('success') }
    failure { telegram('failure') }
    aborted { telegram('aborted') }
  }
}

// ── Host access ──────────────────────────────────────────────────────────────

/** `portfolio-deploy info`: three lines, the sha, author and subject of origin/master. */
String hostInfo() {
  String out = ''
  withCredentials([sshUserPrivateKey(credentialsId: 'portfolio-deploy-ssh',
                                     keyFileVariable: 'DEPLOY_KEY',
                                     usernameVariable: 'DEPLOY_USER')]) {
    // An empty value in withEnv unsets the variable, hence ${DEPLOY_SHA:-} below.
    withEnv(['DEPLOY_ACTION=info', 'DEPLOY_SHA=']) {
      out = sh(returnStdout: true, script: sshScript())
    }
  }
  return out
}

/** `portfolio-deploy <action> <COMMIT_SHA>`, streamed to the log; returns the exit code. */
int onHost(String action) {
  int code = 1
  withCredentials([sshUserPrivateKey(credentialsId: 'portfolio-deploy-ssh',
                                     keyFileVariable: 'DEPLOY_KEY',
                                     usernameVariable: 'DEPLOY_USER')]) {
    withEnv(["DEPLOY_ACTION=${action}", "DEPLOY_SHA=${env.COMMIT_SHA}"]) {
      code = sh(returnStatus: true, script: sshScript())
    }
  }
  return code
}

String sshScript() {
  return '''#!/bin/bash
    set -euo pipefail
    # The host, seen from the Jenkins container: its default gateway, read
    # from /proc (the image has no `ip`), unless PORTFOLIO_DEPLOY_HOST is set.
    host="${PORTFOLIO_DEPLOY_HOST:-}"
    if [ -z "$host" ]; then
      gw=$(awk '$2 == "00000000" { print $3; exit }' /proc/net/route)
      host=$(printf '%d.%d.%d.%d' "0x${gw:6:2}" "0x${gw:4:2}" "0x${gw:2:2}" "0x${gw:0:2}")
    fi
    echo "deploy host: $host" >&2
    mkdir -p "$HOME/.ssh"
    ssh -i "$DEPLOY_KEY" -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o ServerAliveInterval=30 "$DEPLOY_USER@$host" "$DEPLOY_ACTION ${DEPLOY_SHA:-}"
  '''
}

// ── Telegram ─────────────────────────────────────────────────────────────────

/** Posts the status to the portfolio's Telegram topic. Never fails the build. */
void telegram(String status) {
  String duration = currentBuild.durationString.replace(' and counting', '')
  withEnv(["TG_STATUS=${status}", "BUILD_DURATION=${duration}"]) {
    sh(returnStatus: true, script: telegramScript())
  }
}

String telegramScript() {
  return '''#!/bin/bash
    set -uo pipefail
    # Bash 5.2+ reads "&" in a replacement as "the match"; the escaping needs it literal.
    shopt -u patsub_replacement 2>/dev/null || true

    if [ -z "${TG_BOT_TOKEN:-}" ] || [ -z "${TG_CHAT_ID:-}" ]; then
      echo "telegram: TG_BOT_TOKEN or TG_CHAT_ID is not set; skipping"
      exit 0
    fi

    esc() { local s="${1-}"; s="${s//&/&amp;}"; s="${s//</&lt;}"; s="${s//>/&gt;}"; printf '%s' "$s"; }
    q='"'

    site=$(esc "${SITE_URL:-https://cachewraith.com}")
    sha=$(esc "${COMMIT_SHORT:-unknown}")
    subject=$(esc "${COMMIT_SUBJECT:-}")
    author=$(esc "${COMMIT_AUTHOR:-unknown}")
    stage=$(esc "${CURRENT_STAGE:-unknown}")
    duration=$(esc "${BUILD_DURATION:-}")
    build="#${BUILD_NUMBER:-?}"
    build_url="${BUILD_URL:-}"

    commit_lines="📦 <code>${sha}</code> ${subject}
👤 ${author}"
    time_line=""
    [ -n "$duration" ] && time_line="
⏱ ${duration}"

    case "${TG_STATUS:-}" in
      started)
        text="🚀 <b>Portfolio deploy started</b>

${commit_lines}
🌿 master → ${site}"
        label="Follow build ${build}"; link="${build_url}console" ;;
      success)
        text="✅ <b>Portfolio deployed</b>

🌐 ${site}
${commit_lines}${time_line}"
        label="Build ${build}"; link="${build_url}" ;;
      failure)
        case "${CURRENT_STAGE:-}" in
          Prepare|Verify) impact="🛡 Live site untouched: the commit never reached it." ;;
          Deploy)
            if [ "${ROLLED_BACK:-}" = "true" ]; then
              impact="↩️ Rolled back automatically: the previous version is live."
            else
              impact="🔥 Rollback failed too: the site may be <b>DOWN</b>. Check now."
            fi ;;
          "Health check") impact="⚠️ Deployed, but ${site} isn't answering 200 from outside." ;;
          *) impact="❓ Check the log for what happened." ;;
        esac
        text="❌ <b>Portfolio deploy failed</b>

💥 Stage: <b>${stage}</b>
${impact}

${commit_lines}${time_line}"
        label="Console log ${build}"; link="${build_url}console" ;;
      aborted)
        text="⏹ <b>Portfolio deploy aborted</b>

💥 Stopped during: <b>${stage}</b>
${commit_lines}${time_line}"
        label="Build ${build}"; link="${build_url}" ;;
      *) echo "telegram: unknown status ${TG_STATUS:-}"; exit 0 ;;
    esac

    if [ -n "$build_url" ]; then
      text="${text}

🔗 <a href=${q}$(esc "$link")${q}>${label}</a>"
    fi

    args=(
      --data-urlencode "chat_id=${TG_CHAT_ID}"
      --data-urlencode "text=${text}"
      --data-urlencode "parse_mode=HTML"
      --data-urlencode 'link_preview_options={"is_disabled":true}'
    )
    if [ -n "${TG_TOPIC_PORTFOLIO:-}" ]; then
      args+=(--data-urlencode "message_thread_id=${TG_TOPIC_PORTFOLIO}")
    fi

    response=$(curl -sS --max-time 15 "${args[@]}" "${TG_API_BASE:-https://api.telegram.org}/bot${TG_BOT_TOKEN}/sendMessage" 2>&1)
    ok='"ok"[[:space:]]*:[[:space:]]*true'
    if [[ "$response" =~ $ok ]]; then
      echo "telegram: sent ${TG_STATUS}"
    else
      echo "telegram: could not send ${TG_STATUS}: ${response//${TG_BOT_TOKEN}/***}"
    fi
    exit 0
  '''
}
