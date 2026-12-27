# Relay for students in Russia: ru.intellectfirst.com

intellectfirst.com is hosted on Netlify, and Russian internet providers block Netlify's addresses: the page loads forever.
This relay is a small server in Kazakhstan that passes the whole site through (pages, sign-in, tests, slides, voice).
Students in Russia use **https://ru.intellectfirst.com**, with no VPN. Nothing is copied: the site is still updated in one place.

## Setup (about 15 minutes, once)
1. **Rent the smallest Linux server in Kazakhstan** (1 CPU, 1 GB RAM, Ubuntu 24.04), e.g. Serverspace, PS.kz or Timeweb Cloud KZ.
   Note its IP address.
2. **Add a DNS record** where intellectfirst.com's DNS is managed: type `A`, name `ru`, value = the server's IP.
3. **On the server**, as root:
   ```
   curl -fsSL https://raw.githubusercontent.com/abdatasci/intellectfirst-site/main/tools/relay/setup.sh -o setup.sh
   sh setup.sh
   ```
4. Ask a student in Russia to open https://ru.intellectfirst.com with the VPN off.

## Notes
- Signing in on ru.intellectfirst.com is separate from intellectfirst.com (students sign in once there).
- Video calls: the standard call (8x8) is blocked in Russia. When anyone opens a lesson room from ru.intellectfirst.com, the class
  switches to **IF Call** (browser to browser, set up through Ably). Its sound and picture go through this server when a direct
  connection is impossible. To enable that, run once on this server:
  `curl -fsSL https://raw.githubusercontent.com/abdatasci/intellectfirst-site/main/tools/relay/turn.sh -o turn.sh && sh turn.sh`
  and add the TURN_SECRET it prints in Netlify (Environment variables, scope Functions). If the hosting company has its own
  firewall panel, open UDP and TCP 3478 and UDP 49160–49999 there too.
- No passwords or keys are stored on this server.

## Faster relay (proposed 27 Dec 2026, not installed; the director approves each step)
Why: the present settings send scripts, styles and data uncompressed (My account: about 1.2 MB instead of 0.36 MB), use HTTP/1.1 and
open a new connection to the real site for every file. DNS, certificates and TLS settings stay as they are.

**Step 1, compression only.** One added file, nothing else changes:
```
curl -fsSL https://raw.githubusercontent.com/abdatasci/intellectfirst-site/main/tools/relay/ru-speed.conf -o /etc/nginx/conf.d/ru-speed.conf
nginx -t && systemctl reload nginx
curl -sI -H 'Accept-Encoding: gzip' https://ru.intellectfirst.com/me/app.js | grep -i content-encoding     # should say gzip
```
Undo: `rm /etc/nginx/conf.d/ru-speed.conf && systemctl reload nginx`. If `nginx -t` reports a problem, remove the file: the running relay is not touched until the reload.

**Step 2, HTTP/2, connections kept open, and a copy of the app's public packs.** Only after step 1, at a quiet hour. `nginx-ru-v2.conf`
replaces the site file that certbot has edited, so compare them first (`diff`), and keep a copy:
```
cp -L /etc/nginx/sites-available/ru-intellectfirst /root/ru-intellectfirst.before
curl -fsSL https://raw.githubusercontent.com/abdatasci/intellectfirst-site/main/tools/relay/nginx-ru-v2.conf -o /tmp/ru-v2.conf
diff /root/ru-intellectfirst.before /tmp/ru-v2.conf
cp /tmp/ru-v2.conf /etc/nginx/sites-available/ru-intellectfirst && nginx -t && systemctl reload nginx
```
Then sign in, open a lesson, send a test, listen to a voice. Undo: copy `/root/ru-intellectfirst.before` back and reload.
nginx finds the real site's address only at start or reload. With both the present and the new file, a daily reload is wise:
`echo '20 4 * * * root nginx -t -q && systemctl reload nginx' > /etc/cron.d/if-relay-reload`
