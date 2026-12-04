// Deploys https://cachewraith.com on every push to master (a merged PR is a
// push). Jenkins runs on the same VPS; it never touches the app itself. It
// SSHes to the host as `ubuntu` with a key that can only run
// /home/ubuntu/bin/portfolio-deploy (scripts/deploy/portfolio-deploy.sh), and
// reports each step to Telegram (scripts/ci/telegram-notify.sh).
//
// Setup and troubleshooting: docs/deployment.md#automatic-deploys-jenkins
//
// Needs TG_BOT_TOKEN, TG_CHAT_ID, TG_TOPIC_PORTFOLIO in Jenkins' global
// environment and the credential `portfolio-deploy-ssh` (SSH username `ubuntu`
// + private key). Jenkins runs in Docker, so the host is reached at the
// container's default gateway, found automatically; set PORTFOLIO_DEPLOY_HOST
// only to override that.

pipeline {
  agent any

  triggers {
    githubPush()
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
    stage('Prepare') {
      steps {
        script {
          env.CURRENT_STAGE = 'Prepare'
          env.COMMIT_SHA = sh(script: 'git rev-parse HEAD', returnStdout: true).trim()
          env.COMMIT_SHORT = sh(script: 'git rev-parse --short=7 HEAD', returnStdout: true).trim()
          env.COMMIT_SUBJECT = sh(script: 'git log -1 --format=%s', returnStdout: true).trim()
          env.COMMIT_AUTHOR = sh(script: 'git log -1 --format=%an', returnStdout: true).trim()
        }
        sh 'bash scripts/ci/telegram-notify.sh started'
      }
    }

    // Lint, unit tests and a full production build of this exact commit, in a
    // scratch checkout on the host. Nothing live is touched.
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

    // Stop → clean build → start → health check; rolls back by itself on failure.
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
        sh '''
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
    success { notify('success') }
    failure { notify('failure') }
    aborted { notify('aborted') }
  }
}

/** Runs `portfolio-deploy <action> <sha>` on the host; returns its exit code. */
int onHost(String action) {
  int code = 1
  withCredentials([sshUserPrivateKey(credentialsId: 'portfolio-deploy-ssh',
                                     keyFileVariable: 'DEPLOY_KEY',
                                     usernameVariable: 'DEPLOY_USER')]) {
    withEnv(["DEPLOY_ACTION=${action}"]) {
      code = sh(returnStatus: true, script: '''#!/bin/bash
        # The host, seen from the Jenkins container: its default gateway,
        # read from /proc (the image has no `ip`), unless overridden.
        host="${PORTFOLIO_DEPLOY_HOST:-}"
        if [ -z "$host" ]; then
          gw=$(awk '$2 == "00000000" { print $3; exit }' /proc/net/route)
          host=$(printf '%d.%d.%d.%d' "0x${gw:6:2}" "0x${gw:4:2}" "0x${gw:2:2}" "0x${gw:0:2}")
        fi
        echo "Deploy host: $host"
        mkdir -p "$HOME/.ssh"
        ssh -i "$DEPLOY_KEY" \
            -o BatchMode=yes \
            -o StrictHostKeyChecking=accept-new \
            -o ServerAliveInterval=30 \
            "$DEPLOY_USER@$host" "$DEPLOY_ACTION $COMMIT_SHA"
      ''')
    }
  }
  return code
}

/** Telegram message for the final status; a failed send never fails the build. */
void notify(String status) {
  String duration = currentBuild.durationString.replace(' and counting', '')
  withEnv(["BUILD_DURATION=${duration}"]) {
    sh "bash scripts/ci/telegram-notify.sh ${status} || true"
  }
}
