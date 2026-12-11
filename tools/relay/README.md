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
