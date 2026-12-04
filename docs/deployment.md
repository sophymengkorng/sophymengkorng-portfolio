# Deployment (VPS)

The portfolio runs on our own VPS (moved off Vercel in December 2026), at
**https://cachewraith.com**. `www.cachewraith.com` redirects to it.

```
browser ──https──▶ nginx :443 ──▶ next start on 127.0.0.1:3100 (systemd service)
                    │
                    └─ www.cachewraith.com → 301 → https://cachewraith.com
```

- `next start` serves the statically generated pages, regenerates the projects
  section in the background (every 60 s at most), and runs the image optimizer.
- nginx terminates HTTPS (Let's Encrypt via certbot) and proxies to it.
- systemd keeps it running and restarts it on crash or reboot.
- **The VPS is shared** with other products (console, devshare, jenkins,
  obsidian-couchdb, wraithgrid…). Nothing here may touch their folders, ports,
  nginx sites or DNS records.

Every command is written to be **pasted into the server shell (Termius)** as
the `ubuntu` user.

## Values

| Value | What |
|---|---|
| `139.99.106.7` | the VPS IP (the same one the other subdomains point at) |
| `/var/www/cachewraith-portfolio-website` | app folder |
| `cachewraith-portfolio-website` | systemd service name and nginx site name |
| `127.0.0.1:3100` | where `next start` listens; only nginx can reach it |
| `cachewraith.com` | canonical host (`NEXT_PUBLIC_SITE_URL`) |
| `www.cachewraith.com` | redirects to the canonical host |

## First-time setup

### 0. Look before touching anything

```bash
command -v node && node --version; command -v bun && bun --version; command -v certbot; nginx -v
sudo ss -ltnp | grep -E ':(80|443|3100)\b'
ls /etc/nginx/sites-enabled/
free -h
```

Check:
- **port 80/443** belong to `nginx` (if it's `caddy`, `traefik` or `docker-proxy`, stop here: the nginx steps below don't apply);
- **nothing** is listening on `3100` (if something is, pick another free port and use it everywhere below);
- `node` is **≥ 20.9** (if it's older, don't upgrade it blindly: other apps on the box may use it);
- free memory + swap is **≥ 1.5 GB** for the build.

### 1. Install what's missing

Only run the lines for tools step 0 showed are missing.

```bash
# Node 22 (only if `command -v node` printed nothing)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs

# Bun 1.4.3 (only if `command -v bun` printed nothing)
curl -fsSL https://bun.sh/install | bash -s "bun-v1.4.3" && source ~/.bashrc

# certbot for nginx (only if `command -v certbot` printed nothing)
sudo apt update && sudo apt install -y certbot python3-certbot-nginx
```

### 2. Read access to the private repo (deploy key)

```bash
ssh-keygen -t ed25519 -C "vps deploy key: cachewraith-portfolio" -f ~/.ssh/cachewraith_portfolio_deploy -N ""
cat >> ~/.ssh/config <<'EOF'

Host github-cachewraith-portfolio
  HostName github.com
  User git
  IdentityFile ~/.ssh/cachewraith_portfolio_deploy
  IdentitiesOnly yes
EOF
chmod 600 ~/.ssh/config
cat ~/.ssh/cachewraith_portfolio_deploy.pub
```

On GitHub: repo **cachewraith-portfolio → Settings → Deploy keys → Add
deploy key**, paste the printed line, leave **Allow write access off**. Then:

```bash
ssh -T git@github-cachewraith-portfolio   # type "yes"; expect "successfully authenticated"
sudo mkdir -p /var/www/cachewraith-portfolio-website && sudo chown ubuntu:ubuntu /var/www/cachewraith-portfolio-website
git clone git@github-cachewraith-portfolio:cachewraith/cachewraith-portfolio.git /var/www/cachewraith-portfolio-website
```

The `Host github-cachewraith-portfolio` alias only applies to this repo, so any
GitHub keys the other apps already use are unaffected.

### 3. Environment and first build

```bash
cat > /var/www/cachewraith-portfolio-website/.env.production.local <<'EOF'
NEXT_PUBLIC_SITE_URL="https://cachewraith.com"
CONSOLE_API_URL="https://console.cachewraith.com/api/v1"
EOF
cd /var/www/cachewraith-portfolio-website && bun install --frozen-lockfile && bun run build
```

`NEXT_PUBLIC_*` values are baked in at build time: change one → rebuild.

> Build killed / exit code 137 = out of memory. Add 2 GB of swap once, then build again:
> ```bash
> sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile && echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
> ```
> (Skip it if `free -h` already shows swap.)

### 4. Run it as a service

```bash
sudo tee /etc/systemd/system/cachewraith-portfolio-website.service >/dev/null <<'EOF'
[Unit]
Description=cachewraith.com portfolio (Next.js)
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/var/www/cachewraith-portfolio-website
Environment=NODE_ENV=production
Environment=PATH=/home/ubuntu/.bun/bin:/usr/local/bin:/usr/bin:/bin
ExecStart=/home/ubuntu/.bun/bin/bun run start --hostname 127.0.0.1 --port 3100
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload && sudo systemctl enable --now cachewraith-portfolio-website
sleep 3 && systemctl status cachewraith-portfolio-website --no-pager | head -5
curl -sI http://127.0.0.1:3100 | head -1     # expect: HTTP/1.1 200 OK
```

### 5. nginx site (HTTP first)

A new file just for this site; no other site's config is edited.

First make sure no existing config already claims the domain (the server has
a `00-catchall.conf` and other sites); this must print `domain is free`:

```bash
sudo grep -rnE 'server_name[^;]*[[:space:]](www\.)?cachewraith\.com[[:space:];]' /etc/nginx/sites-enabled/ || echo "domain is free"
```

```bash
sudo tee /etc/nginx/sites-available/cachewraith-portfolio-website.conf >/dev/null <<'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name www.cachewraith.com;
    return 301 https://cachewraith.com$request_uri;
}

server {
    listen 80;
    listen [::]:80;
    server_name cachewraith.com;

    location / {
        proxy_pass http://127.0.0.1:3100;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF
sudo ln -sf /etc/nginx/sites-available/cachewraith-portfolio-website.conf /etc/nginx/sites-enabled/cachewraith-portfolio-website.conf
sudo nginx -t && sudo systemctl reload nginx
curl -sI -H 'Host: cachewraith.com' http://127.0.0.1 | head -1   # expect: 200, before any DNS change
```

**`sudo nginx -t` must say "syntax is ok" and "test is successful"** before the
reload. If it fails, nothing is reloaded and the other sites keep running; fix
or remove the new file (`sudo rm /etc/nginx/sites-enabled/cachewraith-portfolio-website.conf`).
Use `reload`, never `restart`: reload swaps configs without dropping the
other sites' connections.

### 6. DNS (Cloudflare)

The site is already running on the VPS at this point; DNS is what sends visitors to it.

**Change exactly one record**, the apex `cachewraith.com`:

1. Delete the record **`cachewraith.com` · CNAME · `03c1dc050dd87358.vercel-dns-017.com`**.
2. Right away, **Add record**: Type `A`, Name `@`, IPv4 `139.99.106.7`,
   Proxy status **DNS only** (grey cloud, like the other records), TTL Auto.

**Leave everything else alone**, in particular:

| Record | Why it stays |
|---|---|
| `www` CNAME → `cachewraith.com` | follows the apex to the VPS automatically; nginx redirects it |
| `app.wraithgrid`, `portal.wraithgrid`, `wraithgrid` CNAMEs → `*.vercel-dns…` | other products still on Vercel |
| `_vercel` TXT (`vc-domain-verify=…`) | Vercel's domain-ownership proof. Harmless, and the subdomains still on Vercel may rely on it |
| `google-site-verification` TXT | Search Console |
| `_discord` TXT, `resend…`, `send.support…`, `rsend.support…`, `_dmarc…`, any `MX` | Discord and email |
| every `A` record → `139.99.106.7` | the other apps on this VPS |

Changing the apex record can't break a subdomain: each DNS name is looked up
on its own, so `app.wraithgrid.cachewraith.com` never reads the
`cachewraith.com` record. The only names that follow the apex are the ones whose
**target** is `cachewraith.com` (in the list, only `www`). Before the change,
search the DNS list for `cachewraith.com` in the **content** column to be sure.

Wait for it to resolve (usually a few minutes):

```bash
dig +short cachewraith.com      # expect: 139.99.106.7
dig +short www.cachewraith.com  # expect: cachewraith.com. then 139.99.106.7
```

### 7. HTTPS

```bash
sudo certbot --nginx -d cachewraith.com -d www.cachewraith.com --redirect
sudo nginx -t && sudo systemctl reload nginx
sudo certbot renew --dry-run
```

certbot adds the `:443` blocks to **this site's file only** and renews on its
own from then on. Between step 6 and this step (a few minutes) `https://` shows
a certificate error, so do steps 6 and 7 back to back.

### 8. Check

```bash
curl -sI https://cachewraith.com | head -1                         # 200
curl -sI https://www.cachewraith.com | grep -i '^location'         # https://cachewraith.com/
curl -sI http://cachewraith.com | grep -i '^location'              # https://cachewraith.com/
curl -s https://cachewraith.com/robots.txt | tail -2               # Sitemap: https://cachewraith.com/sitemap.xml
```

Then open https://cachewraith.com in a browser, and check one of the other
products (e.g. https://app.wraithgrid.cachewraith.com) still loads.

### 9. Remove the portfolio from Vercel (last)

Only after step 8 passes, otherwise the site has nowhere to be served from.

1. Vercel → the **portfolio** project → **Settings → Domains** → remove
   `cachewraith.com` and `www.cachewraith.com`.
2. Optional: the same project → **Settings → General / Advanced → Delete
   Project**, so it stops building on every push.

**Don't** remove `cachewraith.com` from the account/team-level **Domains**
page, and don't touch the wraithgrid projects: the `app.wraithgrid`,
`portal.wraithgrid` and `wraithgrid` subdomains are attached there.

### 10. Search Console

The `google-site-verification` TXT records verify the whole domain, so
`cachewraith.com` is already covered. In Search Console, submit
`https://cachewraith.com/sitemap.xml`. The old `www` URLs now 301 to the apex,
which carries their ranking over.

## Updating the site

After a PR is merged to `master`:

```bash
cd /var/www/cachewraith-portfolio-website && git pull --ff-only && bun install --frozen-lockfile && sudo systemctl stop cachewraith-portfolio-website && rm -rf .next && bun run build && sudo systemctl start cachewraith-portfolio-website && sleep 3 && curl -sI http://127.0.0.1:3100 | head -1
```

> **Never build while the service is running.** Found the hard way on
> 2026-12-04: the projects section regenerates every 60 s, so a running server
> keeps writing fresh HTML into `.next/` that points at **its own** CSS and JS
> files. If that happens during a build, the new build ends up holding pages
> that link stylesheets which no longer exist, and the site renders
> **unstyled**, even after a restart. Stopping the service first and building
> from a clean `.next/` rules it out.

The site is down while it builds (usually under a minute); nginx answers
`502` meanwhile. That's acceptable for a portfolio. If it ever isn't, build in
a second checkout and switch nginx over.

Project changes in the console don't need a deploy: the page regenerates
within a minute on its own.

## Rolling back

Go back one commit, rebuild, start:

```bash
cd /var/www/cachewraith-portfolio-website && git checkout HEAD~1 && bun install --frozen-lockfile && sudo systemctl stop cachewraith-portfolio-website && rm -rf .next && bun run build && sudo systemctl start cachewraith-portfolio-website
```

When the fix is merged, return to the branch and update normally:

```bash
cd /var/www/cachewraith-portfolio-website && git checkout master && git pull --ff-only && bun install --frozen-lockfile && sudo systemctl stop cachewraith-portfolio-website && rm -rf .next && bun run build && sudo systemctl start cachewraith-portfolio-website
```

## Logs and troubleshooting

```bash
journalctl -u cachewraith-portfolio-website -f
journalctl -u cachewraith-portfolio-website -n 100 --no-pager
sudo tail -f /var/log/nginx/error.log
```

| Symptom | Likely cause |
|---|---|
| `502 Bad Gateway` | the service isn't running: `systemctl status cachewraith-portfolio-website` |
| Site renders **unstyled** (plain text, no colours) after an update | the build ran while the service was running; run the update command again (it stops, cleans `.next/` and rebuilds) |
| Projects section empty after deploy | the console was unreachable during the build; it fills in within a minute of the first visit. If not: `[projects] could not load` in the logs |
| Build fails with `CONSOLE_API_URL must use https://` | fix `.env.production.local` |
| Build killed / exit 137 | out of memory; add swap (step 3) |
| Wrong canonical/OG URLs | `NEXT_PUBLIC_SITE_URL` wrong at build time; fix and rebuild |
| `bun: command not found` / `node: not found` in the logs | the paths in the unit file; check `ls /home/ubuntu/.bun/bin/bun` and `command -v node` |
| certbot: "Timeout during connect" / "NXDOMAIN" | DNS hasn't switched yet (step 6) or port 80 is blocked |

## Automatic deploys (Jenkins)

Every push to `master` (a merged PR) deploys itself. Jenkins runs in Docker on
the same VPS (https://jenkins.cachewraith.com) and never checks the repo out:
the pipeline is pasted into the job as an inline **Pipeline script** (the
`Jenkinsfile` in the repo is that script, kept here so it's versioned), and all
work happens on the host over SSH, as `ubuntu`, with a key that
`~/.ssh/authorized_keys` pins to `/home/ubuntu/bin/portfolio-deploy`. That key
can run `info`, `verify <sha>` or `deploy <sha>` and nothing else.

| Stage | What happens |
|---|---|
| Prepare | `info`: the host fetches `origin/master` and reports its sha, author, subject; Telegram 🚀 |
| Verify | lint, unit tests and a production build of that sha in `/var/www/cachewraith-portfolio-website-ci`; if it fails, the live site is untouched |
| Deploy | stop, clean build, start, check the page and every stylesheet it links; on failure it rolls back to the previous commit by itself (exit 10) |
| Health check | `https://cachewraith.com` must answer 200 from outside |
| post | Telegram ✅ / ❌ (which stage, and whether the site was untouched, rolled back, or may be down) / ⏹ |

**Jenkins setup**
- Plugin **Generic Webhook Trigger**. GitHub's webhook posts to
  `https://jenkins.cachewraith.com/generic-webhook-trigger/invoke?token=portfolio-222e8e91634ec7615f5853b2b4a27cf3`
  (push events, JSON); the pipeline only builds when `ref` is `refs/heads/master`.
- Credential **`portfolio-deploy-ssh`**: SSH username `ubuntu` + the private key whose public half is pinned on the host.
- Global env vars `TG_BOT_TOKEN`, `TG_CHAT_ID`, `TG_TOPIC_PORTFOLIO`.
- The host is found as the Jenkins container's default gateway on each run;
  a global env var `PORTFOLIO_DEPLOY_HOST` overrides it.
- Run the job once by hand after pasting the script: Jenkins only registers
  the webhook trigger after a first run.

**Changing the pipeline:** edit `Jenkinsfile`, merge it, then paste it into the
job again (Configure → Pipeline script). Keep the shell blocks free of
backslashes: Groovy strips them.

**Changing the deploy script:** after merging, reinstall it on the server:

```bash
cd /var/www/cachewraith-portfolio-website && git pull --ff-only && install -m 755 scripts/deploy/portfolio-deploy.sh /home/ubuntu/bin/portfolio-deploy
```

**Deploy by hand** (the same script Jenkins uses):

```bash
/home/ubuntu/bin/portfolio-deploy deploy "$(/home/ubuntu/bin/portfolio-deploy info | head -1)"
```
