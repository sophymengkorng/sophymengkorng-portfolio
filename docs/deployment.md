# Deployment (VPS)

The site runs on our own VPS (it moved off Vercel on 2026-12-04):

```
browser ──https──▶ nginx :443 ──▶ next start on 127.0.0.1:3000 (systemd service)
                    │
                    └─ cachewraith.com (apex) → 301 → https://www.cachewraith.com
```

- `next start` serves the statically generated pages, regenerates the projects
  section in the background (every 60 s at most), and runs the image optimizer.
- nginx terminates HTTPS (Let's Encrypt via certbot) and proxies to it.
- systemd keeps the process running and restarts it if it crashes or the VPS reboots.

Everything below is written to be **pasted straight into the server shell
(Termius)**. It assumes Ubuntu 22.04/24.04 or Debian 12 and a normal user with
`sudo` (not root).

## Values used

| Value | Used for |
|---|---|
| `/var/www/cachewraith-portfolio` | app folder |
| `cachewraith-portfolio` | systemd service and nginx site name |
| `127.0.0.1:3000` | where `next start` listens (never exposed directly) |
| `www.cachewraith.com` | canonical host |
| `cachewraith.com` | apex, redirects to `www` |

## First-time setup

### 1. Install Node, Bun, nginx, certbot

```bash
sudo apt update && sudo apt install -y git nginx certbot python3-certbot-nginx unzip curl
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
curl -fsSL https://bun.sh/install | bash -s "bun-v1.4.3" && source ~/.bashrc
node --version && bun --version
```

Node must be ≥ 20.9; Bun should be 1.4.3 (matches `packageManager` in `package.json`).

### 2. Give the server read access to the private repo

The repo is private, so the VPS uses a **read-only deploy key**:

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

Copy the printed public key into GitHub → repo **Settings → Deploy keys → Add
deploy key**. Leave "Allow write access" **off**. Then:

```bash
ssh -T git@github-cachewraith-portfolio   # answer "yes"; expect "successfully authenticated"
sudo mkdir -p /var/www/cachewraith-portfolio && sudo chown "$USER": /var/www/cachewraith-portfolio
git clone git@github-cachewraith-portfolio:cachewraith/cachewraith-portfolio.git /var/www/cachewraith-portfolio
```

### 3. Environment and first build

```bash
cat > /var/www/cachewraith-portfolio/.env.production.local <<'EOF'
NEXT_PUBLIC_SITE_URL="https://www.cachewraith.com"
CONSOLE_API_URL="https://console.cachewraith.com/api/v1"
# NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=""
# NEXT_PUBLIC_BING_SITE_VERIFICATION=""
EOF
cd /var/www/cachewraith-portfolio && bun install --frozen-lockfile && bun run build
```

`NEXT_PUBLIC_*` values are baked in at build time: after changing one, rebuild.

> **Low-RAM VPS (≤ 1 GB)?** `next build` may be killed for memory. Add swap once:
> ```bash
> sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile && echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
> ```

### 4. Run it as a service

This heredoc is **unquoted on purpose** so `$USER` and `$HOME` are filled in
with your real user and path as the file is written:

```bash
sudo tee /etc/systemd/system/cachewraith-portfolio.service >/dev/null <<EOF
[Unit]
Description=cachewraith portfolio (Next.js)
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=/var/www/cachewraith-portfolio
Environment=NODE_ENV=production
ExecStart=$HOME/.bun/bin/bun run start --hostname 127.0.0.1 --port 3000
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload && sudo systemctl enable --now cachewraith-portfolio
systemctl status cachewraith-portfolio --no-pager
curl -sI http://127.0.0.1:3000 | head -1     # expect HTTP/1.1 200 OK
```

### 5. nginx + HTTPS

```bash
sudo tee /etc/nginx/sites-available/cachewraith-portfolio >/dev/null <<'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name cachewraith.com;
    return 301 https://www.cachewraith.com$request_uri;
}

server {
    listen 80;
    listen [::]:80;
    server_name www.cachewraith.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF
sudo ln -sf /etc/nginx/sites-available/cachewraith-portfolio /etc/nginx/sites-enabled/cachewraith-portfolio
sudo nginx -t && sudo systemctl reload nginx
```

If `ufw` is active: `sudo ufw allow 'Nginx Full'`.

**DNS** (at your domain registrar): point `A` records for `cachewraith.com`
and `www.cachewraith.com` at the VPS IP (and `AAAA` if it has IPv6), and
**delete the old Vercel records**. Wait until `dig +short www.cachewraith.com`
returns the VPS IP, then get certificates:

```bash
sudo certbot --nginx -d cachewraith.com -d www.cachewraith.com --redirect
sudo certbot renew --dry-run
```

certbot adds the `:443` blocks and HTTP → HTTPS redirects, and renews
automatically from then on.

### 6. Check

```bash
curl -sI https://www.cachewraith.com | head -1        # 200
curl -sI https://cachewraith.com | grep -i location   # → https://www.cachewraith.com/
curl -s https://www.cachewraith.com/robots.txt | head -3
```

Then finish moving off Vercel: delete the `cachewraith-portfolio` project in
the Vercel dashboard so it stops building on every push.

## Updating the site

After a PR is merged to `master`:

```bash
cd /var/www/cachewraith-portfolio && git pull --ff-only && bun install --frozen-lockfile && sudo systemctl stop cachewraith-portfolio && rm -rf .next && bun run build && sudo systemctl start cachewraith-portfolio && systemctl status cachewraith-portfolio --no-pager | head -3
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
cd /var/www/cachewraith-portfolio && git checkout HEAD~1 && bun install --frozen-lockfile && sudo systemctl stop cachewraith-portfolio && rm -rf .next && bun run build && sudo systemctl start cachewraith-portfolio
```

When the fix is merged, return to the branch and update normally:

```bash
cd /var/www/cachewraith-portfolio && git checkout master && git pull --ff-only && bun install --frozen-lockfile && sudo systemctl stop cachewraith-portfolio && rm -rf .next && bun run build && sudo systemctl start cachewraith-portfolio
```

## Logs and troubleshooting

```bash
journalctl -u cachewraith-portfolio -f          # app logs, live
journalctl -u cachewraith-portfolio -n 100 --no-pager
sudo tail -f /var/log/nginx/error.log
```

| Symptom | Likely cause |
|---|---|
| `502 Bad Gateway` | the service isn't running: `systemctl status cachewraith-portfolio` |
| Projects section empty after deploy | the console was unreachable during the build; it fills in within a minute of the first visit. If not: `[projects] could not load` in the app logs |
| Build fails with `CONSOLE_API_URL must use https://` | fix `.env.production.local` |
| Build killed / exits 137 | out of memory; add swap (step 3) |
| Wrong canonical/OG URLs | `NEXT_PUBLIC_SITE_URL` wrong at build time; fix and rebuild |
| Site renders **unstyled** (plain text, no colours) after an update | the build ran while the service was running; run the update command above again (it stops, cleans `.next/` and rebuilds) |
| `bun: command not found` in the service | the `ExecStart` path; check `ls ~/.bun/bin/bun` and the unit file |
